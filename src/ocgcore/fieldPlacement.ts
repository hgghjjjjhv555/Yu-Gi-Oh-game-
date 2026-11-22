/** Safe mapping between OCGCore's offered field places and the zones rendered by Phaser. */
export type PlacementZone = 'mzone' | 'szone' | 'fzone';
export type PlacementSide = 0 | 1;

export interface FieldPlaceLike {
  player: number;
  sequence: number;
  location: number | string;
}

export interface FieldZoneOption {
  /** Index in OCGCore's original `places` array. */
  index: number;
  side: PlacementSide;
  zone: PlacementZone;
  slot: number;
}

export function fieldZoneOptions<T extends FieldPlaceLike>(
  places: readonly T[],
  sideOf: (player: PlacementSide) => PlacementSide,
  zoneOf: (place: T) => PlacementZone | undefined,
): FieldZoneOption[] {
  return places.flatMap((place, index) => {
    if (place.player !== 0 && place.player !== 1) return [];
    if (!Number.isInteger(place.sequence) || place.sequence < 0) return [];
    const zone = zoneOf(place);
    if (!zone) return [];
    // This board renders the five classic Monster/Spell zones and the Field Spell zone.
    if (zone === 'fzone' ? place.sequence !== 5 : place.sequence > 4) return [];
    return [{ index, side: sideOf(place.player), zone, slot: place.sequence }];
  });
}

/** Validate UI-selected option indices, then translate them back to OCGCore's original indexes. */
export function selectedFieldPlaceIndices(
  picked: unknown,
  count: number,
  options: readonly FieldZoneOption[],
): number[] | null {
  if (!Number.isInteger(count) || count < 0 || !Array.isArray(picked) || picked.length !== count) return null;
  const indices = picked as unknown[];
  if (new Set(indices).size !== count) return null;
  if (indices.some(index => !Number.isInteger(index) || (index as number) < 0 || (index as number) >= options.length)) return null;
  return indices.map(index => options[index as number].index);
}
