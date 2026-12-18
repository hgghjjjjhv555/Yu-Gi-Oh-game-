import { createHash } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const expectedFull = Number(process.env.EXPECT_FULL_CARD_IMAGES ?? 3198);
const expectedField = Number(process.env.EXPECT_FIELD_MAT_IMAGES ?? 36);
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const sof = new Set([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf]);

function jpegDimensions(bytes) {
  if (bytes.length < 8 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset++] !== 0xff) continue;
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (marker === 0xd9 || marker === 0xda) break;
    if (offset + 2 > bytes.length) return null;
    const length = bytes.readUInt16BE(offset);
    if (length < 2 || offset + length > bytes.length) return null;
    if (sof.has(marker)) {
      if (length < 7) return null;
      const height = bytes.readUInt16BE(offset + 3);
      const width = bytes.readUInt16BE(offset + 5);
      return width > 0 && height > 0 ? { width, height } : null;
    }
    offset += length;
  }
  return null;
}

async function verify(manifestPath, expectedCount, variant) {
  const manifest = JSON.parse(await readFile(path.join(root, manifestPath), 'utf8'));
  const codes = new Set(manifest.assets.map(asset => asset.passcode));
  if (manifest.passcodesInCatalog !== expectedCount || codes.size !== expectedCount) {
    throw new Error(manifestPath + ': expected ' + expectedCount + ' unique passcodes, found ' + codes.size);
  }
  if (!manifest.runCompleted || manifest.counts.failed || manifest.counts.notAttempted) {
    throw new Error(manifestPath + ': incomplete download run ' + JSON.stringify(manifest.counts));
  }
  const unavailable = manifest.assets.filter(asset => asset.status === 'not_found');
  const available = manifest.assets.filter(asset => asset.status === 'downloaded' || asset.status === 'skipped_existing');
  let bytesTotal = 0;
  for (const asset of manifest.assets) {
    if (asset.variant !== variant) throw new Error(manifestPath + ': wrong variant for ' + asset.passcode + ': ' + asset.variant);
    if (asset.status === 'not_found') continue;
    if (asset.status !== 'downloaded' && asset.status !== 'skipped_existing') {
      throw new Error(manifestPath + ': invalid record for ' + asset.passcode + ': ' + asset.status);
    }
    const file = path.join(root, asset.localPath);
    const info = await stat(file);
    if (!info.isFile()) throw new Error(asset.localPath + ' is not a regular file');
    const bytes = await readFile(file);
    const size = jpegDimensions(bytes);
    if (!size) throw new Error(asset.localPath + ' is not a valid JPEG');
    if (bytes.length !== asset.bytes || sha256(bytes) !== asset.sha256) throw new Error(asset.localPath + ' failed SHA-256/size verification');
    if (size.width !== asset.width || size.height !== asset.height) throw new Error(asset.localPath + ' dimension mismatch');
    const ratio = size.width / size.height;
    if (variant === 'full' && (size.width < 300 || size.height < 450 || ratio < .52 || ratio > .82)) {
      throw new Error(asset.localPath + ' does not look like a full card face');
    }
    if (variant === 'cropped' && (size.width < 240 || size.height < 240 || ratio < .65 || ratio > 1.45)) {
      throw new Error(asset.localPath + ' does not look like cropped Field Mat artwork');
    }
    bytesTotal += bytes.length;
  }
  const directory = path.join(root, 'assets/cards', variant === 'full' ? 'full' : 'cropped');
  const files = (await readdir(directory)).filter(name => name.toLowerCase().endsWith('.jpg'));
  if (files.length !== available.length) throw new Error(directory + ': expected ' + available.length + ' available JPG files, found ' + files.length);
  return {
    passcodes: codes.size,
    files: files.length,
    unavailableAtSource: unavailable.map(asset => ({
      passcode: asset.passcode, cardIds: asset.cardIds, cardNames: asset.cardNames, sourceUrl: asset.sourceUrl,
    })),
    bytes: bytesTotal,
  };
}

async function main() {
  const full = await verify('assets/cards/manifests/official-full-cards.json', expectedFull, 'full');
  const field = await verify('assets/cards/manifests/field-mats-cropped.json', expectedField, 'cropped');
  const fullManifest = JSON.parse(await readFile(path.join(root, 'assets/cards/manifests/official-full-cards.json'), 'utf8'));
  const fieldManifest = JSON.parse(await readFile(path.join(root, 'assets/cards/manifests/field-mats-cropped.json'), 'utf8'));
  const fullCodes = new Set(fullManifest.assets.map(x => x.passcode));
  const missingField = [...new Set(fieldManifest.assets.map(x => x.passcode))].filter(x => !fullCodes.has(x));
  if (missingField.length) throw new Error('Field Mat crops missing from official full-card catalogue: ' + missingField.join(', '));

  for (const retired of ['assets/cards/anime', 'assets/fonts/matrix-book.ttf', 'assets/offline-private']) {
    try {
      await stat(path.join(root, retired));
      throw new Error('Retired resource still exists: ' + retired);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('Retired resource')) throw error;
    }
  }
  console.log(JSON.stringify({
    status: full.unavailableAtSource.length ? 'PASS_WITH_UNAVAILABLE_SOURCE_IMAGES' : 'PASS',
    allCatalogFacePasscodesAvailable: full.unavailableAtSource.length === 0,
    officialFullCardFaces: full,
    fieldMatBackgroundArt: field,
    fieldMatPasscodesCoveredByFullCatalogue: new Set(fieldManifest.assets.map(x => x.passcode)).size,
    unavailableFullCardFaces: full.unavailableAtSource,
    totalImageBytes: full.bytes + field.bytes,
    animeAndPrivateAssetPathsAbsent: true
  }, null, 2));
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
