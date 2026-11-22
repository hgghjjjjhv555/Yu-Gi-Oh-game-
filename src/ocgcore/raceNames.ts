/** Human-readable labels for every OcgRace bit exposed by ocgcore-wasm 0.1.6. */
const RACE_NAMES: ReadonlyMap<number, string> = new Map([
  [1, 'Warrior'], [2, 'Spellcaster'], [4, 'Fairy'], [8, 'Fiend'], [16, 'Zombie'], [32, 'Machine'],
  [64, 'Aqua'], [128, 'Pyro'], [256, 'Rock'], [512, 'Winged Beast'], [1024, 'Plant'], [2048, 'Insect'],
  [4096, 'Thunder'], [8192, 'Dragon'], [16384, 'Beast'], [32768, 'Beast-Warrior'], [65536, 'Dinosaur'],
  [131072, 'Fish'], [262144, 'Sea Serpent'], [524288, 'Reptile'], [1048576, 'Psychic'],
  [2097152, 'Divine-Beast'], [4194304, 'Creator God'], [8388608, 'Wyrm'], [16777216, 'Cyberse'],
  [33554432, 'Illusion'], [67108864, 'Cyborg'], [134217728, 'Magical Knight'], [268435456, 'High Dragon'],
  [536870912, 'Omega Psychic'], [1073741824, 'Celestial Warrior'], [2147483648, 'Galaxy'],
]);

/** Return a translated-key candidate for a known race, or a visible numeric fallback for unknown future flags. */
export function ocgRaceName(race: number): string {
  return RACE_NAMES.get(race) ?? String(race);
}
