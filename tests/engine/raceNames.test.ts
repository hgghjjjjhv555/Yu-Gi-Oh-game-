import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ocgRaceName } from '../../src/ocgcore/raceNames';
import { AR } from '../../src/i18n/locales/ar';
import { DE } from '../../src/i18n/locales/de';
import { ES } from '../../src/i18n/locales/es';
import { FR } from '../../src/i18n/locales/fr';
import { ID } from '../../src/i18n/locales/id';
import { IT } from '../../src/i18n/locales/it';
import { PT_BR } from '../../src/i18n/locales/pt-BR';
import { RU } from '../../src/i18n/locales/ru';

const expected = [
  'Warrior', 'Spellcaster', 'Fairy', 'Fiend', 'Zombie', 'Machine', 'Aqua', 'Pyro', 'Rock', 'Winged Beast',
  'Plant', 'Insect', 'Thunder', 'Dragon', 'Beast', 'Beast-Warrior', 'Dinosaur', 'Fish', 'Sea Serpent',
  'Reptile', 'Psychic', 'Divine-Beast', 'Creator God', 'Wyrm', 'Cyberse', 'Illusion', 'Cyborg',
  'Magical Knight', 'High Dragon', 'Omega Psychic', 'Celestial Warrior', 'Galaxy',
];

test('all 32 OCGCore race flags have readable names, including Galaxy above signed int32', () => {
  assert.deepEqual(expected.map((_, bit) => ocgRaceName(2 ** bit)), expected);
});

test('unknown race values remain visible instead of becoming undefined labels', () => {
  assert.equal(ocgRaceName(3), '3');
});


test('all eight locale dictionaries translate all 32 race labels', () => {
  const dictionaries = [AR, DE, ES, FR, ID, IT, PT_BR, RU];
  for (const dictionary of dictionaries) {
    for (const label of expected) {
      assert.ok(label in dictionary, `missing locale key: ${label}`);
      assert.ok(dictionary[label].trim(), `empty locale value: ${label}`);
    }
  }
});
