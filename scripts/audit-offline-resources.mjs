import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, relative, sep } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { verifyLocalOcgcoreBundle } from './offlineOcgcoreBundle.mjs';

const root = process.cwd();
const assetsRoot = resolve(root, 'assets');
const distRoot = resolve(root, 'dist');
const requiredFolders = ['fonts', 'flags', 'portraits', 'sfx', 'ui', 'gods', 'zone-icons', 'i18n/cards'];
const expectedRuntimeFiles = ['index.html', 'offline-sw.js'];

async function walk(directory) {
  const files = [];
  let entries;
  try { entries = await readdir(directory, { withFileTypes: true }); } catch { return files; }
  for (const entry of entries) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}
async function sizeOf(files) {
  let bytes = 0;
  for (const file of files) bytes += (await stat(file)).size;
  return bytes;
}
async function countJpg(directory) {
  try { return (await readdir(directory)).filter(name => /^\d{1,10}\.jpg$/i.test(name)).length; }
  catch { return 0; }
}

const sourceFiles = await walk(assetsRoot);
const distFiles = await walk(distRoot);
const missing = [];
for (const folder of requiredFolders) {
  try { if (!(await stat(resolve(distRoot, folder))).isDirectory()) missing.push(folder); }
  catch { missing.push(folder); }
}
for (const file of expectedRuntimeFiles) {
  try { await stat(resolve(distRoot, file)); } catch { missing.push(file); }
}
assert.deepEqual(missing, [], 'Required local asset directories/runtime files are missing from dist/.');

const groups = {};
for (const folder of requiredFolders) {
  const files = sourceFiles.filter(file => relative(assetsRoot, file).split(sep).join('/').startsWith(folder + '/'));
  groups[folder] = { files: files.length, bytes: await sizeOf(files) };
  assert.ok(files.length > 0, 'Expected checked-in assets under ' + folder);
}
const fullCards = await countJpg(resolve(assetsRoot, 'cards/full'));
const fieldCrops = await countJpg(resolve(assetsRoot, 'cards/cropped'));
let cardArtworkComplete = false;
if (fullCards > 0 || fieldCrops > 0) {
  assert.equal(fullCards, 3190, 'A local card-art pack must contain exactly 3,190 full card faces.');
  assert.equal(fieldCrops, 36, 'A local card-art pack must contain exactly 36 Field Mat crops.');
  execFileSync(process.execPath, [resolve(root, 'scripts/verify-card-images.mjs')], {
    cwd: root,
    env: { ...process.env, EXPECT_FULL_CARD_IMAGES: '3190', EXPECT_FIELD_MAT_IMAGES: '36' },
    stdio: 'inherit',
  });
  cardArtworkComplete = true;
}
const distFullCards = await countJpg(resolve(distRoot, 'cards/full'));
const distFieldCrops = await countJpg(resolve(distRoot, 'cards/cropped'));
assert.equal(distFullCards, fullCards, 'The production bundle must contain every local full card face.');
assert.equal(distFieldCrops, fieldCrops, 'The production bundle must contain every local Field Mat crop.');

const worker = await readFile(resolve(distRoot, 'offline-sw.js'), 'utf8');
assert.equal(worker.includes('https://'), false, 'Offline Service Worker must contain no HTTPS endpoints.');
assert.equal(worker.includes('http://'), false, 'Offline Service Worker must contain no HTTP endpoints.');
assert.doesNotMatch(worker, /ygoprodeck|PROVISION_CARD_ARTWORK_BATCH|GET_CARD_ARTWORK_STATUS/i,
  'Offline Service Worker must not include an external artwork downloader.');

const plain = resolve(distRoot, 'ocgcore/duel.json');
const zipped = resolve(distRoot, 'ocgcore/duel.json.gz');
let bundlePath;
try { await stat(plain); bundlePath = plain; } catch {}
if (!bundlePath) { try { await stat(zipped); bundlePath = zipped; } catch {} }
assert.ok(bundlePath, 'Trimmed local OCGCore duel bundle is missing from dist/.');
let bundleBytes = await readFile(bundlePath);
if (bundlePath.endsWith('.gz')) bundleBytes = gunzipSync(bundleBytes);
const bundle = JSON.parse(bundleBytes.toString('utf8'));
const localBundle = verifyLocalOcgcoreBundle(root);
assert.equal(localBundle.ok, true, localBundle.reason);
assert.ok(bundle.cards?.length, 'Local OCGCore card data is empty.');
assert.ok(bundle.scripts?.['constant.lua'] && bundle.scripts?.['utility.lua'], 'Required OCGCore Lua utilities are missing.');
assert.ok(distFiles.some(file => file.endsWith('.wasm')), 'Local OCGCore WASM is missing from dist/.');

console.log(JSON.stringify({
  status: 'PASS',
  sourceAssetFiles: sourceFiles.length,
  sourceAssetBytes: await sizeOf(sourceFiles),
  distFiles: distFiles.length,
  distBytes: await sizeOf(distFiles),
  groups,
  cardArtwork: { full: fullCards, cropped: fieldCrops, complete: cardArtworkComplete, intentionallyOmitted: !cardArtworkComplete, bundledFull: distFullCards, bundledCropped: distFieldCrops },
  engine: { cards: bundle.cards.length, scripts: Object.keys(bundle.scripts).length, file: relative(distRoot, bundlePath), sourceFingerprint: localBundle.sourceFingerprint, sha256: localBundle.sha256 },
  externalRequestsInOfflineWorker: 0,
}, null, 2));
