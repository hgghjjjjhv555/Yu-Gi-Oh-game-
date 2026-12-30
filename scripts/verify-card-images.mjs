import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { lstat, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const require = createRequire(import.meta.url);
const jpeg = require('jpeg-js');
const root = process.cwd();
const expectedFull = process.env.EXPECT_FULL_CARD_IMAGES === undefined ? null : Number(process.env.EXPECT_FULL_CARD_IMAGES);
const expectedField = process.env.EXPECT_FIELD_MAT_IMAGES === undefined ? null : Number(process.env.EXPECT_FIELD_MAT_IMAGES);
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

async function verify(manifestPath, expectedOverride, variant) {
  const manifest = JSON.parse(await readFile(path.join(root, manifestPath), 'utf8'));
  const expectedCount = expectedOverride === null ? Number(manifest.passcodesInCatalog) : expectedOverride;
  if (!Number.isSafeInteger(expectedCount) || expectedCount < 1) {
    throw new Error(manifestPath + ': invalid expected passcode count ' + String(expectedCount));
  }
  if (!Array.isArray(manifest.assets) || !manifest.counts) {
    throw new Error(manifestPath + ': malformed manifest assets/counts');
  }

  const assets = manifest.assets;
  const codes = new Set(assets.map(asset => String(asset.passcode)));
  if (manifest.passcodesInCatalog !== expectedCount || assets.length !== expectedCount || codes.size !== expectedCount) {
    throw new Error(manifestPath + ': expected exactly ' + expectedCount +
      ' unique passcodes/assets, found assets=' + assets.length + ', unique=' + codes.size);
  }

  const unavailable = assets.filter(asset => asset.status === 'not_found');
  const available = assets.filter(asset => asset.status === 'downloaded' || asset.status === 'skipped_existing');
  const counts = manifest.counts;
  if (!manifest.runCompleted ||
      Number(counts.failed ?? 0) !== 0 ||
      Number(counts.notAttempted ?? 0) !== 0 ||
      Number(counts.notFound ?? 0) !== 0 ||
      unavailable.length !== 0 ||
      (Array.isArray(manifest.unavailableAtSource) && manifest.unavailableAtSource.length !== 0)) {
    throw new Error(manifestPath + ': incomplete or unavailable image set ' + JSON.stringify(counts) +
      '; not_found passcodes=' + unavailable.map(asset => asset.passcode).join(','));
  }
  if (available.length !== expectedCount ||
      Number(counts.downloaded ?? 0) + Number(counts.skippedExisting ?? 0) !== expectedCount) {
    throw new Error(manifestPath + ': successful image count does not equal expected count');
  }

  const subdirectory = variant === 'full' ? 'full' : 'cropped';
  const directory = path.resolve(root, 'assets/cards', subdirectory);
  const directoryInfo = await lstat(directory);
  if (!directoryInfo.isDirectory() || directoryInfo.isSymbolicLink()) {
    throw new Error(directory + ' must be a real directory, not a symlink');
  }

  const expectedFiles = new Set();
  let bytesTotal = 0;
  let decodedFiles = 0;
  for (const asset of assets) {
    const passcode = String(asset.passcode);
    if (!passcode || [...passcode].some(character => character < '0' || character > '9')) throw new Error(manifestPath + ': invalid passcode ' + passcode);
    if (asset.variant !== variant) {
      throw new Error(manifestPath + ': wrong variant for ' + passcode + ': ' + asset.variant);
    }
    if (asset.status !== 'downloaded' && asset.status !== 'skipped_existing') {
      throw new Error(manifestPath + ': invalid record for ' + passcode + ': ' + asset.status);
    }

    const expectedPath = 'assets/cards/' + subdirectory + '/' + passcode + '.jpg';
    if (asset.localPath !== expectedPath) {
      throw new Error(manifestPath + ': unexpected local path for ' + passcode + ': ' + asset.localPath);
    }
    expectedFiles.add(passcode + '.jpg');

    const file = path.resolve(root, asset.localPath);
    if (!file.startsWith(directory + path.sep)) throw new Error('Image path escapes expected directory: ' + asset.localPath);
    const info = await lstat(file);
    if (!info.isFile() || info.isSymbolicLink()) throw new Error(asset.localPath + ' is not a regular file');
    const bytes = await readFile(file);
    const markerSize = jpegDimensions(bytes);
    if (!markerSize) throw new Error(asset.localPath + ' is not a valid JPEG header');
    if (bytes.length !== asset.bytes || sha256(bytes) !== asset.sha256) {
      throw new Error(asset.localPath + ' failed SHA-256/size verification');
    }
    if (markerSize.width !== asset.width || markerSize.height !== asset.height) {
      throw new Error(asset.localPath + ' dimension mismatch');
    }

    let decoded;
    try {
      decoded = jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true, tolerantDecoding: false });
    } catch (error) {
      throw new Error(asset.localPath + ' failed full JPEG decode: ' +
        (error instanceof Error ? error.message : String(error)));
    }
    if (!decoded || decoded.width !== markerSize.width || decoded.height !== markerSize.height ||
        !decoded.data || decoded.data.length !== decoded.width * decoded.height * 4) {
      throw new Error(asset.localPath + ' produced invalid decoded RGBA dimensions/data');
    }

    const ratio = decoded.width / decoded.height;
    if (variant === 'full' && (decoded.width < 300 || decoded.height < 450 || ratio < .52 || ratio > .82)) {
      throw new Error(asset.localPath + ' does not look like a full card face');
    }
    if (variant === 'cropped' && (decoded.width < 240 || decoded.height < 240 || ratio < .65 || ratio > 1.45)) {
      throw new Error(asset.localPath + ' does not look like cropped Field Mat artwork');
    }
    bytesTotal += bytes.length;
    decodedFiles++;
  }

  const entries = await readdir(directory, { withFileTypes: true });
  if (entries.length !== expectedFiles.size) {
    throw new Error(directory + ': expected exactly ' + expectedFiles.size + ' entries, found ' + entries.length);
  }
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.jpg')) {
      throw new Error(directory + ': unexpected non-JPG file or directory: ' + entry.name);
    }
    if (!expectedFiles.has(entry.name)) {
      throw new Error(directory + ': unexpected image not listed in manifest: ' + entry.name);
    }
  }
  for (const expectedFile of expectedFiles) {
    if (!entries.some(entry => entry.name === expectedFile)) {
      throw new Error(directory + ': manifest image is missing: ' + expectedFile);
    }
  }

  return {
    passcodes: codes.size,
    files: entries.length,
    decodedFiles,
    unavailableAtSource: [],
    bytes: bytesTotal,
  };
}

async function main() {
  const full = await verify('assets/cards/manifests/official-full-cards.json', expectedFull, 'full');
  const field = await verify('assets/cards/manifests/field-mats-cropped.json', expectedField, 'cropped');
  const fullManifest = JSON.parse(await readFile(path.join(root, 'assets/cards/manifests/official-full-cards.json'), 'utf8'));
  const fieldManifest = JSON.parse(await readFile(path.join(root, 'assets/cards/manifests/field-mats-cropped.json'), 'utf8'));
  const fullCodes = new Set(fullManifest.assets.map(x => String(x.passcode)));
  const missingField = [...new Set(fieldManifest.assets.map(x => String(x.passcode)))].filter(x => !fullCodes.has(x));
  if (missingField.length) {
    throw new Error('Field Mat crops missing from official full-card catalogue: ' + missingField.join(', '));
  }

  for (const retired of ['assets/cards/anime', 'assets/fonts/matrix-book.ttf', 'assets/offline-private']) {
    try {
      await lstat(path.join(root, retired));
      throw new Error('Retired resource still exists: ' + retired);
    } catch (error) {
      if (error && typeof error === 'object' && error.code === 'ENOENT') continue;
      throw error;
    }
  }
  console.log(JSON.stringify({
    status: 'PASS',
    allCatalogFacePasscodesAvailable: true,
    officialFullCardFaces: full,
    fieldMatBackgroundArt: field,
    fieldMatPasscodesCoveredByFullCatalogue: new Set(fieldManifest.assets.map(x => String(x.passcode))).size,
    unavailableFullCardFaces: [],
    totalImageBytes: full.bytes + field.bytes,
    totalFullyDecodedJpegs: full.decodedFiles + field.decodedFiles,
    animeAndPrivateAssetPathsAbsent: true
  }, null, 2));
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
