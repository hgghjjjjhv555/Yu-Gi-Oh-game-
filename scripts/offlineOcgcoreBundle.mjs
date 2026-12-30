import { createHash } from 'node:crypto';
import {
  existsSync, readFileSync, readdirSync, writeFileSync,
} from 'node:fs';
import { gunzipSync } from 'node:zlib';
import path from 'node:path';

const UPSTREAM_REVISIONS = Object.freeze({
  CardScripts: '9a5738639924bbbf3b86c4599f3f7e70ea8711a6',
  BabelCDB: '172462f1e7405c7544cc256471d3310df6e6b7c3',
  Distribution: '54a6e2395c532648ff762540e9615319fac4f51b',
});
const TRACKED_INPUTS = [
  'package-lock.json',
  'scripts/trim-ocgcore.ts',
  'scripts/prepare-ocgcore.mjs',
  'scripts/contentFingerprint.mjs',
  'scripts/ocgcoreRuntimeIdentity.mjs',
  'scripts/offlineOcgcoreBundle.mjs',
];

function sourceFiles(root, relative) {
  const directory = path.join(root, relative);
  return readdirSync(directory, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap(entry => {
      const child = path.join(relative, entry.name);
      return entry.isDirectory()
        ? sourceFiles(root, child)
        : entry.isFile() && entry.name.endsWith('.ts') ? [child] : [];
    });
}

export function computeOcgcoreSourceFingerprint(root = process.cwd()) {
  const inputs = [
    ...TRACKED_INPUTS,
    ...['src/ocgcore', 'src/data', 'src/i18n'].flatMap(directory => sourceFiles(root, directory)),
  ].sort();
  const hash = createHash('sha256');
  hash.update('duel-origins-ocgcore-bundle-v1\0');
  hash.update(`node-major=${process.versions.node.split('.')[0]}\0`);
  for (const relative of inputs) {
    const bytes = readFileSync(path.join(root, relative));
    hash.update(relative);
    hash.update('\0');
    hash.update(String(bytes.length));
    hash.update('\0');
    hash.update(bytes);
    hash.update('\0');
  }
  return hash.digest('hex');
}

const fileHash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const paths = (root) => ({
  bundle: path.join(root, 'assets/ocgcore/duel.json.gz'),
  revision: path.join(root, 'assets/ocgcore/duel.revision'),
  manifest: path.join(root, 'assets/ocgcore/duel.manifest.json'),
  cardScriptsLicense: path.join(root, 'assets/ocgcore/CardScripts-COPYING'),
  distributionLicense: path.join(root, 'assets/ocgcore/Distribution-LICENSE'),
});

export function verifyLocalOcgcoreBundle(root = process.cwd()) {
  const files = paths(root);
  const required = Object.entries(files);
  const missing = required.filter(([, file]) => !existsSync(file)).map(([name]) => name);
  if (missing.length) return { ok: false, reason: `missing ${missing.join(', ')}` };

  try {
    const bytes = readFileSync(files.bundle);
    const manifest = JSON.parse(readFileSync(files.manifest, 'utf8'));
    const revision = readFileSync(files.revision, 'utf8').trim();
    const sourceFingerprint = computeOcgcoreSourceFingerprint(root);
    if (manifest.schemaVersion !== 1) return { ok: false, reason: 'unsupported manifest schema' };
    if (manifest.nodeMajor !== Number(process.versions.node.split('.')[0])) return { ok: false, reason: 'Node major version mismatch' };
    if (JSON.stringify(manifest.upstreamRevisions) !== JSON.stringify(UPSTREAM_REVISIONS)) return { ok: false, reason: 'upstream revisions mismatch' };
    if (manifest.sourceFingerprint !== sourceFingerprint) return { ok: false, reason: 'runtime source fingerprint mismatch' };
    if (!revision || manifest.duelRevision !== revision) return { ok: false, reason: 'duel revision stamp mismatch' };
    if (manifest.bundle?.bytes !== bytes.byteLength || manifest.bundle?.sha256 !== fileHash(bytes)) {
      return { ok: false, reason: 'compressed runtime bundle checksum mismatch' };
    }
    const cardScriptsLicense = readFileSync(files.cardScriptsLicense);
    const distributionLicense = readFileSync(files.distributionLicense);
    if (manifest.licenses?.cardScriptsSha256 !== fileHash(cardScriptsLicense)
      || manifest.licenses?.distributionSha256 !== fileHash(distributionLicense)) {
      return { ok: false, reason: 'upstream license file checksum mismatch' };
    }
    const parsed = JSON.parse(gunzipSync(bytes).toString('utf8'));
    if (!Array.isArray(parsed.cards) || parsed.cards.length < 1000
      || !parsed.scripts || typeof parsed.scripts !== 'object'
      || typeof parsed.scripts['constant.lua'] !== 'string'
      || typeof parsed.scripts['utility.lua'] !== 'string') {
      return { ok: false, reason: 'runtime bundle structure is incomplete' };
    }
    if (manifest.bundle?.cards !== parsed.cards.length
      || manifest.bundle?.scripts !== Object.keys(parsed.scripts).length) {
      return { ok: false, reason: 'manifest inventory differs from runtime bundle' };
    }
    return {
      ok: true,
      bytes: bytes.byteLength,
      cards: parsed.cards.length,
      scripts: Object.keys(parsed.scripts).length,
      sha256: manifest.bundle.sha256,
      sourceFingerprint,
    };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : String(error) };
  }
}

export function writeLocalOcgcoreBundleManifest(root = process.cwd()) {
  const files = paths(root);
  for (const [name, file] of Object.entries(files)) {
    if (name === 'manifest') continue;
    if (!existsSync(file)) throw new Error(`Cannot write OCGCore bundle manifest; missing ${file}`);
  }
  const bytes = readFileSync(files.bundle);
  const parsed = JSON.parse(gunzipSync(bytes).toString('utf8'));
  if (!Array.isArray(parsed.cards) || !parsed.cards.length
    || !parsed.scripts?.['constant.lua'] || !parsed.scripts?.['utility.lua']) {
    throw new Error('Refusing to stamp an incomplete OCGCore duel runtime bundle.');
  }
  const manifest = {
    schemaVersion: 1,
    nodeMajor: Number(process.versions.node.split('.')[0]),
    upstreamRevisions: UPSTREAM_REVISIONS,
    sourceFingerprint: computeOcgcoreSourceFingerprint(root),
    duelRevision: readFileSync(files.revision, 'utf8').trim(),
    bundle: {
      path: 'assets/ocgcore/duel.json.gz',
      bytes: bytes.byteLength,
      sha256: fileHash(bytes),
      cards: parsed.cards.length,
      scripts: Object.keys(parsed.scripts).length,
    },
    licenses: {
      cardScriptsPath: 'assets/ocgcore/CardScripts-COPYING',
      cardScriptsSha256: fileHash(readFileSync(files.cardScriptsLicense)),
      distributionPath: 'assets/ocgcore/Distribution-LICENSE',
      distributionSha256: fileHash(readFileSync(files.distributionLicense)),
    },
  };
  writeFileSync(files.manifest, JSON.stringify(manifest, null, 2) + '\n');
  const verified = verifyLocalOcgcoreBundle(root);
  if (!verified.ok) throw new Error(`Generated OCGCore bundle did not verify: ${verified.reason}`);
  return verified;
}
