import type { OcgCardLoc, OcgLocPos, OcgMessage, OcgResponse } from 'ocgcore-wasm';
import type { Card, Prompt, UIEvent } from '../../src/engine/duel';
import type { CardDef, Side, Zone } from '../../src/engine/types';
import type { OcgDuel } from '../../src/ocgcore/duel';
import type { openDuel } from '../../src/ocgcore/session';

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


type OcgSession = ReturnType<typeof openDuel>;
type OcgFieldSnapshot = ReturnType<OcgSession['field']>;
type OcgCardRows = ReturnType<OcgSession['cards']>;
type OcgCardsReader = OcgSession['cards'];

/** Minimal field contract consumed by OcgDuel.sync(); deliberately not a live OCGCore field. */
export interface ProjectionFieldFixture {
  players: readonly [{ deck_size: number }, { deck_size: number }];
}

export interface ProjectionSessionFixture {
  field: () => ProjectionFieldFixture;
  cards: OcgCardsReader;
}

function isRecord(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === 'object' && value !== null;
}

function assertFieldFixture(value: unknown): asserts value is ProjectionFieldFixture {
  if (!isRecord(value) || !Array.isArray(value.players) || value.players.length !== 2
    || !value.players.every(player => isRecord(player)
      && Number.isSafeInteger(player.deck_size) && Number(player.deck_size) >= 0)) {
    throw new TypeError('Projection field fixture must contain exactly two valid player deck sizes');
  }
}

function assertOptionalInteger(
  row: Record<PropertyKey, unknown>,
  key: string,
  minimum?: number,
): void {
  const value = row[key];
  if (value === undefined) return;
  if (typeof value !== 'number' || !Number.isSafeInteger(value)
    || (minimum !== undefined && value < minimum)) {
    throw new TypeError(`Projection card query contains an invalid ${key} value`);
  }
}

function assertQueryCardLocation(value: unknown, label: string): void {
  if (!isRecord(value) || Array.isArray(value)
    || (value.controller !== 0 && value.controller !== 1)
    || typeof value.location !== 'number' || !Number.isSafeInteger(value.location) || value.location < 0
    || typeof value.sequence !== 'number' || !Number.isSafeInteger(value.sequence) || value.sequence < 0
    || typeof value.position !== 'number' || !Number.isSafeInteger(value.position) || value.position < 0) {
    throw new TypeError(`Projection card query contains an invalid ${label} location`);
  }
}

function assertCardRow(value: unknown): void {
  if (!isRecord(value) || Array.isArray(value)) {
    throw new TypeError('Projection card query contains an invalid row');
  }
  assertOptionalInteger(value, 'code', 0);
  assertOptionalInteger(value, 'position', 0);
  assertOptionalInteger(value, 'attack');
  assertOptionalInteger(value, 'defense');
  assertOptionalInteger(value, 'owner', 0);

  if (value.isPublic !== undefined && typeof value.isPublic !== 'boolean') {
    throw new TypeError('Projection card query contains an invalid isPublic value');
  }
  if (value.counters !== undefined) {
    if (!isRecord(value.counters) || Array.isArray(value.counters)
      || Object.values(value.counters).some(count =>
        typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0)) {
      throw new TypeError('Projection card query contains invalid counters');
    }
  }
  if (value.equipCard !== undefined && value.equipCard !== null) {
    assertQueryCardLocation(value.equipCard, 'equipCard');
  }
  if (value.targetCards !== undefined) {
    if (!Array.isArray(value.targetCards)) {
      throw new TypeError('Projection card query contains invalid targetCards');
    }
    for (const target of value.targetCards) assertQueryCardLocation(target, 'targetCards');
  }
}

function assertCardRows(value: unknown): asserts value is OcgCardRows {
  if (!Array.isArray(value)) throw new TypeError('Projection card query must return an array');
  for (const row of value) {
    if (row === null) continue;
    assertCardRow(row);
  }
}

function assertNativeSession(value: unknown): asserts value is OcgSession {
  if (!isRecord(value) || !(value.rows instanceof Map)
    || typeof value.field !== 'function' || typeof value.cards !== 'function'
    || typeof value.advance !== 'function' || typeof value.respond !== 'function'
    || typeof value.describe !== 'function' || typeof value.moveReason !== 'function'
    || typeof value.close !== 'function') {
    throw new TypeError('Projection adapter requires a valid native OCGCore session');
  }
}

/** Set the adapter's player orientation after validating the private projection boundary. */
export function projectionSetEngineFirst(duel: OcgDuel, side: number): void {
  if (side !== 0 && side !== 1) throw new TypeError('Projection engine-first side must be 0 or 1');
  if (!Reflect.set(duel, 'engineFirst', side) || Reflect.get(duel, 'engineFirst') !== side) {
    throw new TypeError('OcgDuel engine-first side could not be configured');
  }
}

/** Attach an openDuel session to a projection adapter after validating its native session contract. */
export function projectionAttachSession(duel: OcgDuel, session: unknown): void {
  assertNativeSession(session);
  if (!Reflect.set(duel, 'session', session) || Reflect.get(duel, 'session') !== session) {
    throw new TypeError('OcgDuel native session could not be attached');
  }
}

/**
 * Returns a typed facade for projection-only tests. It validates the private session metadata and
 * checks every field/card-query result before exposing it to sync(). This fixture is not an OCGCore
 * session and cannot be used as evidence of WASM/CDB integration.
 */
export function projectionSession(duel: OcgDuel): ProjectionSessionFixture {
  const candidate: unknown = Reflect.get(duel, 'session');
  if (!isRecord(candidate) || !(candidate.rows instanceof Map)
    || typeof candidate.moveReason !== 'function') {
    throw new TypeError('OcgDuel projection fixture has no valid session metadata');
  }

  let fieldReader: () => ProjectionFieldFixture = () => {
    throw new Error('Projection field fixture was not configured');
  };
  let cardsReader: OcgCardsReader = () => {
    throw new Error('Projection card query fixture was not configured');
  };
  const nativeCards: unknown = Reflect.get(candidate, 'cards');
  if (typeof nativeCards === 'function') {
    cardsReader = (controller, location) => {
      const rows: unknown = Reflect.apply(nativeCards, candidate, [controller, location]);
      assertCardRows(rows);
      return rows;
    };
  }

  const fixture: ProjectionSessionFixture = {
    get field() { return fieldReader; },
    set field(reader: () => ProjectionFieldFixture) {
      if (typeof reader !== 'function') throw new TypeError('Projection field reader must be callable');
      const checkedReader = (): ProjectionFieldFixture => {
        const snapshot: unknown = reader();
        assertFieldFixture(snapshot);
        return snapshot;
      };
      const coreReader = () => checkedReader() as OcgFieldSnapshot;
      if (!Reflect.set(candidate, 'field', coreReader) || Reflect.get(candidate, 'field') !== coreReader) {
        throw new TypeError('Projection session field reader could not be installed');
      }
      fieldReader = checkedReader;
    },
    get cards() { return cardsReader; },
    set cards(reader: OcgCardsReader) {
      if (typeof reader !== 'function') throw new TypeError('Projection cards reader must be callable');
      const checkedReader: OcgCardsReader = (controller, location) => {
        const rows: unknown = reader(controller, location);
        assertCardRows(rows);
        return rows;
      };
      if (!Reflect.set(candidate, 'cards', checkedReader) || Reflect.get(candidate, 'cards') !== checkedReader) {
        throw new TypeError('Projection session cards reader could not be installed');
      }
      cardsReader = checkedReader;
    },
  };
  return fixture;
}

/** Read validated card rows from the active OCGCore session without treating it as a fixture facade. */
export function projectionReadSessionCards(
  duel: OcgDuel,
  controller: Parameters<OcgCardsReader>[0],
  location: Parameters<OcgCardsReader>[1],
): OcgCardRows {
  const candidate: unknown = Reflect.get(duel, 'session');
  if (!isRecord(candidate)) throw new TypeError('OcgDuel has no active session metadata');
  const reader: unknown = Reflect.get(candidate, 'cards');
  if (typeof reader !== 'function') throw new TypeError('OcgDuel session cards reader is not callable');
  const rows: unknown = Reflect.apply(reader, candidate, [controller, location]);
  assertCardRows(rows);
  return rows;
}

/** Read a validated field summary from the active OCGCore session, preserving the absent-session case. */
export function projectionReadSessionField(duel: OcgDuel): ProjectionFieldFixture | undefined {
  const candidate: unknown = Reflect.get(duel, 'session');
  if (candidate == null) return undefined;
  if (!isRecord(candidate) || !(candidate.rows instanceof Map)) {
    throw new TypeError('OcgDuel has no valid session metadata');
  }
  const reader: unknown = Reflect.get(candidate, 'field');
  if (typeof reader !== 'function') throw new TypeError('OcgCore session field reader is not callable');
  const snapshot: unknown = Reflect.apply(reader, candidate, []);
  assertFieldFixture(snapshot);
  return snapshot;
}

/** Store a visible passcode against a projected Card after validating the WeakMap boundary. */
export function projectionSetCardCode(duel: OcgDuel, card: Card, code: number): void {
  if (!Number.isSafeInteger(code) || code <= 0 || !Number.isSafeInteger(card.uid)) {
    throw new TypeError('Projection card-code entries require a valid card UID and positive safe passcode');
  }
  const candidate: unknown = Reflect.get(duel, 'cardCodes');
  if (!(candidate instanceof WeakMap)) {
    throw new TypeError('OcgDuel.cardCodes is not a WeakMap');
  }
  candidate.set(card, code);
}

/** Read a projected Card's passcode after validating the private WeakMap boundary and stored value. */
export function projectionCardCode(duel: OcgDuel, card: Card): number | undefined {
  if (!Number.isSafeInteger(card.uid) || card.uid <= 0) {
    throw new TypeError('Projection card-code lookup requires a valid card UID');
  }
  const candidate: unknown = Reflect.get(duel, 'cardCodes');
  if (!(candidate instanceof WeakMap)) {
    throw new TypeError('OcgDuel.cardCodes is not a WeakMap');
  }
  const code: unknown = candidate.get(card);
  if (code === undefined) return undefined;
  if (typeof code !== 'number' || !Number.isSafeInteger(code) || code <= 0) {
    throw new TypeError('OcgDuel.cardCodes contains an invalid passcode');
  }
  return code;
}

/** Check membership in the UID index after validating its Map entries and card identity. */
export function projectionHasCard(duel: OcgDuel, uid: number): boolean {
  if (!Number.isSafeInteger(uid) || uid <= 0) throw new TypeError('Projection UID must be a positive safe integer');
  const candidate: unknown = Reflect.get(duel, 'ids');
  if (!(candidate instanceof Map)) throw new TypeError('OcgDuel.ids is not a Map');
  for (const [key, value] of candidate.entries() as Iterable<[unknown, unknown]>) {
    if (!Number.isSafeInteger(key) || typeof key !== 'number' || typeof value !== 'object' || value === null
      || !('uid' in value) || value.uid !== key) {
      throw new TypeError('OcgDuel.ids contains an invalid UID/card entry');
    }
  }
  return candidate.has(uid);
}

/** Return the live projection index size only after validating the index contents. */
export function projectionCardCount(duel: OcgDuel): number {
  const candidate: unknown = Reflect.get(duel, 'ids');
  if (!(candidate instanceof Map)) throw new TypeError('OcgDuel.ids is not a Map');
  for (const [key, value] of candidate.entries() as Iterable<[unknown, unknown]>) {
    if (typeof key !== 'number' || !Number.isSafeInteger(key) || key <= 0
      || typeof value !== 'object' || value === null || !('uid' in value) || value.uid !== key) {
      throw new TypeError('OcgDuel.ids contains an invalid UID/card entry');
    }
  }
  return candidate.size;
}

/** Install a typed event sink on a projection-only duel fixture. */
export function projectionSetEmitter(duel: OcgDuel, emitter: (event: UIEvent) => Promise<void> | void): void {
  if (typeof emitter !== 'function') throw new TypeError('Projection event sink must be callable');
  if (!Reflect.set(duel, 'emit', emitter) || Reflect.get(duel, 'emit') !== emitter) {
    throw new TypeError('Projection event sink could not be installed');
  }
}

type ChainFlag = 'disabledChainLinks' | 'negatedChainLinks';

function assertPositiveLink(link: number): void {
  if (!Number.isSafeInteger(link) || link <= 0) throw new TypeError('Projection chain link must be a positive safe integer');
}

function projectionChainMap(duel: OcgDuel): Map<number, Card> {
  const candidate: unknown = Reflect.get(duel, 'chain');
  if (!(candidate instanceof Map)) throw new TypeError('OcgDuel.chain is not a Map');
  for (const [key, value] of candidate.entries() as Iterable<[unknown, unknown]>) {
    if (typeof key !== 'number' || !Number.isSafeInteger(key) || key <= 0
      || typeof value !== 'object' || value === null || !('uid' in value)
      || typeof value.uid !== 'number' || !Number.isSafeInteger(value.uid) || value.uid <= 0) {
      throw new TypeError('OcgDuel.chain contains an invalid link/card entry');
    }
  }
  return candidate as Map<number, Card>;
}

/** Set a chain link in the projection fixture after validating the chain map and card UID. */
export function projectionSetChainLink(duel: OcgDuel, link: number, card: Card): void {
  assertPositiveLink(link);
  if (!Number.isSafeInteger(card.uid) || card.uid <= 0) throw new TypeError('Projection chain card requires a valid UID');
  projectionChainMap(duel).set(link, card);
}

/** Read the current resolving card after validating the private projection field. */
export function projectionSolvingCard(duel: OcgDuel): Card | undefined {
  const candidate: unknown = Reflect.get(duel, 'solving');
  if (candidate === undefined) return undefined;
  if (typeof candidate !== 'object' || candidate === null || !('uid' in candidate)
    || typeof candidate.uid !== 'number' || !Number.isSafeInteger(candidate.uid) || candidate.uid <= 0) {
    throw new TypeError('OcgDuel.solving is not a valid projected card');
  }
  return candidate as Card;
}

/** Add or remove a validated chain-link marker in the projection fixture. */
export function projectionSetChainFlag(duel: OcgDuel, flag: ChainFlag, link: number, enabled: boolean): void {
  assertPositiveLink(link);
  const candidate: unknown = Reflect.get(duel, flag);
  if (!(candidate instanceof Set)) throw new TypeError(`OcgDuel.${flag} is not a Set`);
  for (const value of candidate.values()) assertPositiveLink(value);
  if (enabled) candidate.add(link);
  else candidate.delete(link);
}

/** Read a validated chain-link marker set as an ordered snapshot. */
export function projectionChainFlags(duel: OcgDuel, flag: ChainFlag): number[] {
  const candidate: unknown = Reflect.get(duel, flag);
  if (!(candidate instanceof Set)) throw new TypeError(`OcgDuel.${flag} is not a Set`);
  const links = [...candidate.values()];
  for (const link of links) assertPositiveLink(link);
  return links;
}

/** Install the real OcgDuel prompt callback contract on a projection-only fixture. */
export function projectionSetAsk(duel: OcgDuel, ask: (prompt: Prompt, duel: OcgDuel) => Promise<unknown>): void {
  if (typeof ask !== 'function') throw new TypeError('Projection ask callback must be callable');
  if (!Reflect.set(duel, 'ask', ask) || Reflect.get(duel, 'ask') !== ask) {
    throw new TypeError('Projection ask callback could not be installed');
  }
}



/** Read one validated projected location through OcgDuel's private lookup boundary. */
export function projectionLookup(
  duel: OcgDuel,
  location: Pick<OcgCardLoc, 'controller' | 'location' | 'sequence'>,
): Card | null | undefined {
  if ((location.controller !== 0 && location.controller !== 1)
    || !Number.isSafeInteger(location.location) || location.location < 0
    || !Number.isSafeInteger(location.sequence) || location.sequence < 0) {
    throw new TypeError('Projection lookup requires a valid controller, location and sequence');
  }
  const result: unknown = privateMethod<[Pick<OcgCardLoc, 'controller' | 'location' | 'sequence'>], unknown>(
    duel, 'lookup',
  )(location);
  if (result == null) return result;
  if (typeof result !== 'object' || !('uid' in result)
    || typeof result.uid !== 'number' || !Number.isSafeInteger(result.uid) || result.uid <= 0) {
    throw new TypeError('OcgDuel.lookup returned an invalid projected card');
  }
  return result as Card;
}

/** Wrap the projection sync boundary; the audit callback runs only after the original sync completes. */
export function projectionWrapSync(duel: OcgDuel, afterSync: () => void): void {
  if (typeof afterSync !== 'function') throw new TypeError('Projection sync audit must be callable');
  const original: unknown = Reflect.get(duel, 'sync');
  if (typeof original !== 'function') throw new TypeError('OcgDuel.sync is not callable');
  const wrapped = (): void => {
    const result: unknown = Reflect.apply(original, duel, []);
    if (result !== undefined) throw new TypeError('OcgDuel.sync unexpectedly returned a value');
    afterSync();
  };
  if (!Reflect.set(duel, 'sync', wrapped) || Reflect.get(duel, 'sync') !== wrapped) {
    throw new TypeError('OcgDuel.sync wrapper could not be installed');
  }
}

/** Typed interception boundary for real OcgDuel update messages in integration tests. */
export function projectionWrapUpdate(
  duel: OcgDuel,
  wrapper: (message: OcgMessage, next: (message: OcgMessage) => Promise<void>) => Promise<void>,
): void {
  if (typeof wrapper !== 'function') throw new TypeError('Projection update wrapper must be callable');
  const original: unknown = Reflect.get(duel, 'update');
  if (typeof original !== 'function') throw new TypeError('OcgDuel.update is not callable');
  const next = async (message: OcgMessage): Promise<void> => {
    const result: unknown = await Reflect.apply(original, duel, [message]);
    if (result !== undefined) throw new TypeError('OcgDuel.update unexpectedly returned a value');
  };
  const wrapped = async (message: OcgMessage): Promise<void> => wrapper(message, next);
  if (!Reflect.set(duel, 'update', wrapped) || Reflect.get(duel, 'update') !== wrapped) {
    throw new TypeError('OcgDuel.update wrapper could not be installed');
  }
}

/** Typed interception boundary for real OcgDuel prompt answering in integration tests. */
export function projectionWrapAnswer(
  duel: OcgDuel,
  wrapper: (
    message: OcgMessage & { player: number },
    next: (message: OcgMessage & { player: number }) => Promise<OcgResponse | undefined>,
  ) => Promise<OcgResponse | undefined>,
): void {
  if (typeof wrapper !== 'function') throw new TypeError('Projection answer wrapper must be callable');
  const original: unknown = Reflect.get(duel, 'answer');
  if (typeof original !== 'function') throw new TypeError('OcgDuel.answer is not callable');
  const next = async (message: OcgMessage & { player: number }): Promise<OcgResponse | undefined> => {
    const result: unknown = await Reflect.apply(original, duel, [message]);
    return result as OcgResponse | undefined;
  };
  const wrapped = async (message: OcgMessage & { player: number }): Promise<OcgResponse | undefined> =>
    wrapper(message, next);
  if (!Reflect.set(duel, 'answer', wrapped) || Reflect.get(duel, 'answer') !== wrapped) {
    throw new TypeError('OcgDuel.answer wrapper could not be installed');
  }
}
