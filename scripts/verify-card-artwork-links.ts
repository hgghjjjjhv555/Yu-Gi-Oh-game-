import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { CARDS, TOKENS } from '../src/data/cards';
import { cardImagePasscode, cardImageUrl, CARD_IMAGE_BASE, FIELD_ART_IMAGE_BASE } from '../src/data/cardImages';
import { YGO_CATALOG } from '../src/data/ygoCatalog';
import { FIELD_MATS, fieldArtKey } from '../src/ui/fieldMat';

type ManifestAsset = {
  passcode: string;
  cardIds: string[];
  cardNames: string[];
  localPath: string;
  variant: 'full' | 'cropped';
  status: string;
};
type ImageManifest = {
  passcodesInCatalog: number;
  runCompleted: boolean;
  allFilesAvailable: boolean;
  assets: ManifestAsset[];
};

const root = process.cwd();
const fullManifestPath = 'assets/cards/manifests/official-full-cards.json';
const fieldManifestPath = 'assets/cards/manifests/field-mats-cropped.json';

function normalizedPasscode(id: string): string | null {
  const value = cardImagePasscode(id);
  if (!value) return null;
  const normalized = String(Number(value));
  return /^\d+$/.test(normalized) && Number(normalized) > 0 ? normalized : null;
}

function addIdentity(
  target: Map<string, { ids: Set<string>; names: Set<string> }>,
  id: string,
  name: string,
): void {
  const passcode = normalizedPasscode(id);
  if (!passcode) return;
  const identity = target.get(passcode) ?? { ids: new Set<string>(), names: new Set<string>() };
  identity.ids.add(id);
  identity.names.add(name);
  target.set(passcode, identity);
}

async function loadManifest(file: string, variant: 'full' | 'cropped', expectedCount: number): Promise<ImageManifest> {
  const manifest = JSON.parse(await readFile(path.resolve(root, file), 'utf8')) as ImageManifest;
  assert.equal(manifest.passcodesInCatalog, expectedCount, file + ': unexpected catalogue passcode count');
  assert.equal(manifest.assets.length, expectedCount, file + ': unexpected asset record count');
  assert.equal(manifest.runCompleted, true, file + ': download did not complete');
  assert.equal(manifest.allFilesAvailable, true, file + ': not all local files are available');
  const seen = new Set<string>();

  for (const asset of manifest.assets) {
    const code = String(Number(asset.passcode));
    assert.match(code, /^\d+$/, file + ': invalid passcode');
    assert.ok(!seen.has(code), file + ': duplicate passcode ' + code);
    seen.add(code);
    assert.equal(asset.passcode, code, file + ': passcode must be normalized');
    assert.equal(asset.variant, variant, file + ': wrong image variant for ' + code);
    assert.ok(asset.status === 'downloaded' || asset.status === 'skipped_existing', file + ': unavailable image ' + code);
    const folder = variant === 'full' ? 'full' : 'cropped';
    const expectedPath = 'assets/cards/' + folder + '/' + code + '.jpg';
    assert.equal(asset.localPath, expectedPath, file + ': incorrect local path for ' + code);
    await stat(path.resolve(root, expectedPath));
  }
  assert.equal(seen.size, expectedCount, file + ': incomplete passcode coverage');
  return manifest;
}

function compareManifestIdentities(
  manifest: ImageManifest,
  expected: Map<string, { ids: Set<string>; names: Set<string> }>,
  file: string,
): void {
  const actual = new Map(manifest.assets.map(asset => [asset.passcode, asset]));
  assert.equal(actual.size, expected.size, file + ': passcode set size differs from live data');
  for (const [passcode, identity] of expected) {
    const asset = actual.get(passcode);
    assert.ok(asset, file + ': missing passcode ' + passcode);
    assert.deepEqual([...asset!.cardIds].sort(), [...identity.ids].sort(),
      file + ': card ID linkage differs for passcode ' + passcode);
    assert.deepEqual([...asset!.cardNames].sort(), [...identity.names].sort(),
      file + ': card-name linkage differs for passcode ' + passcode);
  }
}

async function main(): Promise<void> {
  const expectedCards = new Map<string, { ids: Set<string>; names: Set<string> }>();
  for (const card of CARDS) addIdentity(expectedCards, card.id, card.name);
  for (const card of Object.values(TOKENS)) addIdentity(expectedCards, card.id, card.name);
  for (const card of YGO_CATALOG) addIdentity(expectedCards, 'ygo_' + card.code, card.name);

  const fullManifest = await loadManifest(fullManifestPath, 'full', 3190);
  assert.equal(expectedCards.size, 3190, 'Live card database does not resolve to exactly 3,190 unique image passcodes');
  compareManifestIdentities(fullManifest, expectedCards, fullManifestPath);

  let cardReferences = 0;
  const verifyCardReference = (id: string): void => {
    const passcode = normalizedPasscode(id);
    if (!passcode) return;
    assert.equal(cardImageUrl(id), CARD_IMAGE_BASE + passcode + '.jpg',
      'Card image resolver returned a path that does not match the catalogue passcode for ' + id);
    cardReferences++;
  };
  for (const card of CARDS) verifyCardReference(card.id);
  for (const card of Object.values(TOKENS)) verifyCardReference(card.id);
  for (const card of YGO_CATALOG) verifyCardReference('ygo_' + card.code);

  const expectedFieldMats = new Map<string, { ids: Set<string>; names: Set<string> }>();
  for (const [name, definition] of Object.entries(FIELD_MATS)) {
    const passcode = (definition as { passcode?: string }).passcode;
    if (!passcode) {
      assert.equal(fieldArtKey(name as keyof typeof FIELD_MATS), null,
        'Procedural-only Field Mat must not point to an image texture: ' + name);
      continue;
    }
    const normalized = String(Number(passcode));
    const fieldIdentity = expectedFieldMats.get(normalized) ?? { ids: new Set<string>(), names: new Set<string>() };
    fieldIdentity.ids.add('field_mat:' + name);
    fieldIdentity.names.add(name);
    expectedFieldMats.set(normalized, fieldIdentity);
    assert.equal(fieldArtKey(name as keyof typeof FIELD_MATS), 'field-art-' + normalized,
      'Field Mat texture key does not match its passcode: ' + name);
    assert.equal(FIELD_ART_IMAGE_BASE + normalized + '.jpg', '/cards/cropped/' + normalized + '.jpg',
      'Field Mat base URL is not local: ' + name);
  }

  const fieldManifest = await loadManifest(fieldManifestPath, 'cropped', 36);
  assert.equal(expectedFieldMats.size, 36,
    'Live Field Mat definitions do not resolve to exactly 36 unique cropped image passcodes');
  compareManifestIdentities(fieldManifest, expectedFieldMats, fieldManifestPath);

  console.log(JSON.stringify({
    status: 'PASS',
    fullCardImages: fullManifest.assets.length,
    distinctCardPasscodesLinked: expectedCards.size,
    cardReferencesChecked: cardReferences,
    fieldMatImages: fieldManifest.assets.length,
    fieldMatPasscodesLinked: expectedFieldMats.size,
    proceduralFieldMatsRemainImageFree: Object.entries(FIELD_MATS).filter(([, value]) => !('passcode' in value)).length,
    cardImageBase: CARD_IMAGE_BASE,
    fieldArtImageBase: FIELD_ART_IMAGE_BASE,
    source: 'catalogue + duel cards + tokens + Field Mat definitions',
  }, null, 2));
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : String(error));
  process.exitCode = 1;
});
