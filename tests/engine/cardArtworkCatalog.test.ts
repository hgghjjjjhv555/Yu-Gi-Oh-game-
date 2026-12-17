import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { CARDS, NO_DUEL_DATA } from '../../src/ocgcore/catalog';
import { cardImagePasscode } from '../../src/data/cardImages';
import { cardArtworkUrl } from '../../src/ui/animeCard';
import { cardArtworkPackSources, cardArtworkSources } from '../../src/ui/cardArtworkCatalog';
import { FIELD_ARTWORK_PASSCODES, fieldArtworkSources } from '../../src/ui/fieldArtworkCatalog';
import { FIELD_MATS } from '../../src/ui/fieldMat';

const PROJECT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

test('local artwork source catalog covers every unique passcode-backed playable card', () => {
  const passcodes = CARDS
    .map(card => cardImagePasscode(card.id))
    .filter((passcode): passcode is string => !!passcode);
  const sources = cardArtworkSources();
  assert.equal(sources.length, 3151,
    'review the local artwork pack manifest when the playable catalog changes');
  assert.equal(new Set(sources).size, sources.length);
  assert.deepEqual(sources, [...new Set(passcodes.map(cardArtworkUrl))]);
  assert.ok(sources.every(source => new URL(source).pathname.startsWith('/card-artwork/cards/')));
});

test('every playable catalog card has a passcode-backed full-card artwork source', () => {
  const missing = CARDS.filter(card => !NO_DUEL_DATA.has(card.id) && !cardImagePasscode(card.id));
  assert.deepEqual(missing.map(card => card.id), [],
    'Any newly playable card must have an official artwork passcode before entering the offline pack.');
});

test('full offline artwork pack includes cropped field-card art without duplicating URLs', () => {
  const cardSources = cardArtworkSources();
  const fieldSources = fieldArtworkSources();
  const packSources = cardArtworkPackSources();
  assert.equal(fieldSources.length, 36, 'review the field-art source inventory when field mats change');
  const fieldMatPasscodes = [...new Set(Object.values(FIELD_MATS).flatMap(mat => 'passcode' in mat ? [mat.passcode] : []))].sort();
  assert.deepEqual([...FIELD_ARTWORK_PASSCODES].sort(), fieldMatPasscodes);
  assert.equal(new Set(packSources).size, packSources.length);
  assert.equal(packSources.length, 3187, 'full pack includes 3,151 card faces plus 36 unique cropped field-art images');
  assert.equal(packSources.length, cardSources.length + fieldSources.length);
  for (const source of cardSources) assert.ok(packSources.includes(source));
  for (const source of fieldSources) assert.ok(packSources.includes(source));
});


test('all 3,187 bundled artwork files exist and match the verified SHA-256 manifest', () => {
  const manifest = JSON.parse(readFileSync(resolve(PROJECT_ROOT, 'assets/card-artwork/manifest.json'), 'utf8'));
  assert.equal(manifest.sourceCount, 3187);
  assert.equal(manifest.verifiedEntries, 3187);
  assert.equal(manifest.missingEntries, 0);
  assert.equal(manifest.files.length, 3187);
  assert.equal(readdirSync(resolve(PROJECT_ROOT, 'assets/card-artwork/cards')).length, 3151);
  assert.equal(readdirSync(resolve(PROJECT_ROOT, 'assets/card-artwork/field')).length, 36);
  const catalogPaths = [...cardArtworkSources(), ...fieldArtworkSources()].map(source => new URL(source).pathname.slice(1)).sort();
  const manifestPaths = manifest.files.map((file: { path: string }) => file.path).sort();
  assert.deepEqual(catalogPaths, manifestPaths, 'every catalog URL must resolve to one packaged file');
  for (const item of manifest.files as { path: string; bytes: number; sha256: string }[]) {
    const bytes = readFileSync(resolve(PROJECT_ROOT, 'assets', item.path));
    assert.equal(bytes.byteLength, item.bytes, item.path + ' byte count');
    assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256, item.path + ' SHA-256');
  }
});
