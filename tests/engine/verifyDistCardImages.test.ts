import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { test } from 'node:test';

const verifier = resolve(process.cwd(), 'scripts/verify-dist-card-images.mjs');

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'verify-dist-card-images-'));
  for (const relative of [
    'assets/cards/full', 'assets/cards/cropped', 'assets/cards/manifests',
    'dist/cards/full', 'dist/cards/cropped', 'dist/cards/manifests',
  ]) await mkdir(join(root, relative), { recursive: true });
  await writeFile(join(root, 'assets/cards/full/12345678.jpg'), Buffer.from('full-one'));
  await writeFile(join(root, 'assets/cards/full/87654321.jpg'), Buffer.from('full-two'));
  await writeFile(join(root, 'assets/cards/cropped/12345678.jpg'), Buffer.from('crop-one'));
  await writeFile(join(root, 'assets/cards/manifests/official-full-cards.json'), '{"full":true}');
  await writeFile(join(root, 'assets/cards/manifests/field-mats-cropped.json'), '{"crop":true}');
  for (const relative of [
    'full/12345678.jpg', 'full/87654321.jpg', 'cropped/12345678.jpg',
    'manifests/official-full-cards.json', 'manifests/field-mats-cropped.json',
  ]) {
    const source = await import('node:fs/promises').then(fs => fs.readFile(join(root, 'assets/cards', relative)));
    await writeFile(join(root, 'dist/cards', relative), source);
  }
  return root;
}

test('production artwork verifier accepts exact, byte-identical Vite asset copies', async () => {
  const root = await fixture();
  try {
    const result = spawnSync(process.execPath, [
      verifier, '--root', root, '--expect-full', '2', '--expect-cropped', '1',
    ], { encoding: 'utf8', timeout: 15_000 });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /"fullFaces": 2/);
    assert.match(result.stdout, /"croppedFieldMats": 1/);
    assert.match(result.stdout, /"status": "PASS"/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('production artwork verifier rejects missing or changed files', async () => {
  const root = await fixture();
  try {
    await writeFile(join(root, 'dist/cards/full/12345678.jpg'), Buffer.from('tampered'));
    const result = spawnSync(process.execPath, [
      verifier, '--root', root, '--expect-full', '2', '--expect-cropped', '1',
    ], { encoding: 'utf8', timeout: 15_000 });
    assert.equal(result.status, 1, result.stderr || result.stdout);
    assert.match(result.stderr, /SHA-256 mismatch/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
