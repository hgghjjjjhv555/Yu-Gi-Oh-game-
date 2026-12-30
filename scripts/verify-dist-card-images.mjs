import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readdir } from 'node:fs/promises';
import path from 'node:path';

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index < 0 ? fallback : process.argv[index + 1];
}

function positiveCount(name, fallback) {
  const value = Number(option(name, String(fallback)));
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`Invalid ${name}: expected a positive integer.`);
  }
  return value;
}

async function sha256File(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

async function regularFiles(directory, extension) {
  const info = await lstat(directory);
  if (!info.isDirectory() || info.isSymbolicLink()) {
    throw new Error(`Expected a real directory: ${directory}`);
  }
  const entries = await readdir(directory, { withFileTypes: true });
  const names = [];
  for (const entry of entries) {
    if (!entry.isFile() || entry.isSymbolicLink() || !entry.name.endsWith(extension)) {
      throw new Error(`Unexpected entry in ${directory}: ${entry.name}`);
    }
    names.push(entry.name);
  }
  return names.sort();
}

async function verifySet({ root, sourceRelative, builtRelative, extension, expectedCount }) {
  const sourceDir = path.join(root, sourceRelative);
  const builtDir = path.join(root, builtRelative);
  const [sourceNames, builtNames] = await Promise.all([
    regularFiles(sourceDir, extension),
    regularFiles(builtDir, extension),
  ]);
  if (sourceNames.length !== expectedCount) {
    throw new Error(`${sourceRelative}: expected ${expectedCount} files, found ${sourceNames.length}.`);
  }
  if (builtNames.length !== expectedCount) {
    throw new Error(`${builtRelative}: expected ${expectedCount} files, found ${builtNames.length}.`);
  }
  if (sourceNames.some((name, index) => name !== builtNames[index])) {
    throw new Error(`Built file set differs from source: ${sourceRelative} -> ${builtRelative}.`);
  }

  let totalBytes = 0;
  for (const name of sourceNames) {
    const source = path.join(sourceDir, name);
    const built = path.join(builtDir, name);
    const [sourceInfo, builtInfo] = await Promise.all([lstat(source), lstat(built)]);
    if (!sourceInfo.isFile() || sourceInfo.isSymbolicLink()
      || !builtInfo.isFile() || builtInfo.isSymbolicLink()) {
      throw new Error(`Expected regular files for ${name}.`);
    }
    if (sourceInfo.size !== builtInfo.size) {
      throw new Error(`Size mismatch after Vite packaging: ${builtRelative}/${name}.`);
    }
    const [sourceHash, builtHash] = await Promise.all([sha256File(source), sha256File(built)]);
    if (sourceHash !== builtHash) {
      throw new Error(`SHA-256 mismatch after Vite packaging: ${builtRelative}/${name}.`);
    }
    totalBytes += builtInfo.size;
  }
  return { count: sourceNames.length, bytes: totalBytes };
}

async function main() {
  const root = path.resolve(option('--root', process.cwd()));
  const expectedFull = positiveCount('--expect-full', 3190);
  const expectedCropped = positiveCount('--expect-cropped', 36);
  const [full, cropped, manifests] = await Promise.all([
    verifySet({
      root,
      sourceRelative: 'assets/cards/full',
      builtRelative: 'dist/cards/full',
      extension: '.jpg',
      expectedCount: expectedFull,
    }),
    verifySet({
      root,
      sourceRelative: 'assets/cards/cropped',
      builtRelative: 'dist/cards/cropped',
      extension: '.jpg',
      expectedCount: expectedCropped,
    }),
    verifySet({
      root,
      sourceRelative: 'assets/cards/manifests',
      builtRelative: 'dist/cards/manifests',
      extension: '.json',
      expectedCount: 2,
    }),
  ]);
  console.log(JSON.stringify({
    status: 'PASS',
    fullFaces: full.count,
    croppedFieldMats: cropped.count,
    manifests: manifests.count,
    totalArtworkBytes: full.bytes + cropped.bytes,
    verified: 'exact filenames, file sizes and SHA-256 equality between source assets and production dist',
  }, null, 2));
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
