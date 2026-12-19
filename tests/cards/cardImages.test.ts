import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { cardImagePasscode, cardImageUrl } from '../../src/data/cardImages';
import { TOKENS } from '../../src/data/cards';
import { tokenDef, tokens } from '../../src/data/effects/lib';
import { setup } from '../helpers';

test('Ojama Trio tokens resolve to their image passcode', async () => {
  const { d } = setup();
  const token = await d.summonToken(1, 'Ojama Token');
  assert.ok(token);
  assert.equal(cardImagePasscode(token.def.id), '14470846');
});

test('a Token made by an effect is the game\'s Token card, with its text and artwork', async () => {
  const { d } = setup();
  const [token] = await tokens(d, 0, tokenDef('Wicked Token', 'Fiend', 'DARK', 4, 1000, 1000), 1, 'atk');
  assert.ok(token);
  assert.equal(token.def.id, TOKENS['Wicked Token'].id);
  assert.ok(token.def.text.includes('Statue of the Wicked'));
  assert.equal(cardImagePasscode(token.def.id), '65810490');
  assert.equal(d.atk(token), 1000);
});

test('every Token named by a card effect is a Token card with artwork', () => {
  const dirs = ['src/data/effects', 'src/data/effects/online'];
  const files = dirs.flatMap((dir) => readdirSync(dir).filter((file) => file.endsWith('.ts')).map((file) => `${dir}/${file}`));
  const named = new Set(files.flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/(?:tokenDef\(|tokens\(d, [\w.()]+, |summonToken\([\w.()]+, |name: )'([^']* Token)'/g)].map((match) => match[1])));
  assert.ok(named.size >= 30);
  for (const name of named) {
    assert.ok(TOKENS[name], `${name} has no Token card`);
    assert.ok(cardImagePasscode(TOKENS[name].id), `${name} has no artwork`);
  }
});


test('official full-card faces resolve only to local project paths', () => {
  assert.equal(cardImageUrl('god_obelisk'), '/cards/full/10000000.jpg');
  assert.equal(cardImageUrl('unknown-card-id'), '');
});


test('legacy game alternate-art passwords resolve to the standard official card face', () => {
  const standardFaces: Record<string, string> = {
    ygo_2037: '6368038',
    ygo_2387: '24433920',
    ygo_2014: '45231177',
    ygo_2034: '46986414',
    ygo_2063: '49791927',
    ygo_2389: '87322377',
    ygo_2000: '89631139',
    ygo_2040: '91152256',
  };
  for (const [id, passcode] of Object.entries(standardFaces)) {
    assert.equal(cardImagePasscode(id), passcode, id);
    assert.equal(cardImageUrl(id), `/cards/full/${passcode}.jpg`, id);
  }
});

test('source-only legacy references resolve to their existing standard OCG/TCG card faces', () => {
  const standardFaces: Record<string, string> = {
    ygo_1901: '40640057', // Kuriboh
    ygo_1910: '10000000', // Obelisk the Tormentor
    ygo_1911: '10000020', // Slifer the Sky Dragon
    ygo_1912: '10000010', // The Winged Dragon of Ra
    ygo_2068: '41462083', // Thousand Dragon
  };
  for (const [id, passcode] of Object.entries(standardFaces)) {
    assert.equal(cardImagePasscode(id), passcode, id);
    assert.equal(cardImageUrl(id), `/cards/full/${passcode}.jpg`, id);
  }
});
