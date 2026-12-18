/**
 * Downloads the official full-card faces used by the game into the bundled Vite public assets.
 *
 * Safe by default:
 *   npx tsx scripts/download-card-images.ts --dry-run
 *
 * Explicit project asset download:
 *   npx tsx scripts/download-card-images.ts --download --variants full,cropped
 *   npx tsx scripts/download-card-images.ts --download --limit 10 --variants full,cropped
 *
 * Full card faces go to assets/cards/full/. Cropped Field Mat background art goes to assets/cards/cropped/.
 * This tool does not establish image rights or grant permission to reuse copyrighted artwork.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { CARDS } from '../src/ocgcore/catalog';
import { cardImagePasscode } from '../src/data/cardImages';
import { TOKENS } from '../src/data/cards';
import { YGO_CATALOG } from '../src/data/ygoCatalog';
import { PASSCODE_ALIASES } from '../src/data/passcodeAliases';
import { FIELD_MATS } from '../src/ui/fieldMat';

type Variant = 'full' | 'cropped';
type AssetStatus = 'downloaded' | 'skipped_existing' | 'not_found' | 'failed' | 'not_attempted';
type CardIdentity = { ids: Set<string>; names: Set<string> };
type AssetRecord = {
  passcode: string;
  cardIds: string[];
  cardNames: string[];
  variant: Variant;
  sourceUrl: string;
  localPath: string;
  status: AssetStatus;
  bytes?: number;
  sha256?: string;
  width?: number;
  height?: number;
  fetchedAt?: string;
  httpStatus?: number;
  error?: string;
};

const ROOT = process.cwd();
const ASSET_ROOT = path.resolve(ROOT, 'assets/cards');
const MANIFEST_ROOT = path.join(ASSET_ROOT, 'manifests');
const SOURCE_BASE = 'https://images.ygoprodeck.com/images';
const DEFAULT_DELAY_MS = 300;
const MAX_RETRIES = 3;
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);

const argv = process.argv.slice(2);
const has = (flag: string) => argv.includes(flag);
function value(flag: string): string | undefined {
  const index = argv.indexOf(flag);
  return index >= 0 ? argv[index + 1] : undefined;
}
function integer(value: string | undefined, fallback: number, label: string, min: number): number {
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min) throw new Error(`Invalid ${label}: ${value}`);
  return parsed;
}
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');
const validJpeg = (bytes: Uint8Array) => bytes.length >= 3
  && bytes[0] === JPEG_SIGNATURE[0]
  && bytes[1] === JPEG_SIGNATURE[1]
  && bytes[2] === JPEG_SIGNATURE[2];
const SOF_MARKERS = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

function jpegDimensions(bytes: Buffer): { width: number; height: number } | null {
  if (!validJpeg(bytes)) return null;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset++] !== 0xff) continue;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === undefined) return null;
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (marker === 0xd9 || marker === 0xda) break;
    if (offset + 2 > bytes.length) return null;
    const length = bytes.readUInt16BE(offset);
    if (length < 2 || offset + length > bytes.length) return null;
    if (SOF_MARKERS.has(marker)) {
      if (length < 7) return null;
      const height = bytes.readUInt16BE(offset + 3);
      const width = bytes.readUInt16BE(offset + 5);
      return width > 0 && height > 0 ? { width, height } : null;
    }
    offset += length;
  }
  return null;
}

function validateImage(bytes: Buffer, variant: Variant): { width: number; height: number } {
  const size = jpegDimensions(bytes);
  if (!size) throw new Error('Response is not a decodable JPEG with valid dimensions.');
  const ratio = size.width / size.height;
  if (variant === 'full' && (bytes.length < 8_000 || size.width < 300 || size.height < 450 || ratio < 0.52 || ratio > 0.82)) {
    throw new Error(`Unexpected full-card image dimensions or size: ${size.width}x${size.height}, ${bytes.length} bytes.`);
  }
  if (variant === 'cropped' && (bytes.length < 5_000 || size.width < 240 || size.height < 240 || ratio < 0.65 || ratio > 1.45)) {
    throw new Error(`Unexpected cropped-art dimensions or size: ${size.width}x${size.height}, ${bytes.length} bytes.`);
  }
  return size;
}

function identitiesByPasscode(): Map<string, CardIdentity> {
  const byPasscode = new Map<string, CardIdentity>();
  const add = (id: string, name: string) => {
    const passcode = cardImagePasscode(id);
    if (!passcode) return;
    const normalized = String(Number(passcode));
    if (!/^\d+$/.test(normalized) || Number(normalized) <= 0) return;
    const identity = byPasscode.get(normalized) ?? { ids: new Set<string>(), names: new Set<string>() };
    identity.ids.add(id);
    identity.names.add(name);
    byPasscode.set(normalized, identity);
  };

  for (const card of CARDS) add(card.id, card.name);
  for (const card of Object.values(TOKENS)) add(card.id, card.name);
  // Legacy/source-only catalog cards are included when they have a real passcode, even if not duel-playable.
  for (const card of YGO_CATALOG) add(`ygo_${card.code}`, card.name);
  return new Map([...byPasscode.entries()].sort(([a], [b]) => Number(a) - Number(b)));
}

function sourceUrl(passcode: string, variant: Variant): string {
  return `${SOURCE_BASE}/${variant === 'full' ? 'cards' : 'cards_cropped'}/${passcode}.jpg`;
}
function localPath(passcode: string, variant: Variant): string {
  return path.join(ASSET_ROOT, variant === 'full' ? 'full' : 'cropped', `${passcode}.jpg`);
}
function relativePath(absolute: string): string {
  return path.relative(ROOT, absolute).split(path.sep).join('/');
}

async function readExistingJpeg(file: string, variant: Variant): Promise<{ bytes: Buffer; size: { width: number; height: number } } | undefined> {
  try {
    const info = await stat(file);
    if (!info.isFile() || info.size < 3) return undefined;
    const bytes = await readFile(file);
    const size = validateImage(bytes, variant);
    return { bytes, size };
  } catch {
    return undefined;
  }
}

async function fetchImage(url: string, delayMs: number, variant: Variant): Promise<{ bytes: Buffer; status: number; size?: { width: number; height: number } }> {
  await sleep(delayMs);
  const response = await fetch(url, {
    headers: { accept: 'image/jpeg' },
    signal: AbortSignal.timeout(30_000),
  });
  if (response.status === 404 || response.status === 410) return { bytes: Buffer.alloc(0), status: response.status };
  if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  const size = validateImage(bytes, variant);
  return { bytes, status: response.status, size };
}

async function saveOne(passcode: string, identity: CardIdentity, variant: Variant, delayMs: number, force: boolean): Promise<AssetRecord> {
  const url = sourceUrl(passcode, variant);
  const file = localPath(passcode, variant);
  const base: AssetRecord = {
    passcode, cardIds: [...identity.ids].sort(), cardNames: [...identity.names].sort(),
    variant, sourceUrl: url, localPath: relativePath(file), status: 'failed',
  };

  if (!force) {
    const existing = await readExistingJpeg(file, variant);
    if (existing) return {
      ...base,
      status: 'skipped_existing',
      bytes: existing.bytes.length,
      sha256: sha256(existing.bytes),
      width: existing.size.width,
      height: existing.size.height,
    };
  }

  await mkdir(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.part`;
  let lastError = 'unknown download failure';

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await fetchImage(url, delayMs, variant);
      if (result.status === 404 || result.status === 410) {
        return { ...base, status: 'not_found', httpStatus: result.status };
      }
      await writeFile(temporary, result.bytes);
      await rename(temporary, file);
      return {
        ...base,
        status: 'downloaded',
        httpStatus: result.status,
        bytes: result.bytes.length,
        sha256: sha256(result.bytes),
        width: result.size!.width,
        height: result.size!.height,
        fetchedAt: new Date().toISOString(),
      };
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
      await rm(temporary, { force: true }).catch(() => undefined);
      if (attempt < MAX_RETRIES) await sleep(delayMs * attempt * 2);
    }
  }

  return { ...base, status: 'failed', error: lastError };
}

async function main() {
  const download = has('--download');
  const fieldMatsOnly = has('--field-mats-only');
  const dryRun = has('--dry-run') || !download;
  if (download && has('--dry-run')) throw new Error('Choose either --download or --dry-run, not both.');

  const rawVariants = (value('--variants') ?? (fieldMatsOnly ? 'cropped' : 'full')).split(',').map(v => v.trim());
  if (!rawVariants.length || rawVariants.some(v => v !== 'full' && v !== 'cropped')) {
    throw new Error('--variants accepts full,cropped or either variant alone.');
  }
  const variants = [...new Set(rawVariants)] as Variant[];
  if (fieldMatsOnly && (variants.length !== 1 || variants[0] !== 'cropped')) throw new Error('--field-mats-only only supports cropped artwork.');
  const delayMs = integer(value('--delay-ms'), DEFAULT_DELAY_MS, '--delay-ms', 50);
  const limit = integer(value('--limit'), Number.MAX_SAFE_INTEGER, '--limit', 1);
  const expected = integer(value('--expect-passcodes'), -1, '--expect-passcodes', 1);
  const force = has('--force');

  const byPasscode = fieldMatsOnly ? new Map<string, CardIdentity>() : identitiesByPasscode();
  if (fieldMatsOnly) {
    for (const [name, definition] of Object.entries(FIELD_MATS)) {
      const passcode = (definition as { passcode?: string }).passcode;
      if (!passcode) continue;
      const code = String(Number(passcode));
      const identity = byPasscode.get(code) ?? { ids: new Set<string>(), names: new Set<string>() };
      identity.ids.add(`field_mat:${name}`);
      identity.names.add(name);
      byPasscode.set(code, identity);
    }
  }
  const passcodes = [...byPasscode.keys()].sort((a, b) => Number(a) - Number(b)).slice(0, limit);
  if (expected > 0 && byPasscode.size !== expected) {
    throw new Error(`Passcode inventory mismatch: expected ${expected}, found ${byPasscode.size}. Review catalog changes before downloading.`);
  }

  const plan = passcodes.flatMap(passcode => variants.map(variant => ({
    passcode,
    variant,
    sourceUrl: sourceUrl(passcode, variant),
    localPath: relativePath(localPath(passcode, variant)),
    cardIds: [...byPasscode.get(passcode)!.ids].sort(),
    cardNames: [...byPasscode.get(passcode)!.names].sort(),
  })));

  const header = {
    mode: dryRun ? 'dry_run' : 'download',
    passcodesInCatalog: byPasscode.size,
    passcodesSelected: passcodes.length,
    variants,
    plannedFiles: plan.length,
    alternateArtworkAliasesMappedToCanonical: Object.keys(PASSCODE_ALIASES).length,
    legacyGameArtworkIdsMappedToStandardOfficialFaces: 8,
    outputRoot: relativePath(ASSET_ROOT),
    rightsStatus: 'copyrighted_not_open_licensed',
    rightsNotice: 'YGOPRODeck documents download-and-cache use; the underlying artwork remains owned by Konami/rightsholders. No licence or permission to reproduce, publish, distribute or use commercially is granted by this tool or by the presence of an image URL.',
    provider: 'YGOPRODeck images server',
    sourceBase: SOURCE_BASE,
    delayMs,
  };

  const manifestPath = path.join(MANIFEST_ROOT, fieldMatsOnly ? 'field-mats-cropped.json' : 'official-full-cards.json');
  if (dryRun) {
    console.log(JSON.stringify({
      ...header,
      sample: plan.slice(0, 8),
      nextCommand: 'npx tsx scripts/download-card-images.ts --download --variants full,cropped',
      networkRequestsMade: 0,
      filesWritten: 0,
    }, null, 2));
    return;
  }

  console.log(JSON.stringify({ ...header, starting: true }, null, 2));
  const records: AssetRecord[] = [];
  let consecutiveFailures = 0;
  for (let index = 0; index < plan.length; index++) {
    const item = plan[index];
    const record = await saveOne(item.passcode, byPasscode.get(item.passcode)!, item.variant, delayMs, force);
    records.push(record);
    if (record.status === 'failed') consecutiveFailures++;
    else consecutiveFailures = 0;

    if ((index + 1) % 50 === 0 || index + 1 === plan.length) {
      console.log(`Offline image pack: ${index + 1}/${plan.length}; downloaded=${records.filter(x => x.status === 'downloaded').length}; existing=${records.filter(x => x.status === 'skipped_existing').length}; missing=${records.filter(x => x.status === 'not_found').length}; failed=${records.filter(x => x.status === 'failed').length}`);
    }
    if (consecutiveFailures >= 5) {
      for (const remaining of plan.slice(index + 1)) records.push({
        passcode: remaining.passcode,
        cardIds: [...byPasscode.get(remaining.passcode)!.ids].sort(),
        cardNames: [...byPasscode.get(remaining.passcode)!.names].sort(),
        variant: remaining.variant,
        sourceUrl: remaining.sourceUrl,
        localPath: remaining.localPath,
        status: 'not_attempted',
        error: 'Stopped after five consecutive download failures to avoid repeated provider requests.',
      });
      break;
    }
  }

  await mkdir(MANIFEST_ROOT, { recursive: true });
  const manifest = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    ...header,
    runCompleted: records.length === plan.length && records.every(x => x.status !== 'not_attempted'),
    allFilesAvailable: records.length === plan.length && records.every(x => x.status === 'downloaded' || x.status === 'skipped_existing'),
    counts: {
      downloaded: records.filter(x => x.status === 'downloaded').length,
      skippedExisting: records.filter(x => x.status === 'skipped_existing').length,
      notFound: records.filter(x => x.status === 'not_found').length,
      failed: records.filter(x => x.status === 'failed').length,
      notAttempted: records.filter(x => x.status === 'not_attempted').length,
    },
    unavailableAtSource: records.filter(x => x.status === 'not_found').map(x => ({
      passcode: x.passcode, cardIds: x.cardIds, cardNames: x.cardNames, sourceUrl: x.sourceUrl,
    })),
    assets: records,
  };
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({
    manifest: relativePath(manifestPath),
    runCompleted: manifest.runCompleted,
    allFilesAvailable: manifest.allFilesAvailable,
    counts: manifest.counts,
    unavailableAtSource: manifest.unavailableAtSource,
  }, null, 2));
  if (manifest.counts.failed > 0 || manifest.counts.notAttempted > 0) process.exitCode = 1;
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
