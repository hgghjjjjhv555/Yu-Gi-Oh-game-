import type { OcgLocPos, OcgMessage } from 'ocgcore-wasm';
import type { Card } from '../../src/engine/duel';
import type { CardDef, Side, Zone } from '../../src/engine/types';
import type { OcgDuel } from '../../src/ocgcore/duel';

type Method<Args extends unknown[], Result> = (...args: Args) => Result;

function privateMethod<Args extends unknown[], Result>(
  duel: OcgDuel,
  name: string,
): Method<Args, Result> {
  const candidate: unknown = Reflect.get(duel, name);
  if (typeof candidate !== 'function') {
    throw new TypeError(`OcgDuel projection member "${name}" is not callable`);
  }
  return ((...args: Args) => Reflect.apply(candidate, duel, args)) as Method<Args, Result>;
}

export function projectionDefinition(duel: OcgDuel, code: number): CardDef {
  const result: unknown = privateMethod<[number], unknown>(duel, 'definition')(code);
  if (typeof result !== 'object' || result === null
    || !('id' in result) || typeof result.id !== 'string'
    || !('name' in result) || typeof result.name !== 'string') {
    throw new TypeError('OcgDuel.definition returned an invalid card definition');
  }
  return result as CardDef;
}

export function projectionCard(duel: OcgDuel, owner: Side, zone: Zone, def?: CardDef): Card {
  const result: unknown = privateMethod<[Side, Zone, CardDef?], unknown>(duel, 'card')(owner, zone, def);
  if (typeof result !== 'object' || result === null
    || !('uid' in result) || typeof result.uid !== 'number'
    || !('def' in result) || typeof result.def !== 'object' || result.def === null) {
    throw new TypeError('OcgDuel.card returned an invalid card projection');
  }
  return result as Card;
}

export function projectionSetDefinition(duel: OcgDuel, card: Card, def: CardDef, code = 0): void {
  privateMethod<[Card, CardDef, number?], void>(duel, 'setDefinition')(card, def, code);
}

export function projectionPut(duel: OcgDuel, card: Card, loc: OcgLocPos, code: number): void {
  privateMethod<[Card, OcgLocPos, number], void>(duel, 'put')(card, loc, code);
}

export async function projectionUpdate(duel: OcgDuel, message: OcgMessage): Promise<void> {
  const result: unknown = await privateMethod<[OcgMessage], unknown>(duel, 'update')(message);
  if (result !== undefined) throw new TypeError('OcgDuel.update unexpectedly returned a value');
}

export function projectionSync(duel: OcgDuel): void {
  const result: unknown = privateMethod<[], unknown>(duel, 'sync')();
  if (result !== undefined) throw new TypeError('OcgDuel.sync unexpectedly returned a value');
}
