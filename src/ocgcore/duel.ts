import { seededRandom } from './random';
import { OcgCardHintType, OcgHintType, OcgHintTiming as T, OcgLocation as L, OcgMessageType as M, OcgPhase as P, OcgPosition, OcgResponseType as R, OcgType, SelectIdleCMDAction as I, SelectBattleCMDAction as B, type OcgCardLoc, type OcgLocPos, type OcgMessage, type OcgResponse } from 'ocgcore-wasm';
import type { Action, Card, DeckList, Phase, Player, Prompt, UIEvent } from '../engine/duel';
import type { CardDef, Side, Zone } from '../engine/types';
import type { DebugSetup } from '../engine/debug';
import { cardImagePasscode } from '../data/cardImages';
import { CARDS, getCard } from './catalog';
import { cardCatalog, cardData } from './data';
import type { Bundle, DatabaseRow } from './data';
import { cardMatchesAnnounceOpcodes } from './announce';
import type { OcgCoreSync } from 'ocgcore-wasm';
import { openDuel } from './session';
import { cpuChoice, decision, type Choice } from './choices';
import type { Difficulty } from '../engine/ai';
import { chooseScoredCpuChoice, cpuScore, cpuAttackProbeScore, cpuTributeScore, cpuDifficultyProfile, cpuShouldConsiderChain, cpuFusionTargetScore, isCpuMonsterResponse, isThreatNeutralizer, selectedCpuEffect, shouldAddOverdragonMaterial, shouldCpuChainOnOpponentEffect, shouldPreserveTimeWizard, shouldPreserveLifePointsForCost, cpuCanInspectSelectionCardIdentity, cpuShouldChangePosition, cpuChainContextBonus, cpuLifePointCost, chooseCpuBattleTarget, chooseCpuUnselectGroupIndex, isCpuMaterialSelectionEffect, cpuCardIsBattleIndestructible, cpuBattleTargetWillBeDestroyed, cpuBattleOutcomeScore, shouldUseCpuBattleSequencePlanner } from './cpuPolicy';
import { selectionOptions } from './selectionOptions';
import { fieldZoneOptions, selectedFieldPlaceIndices, type PlacementZone } from './fieldPlacement';
import { planCpuBattleSequence, type CpuBattlePlanOption } from './cpuPolicy';
import { buildCpuDeckProfile, createCpuOpponentModel, evaluateCpuPosition, forecastCpuOpponent, observeCpuOpponentAction, scoreCpuAction, scoreCpuDeckSynergy, scoreCpuSummonTrigger, scoreCpuOpponentBackrowProbe, scoreCpuOptionalEffectText, scoreCpuCoinCall, type CpuDeckProfile, type CpuOpponentModel, type CpuObservedAction, type CpuOptionalChoiceContext } from './cpuReasoning';
import { t } from '../i18n';
import { cardName } from '../i18n/cards';
import { createSetShuffleScope, mergeSetShuffleScopes, type SetShuffleScope } from './setShuffleScope';
import { selectSumAlternatives } from './selectSum';

export const SURRENDER = '__surrender__';
export interface RejectedAnswer { prompt: string; response: OcgResponse | undefined; human: boolean; attempt: number; turn: number; phase: Phase }
export interface CpuIdleDecisionCandidate {
  /** Index within the exact prompt.choices array. */
  choiceIndex: number;
  /** Core action kind, such as SELECT_SUMMON, SELECT_ACTIVATE, TO_BP or TO_EP. */
  action: string;
  /** Passcode of a Core-offered own card, or null for phase/shuffle actions. */
  cardCode: number | null;
  /** The base heuristic score before difficulty noise is applied. */
  score: number | null;
}

export interface CpuIdleDecisionObservation {
  difficulty: Difficulty;
  turn: number;
  phase: Phase;
  candidateCount: number;
  candidates: readonly CpuIdleDecisionCandidate[];
  chosenChoiceIndex: number;
  chosenAction: string;
  chosenCardCode: number | null;
  chosenScore: number | null;
  bestAction: string | null;
  bestCardCode: number | null;
  bestScore: number | null;
  /** One-based rank by base score; equal scores share a rank. */
  selectedRank: number | null;
  /** Best base score minus chosen base score. Not a rules-level regret estimate. */
  scoreGap: number | null;
}

type OcgTraceRecord = { event: 'prompt' | 'response'; turn: number; phase: Phase; rawMessages?: OcgMessage[]; prompt?: OcgMessage; response?: OcgResponse; board: unknown };
type PendingSummon = { card: Card; kind: 'normal' | 'flip' | 'special'; how: 'normal' | 'flip' | 'special' | 'fusion' | 'ritual'; materials: Card[] };
export const opp = (side: Side): Side => side === 0 ? 1 : 0;
const hidden: CardDef = { id: '', name: 'Face-down card', kind: 'monster', mtype: 'normal', art: '', text: '' };
const REASON_DESTROY = 0x1;
const REASON_BATTLE = 0x20;
const REASON_MATERIAL = 0x8;
const displayCards = new Map(CARDS.map(card => [Number(cardImagePasscode(card.id)), card]));
const phases: Partial<Record<number, Phase>> = {
  [P.DRAW]: 'DP', [P.STANDBY]: 'SP', [P.MAIN1]: 'M1', [P.BATTLE_START]: 'BP', [P.BATTLE_STEP]: 'BP', [P.MAIN2]: 'M2', [P.END]: 'EP',
};
const godTributes = new Set([10000000, 10000010, 10000020]);
function normalTributes(code: number, level = 0) {
  return godTributes.has(code) ? 3 : level >= 7 ? 2 : level >= 5 ? 1 : 0;
}

type Location = Pick<OcgCardLoc, 'controller' | 'location' | 'sequence'>;
type Ask = (prompt: Prompt, duel: OcgDuel) => Promise<unknown>;
/** Optional deterministic local harness for integration tests; this is not a transport or network adapter. */
export interface DuelRunHooks {
  seed?: readonly (string | bigint)[];
  exchange?: (message: OcgMessage, localPlayer: boolean, answer: () => Promise<OcgResponse | undefined>) => Promise<OcgResponse | undefined>;
}

function zoneOf(location: Location): Zone | undefined {
  switch (location.location) {
    case L.DECK: return 'deck';
    case L.HAND: return 'hand';
    case L.MZONE: return 'mzone';
    case L.SZONE: return location.sequence === 5 ? 'fzone' : 'szone';
    case L.GRAVE: return 'gy';
    case L.REMOVED: return 'banished';
    case L.EXTRA: return 'extra';
  }
}

/** Only monster/spell zones can be offered by the classic board's field-placement UI. */
function placementZoneOf(location: number | string, sequence: number): PlacementZone | undefined {
  if (location === L.MZONE) return 'mzone';
  if (location === L.SZONE) return sequence === 5 ? 'fzone' : 'szone';
  return undefined;
}

// ---- duel log: each line starts with an invisible character naming its kind, so the log can colour lines in any language
export type LogKind = 'turn' | 'play' | 'hurt' | 'heal' | 'lost' | 'note';
export const LOG_MARK: Record<LogKind, string> = { turn: '\u0001', play: '\u0002', hurt: '\u0003', heal: '\u0004', lost: '\u0005', note: '\u0006' };
const PHASE_NAMES: Record<Phase, string> = { DP: 'Draw Phase', SP: 'Standby Phase', M1: 'Main Phase 1', BP: 'Battle Phase', M2: 'Main Phase 2', EP: 'End Phase' };

// ---- CPU judgement helpers
const EXODIA_PIECES = new Set(['Exodia the Forbidden One', 'Left Arm of the Forbidden One', 'Right Arm of the Forbidden One',
  'Left Leg of the Forbidden One', 'Right Leg of the Forbidden One']);
const HARMFUL_TEXT = /cannot (?:attack|declare an attack|change (?:its|their) battle position|be tributed)|loses? \d+ (?:ATK|DEF)|(?:inflict|take) \d+ damage to (?:the )?(?:its )?controller|effects? (?:is|are) negated/i;
const BOOST_TEXT = /gains? \d+ (?:ATK|DEF)|increases?/i;
/** A card meant for the opponent's monsters (Mask of the Accursed, Paralyzing Potion…), not one that powers up its target. */
export const hurtsTarget = (card: CardDef) => HARMFUL_TEXT.test(card.text) && !BOOST_TEXT.test(card.text);
/** The LP a card charges each turn to stay on the field ("pay 100 LP or destroy this card"), or 0. */
export const upkeepCost = (card: CardDef) => Number(/pay (\d+) (?:LP|Life Points) or destroy this card/i.exec(card.text)?.[1] ?? 0);
/** The CPU stops paying an upkeep that would leave it at or below this many LP. */
export const UPKEEP_FLOOR = 1000;
/** Selection hints for effects that remove or take the chosen card: aimed at the opponent's cards. */
const REMOVAL_HINTS = new Set([502n, 503n, 505n, 507n, 520n]);
const FACEUP_HINT = 514n, EQUIP_HINT = 518n, TARGET_HINT = 551n;

/** Projects OCGCore state and decisions into the existing Phaser scene's view types. */
export class OcgDuel {
  players: [Player, Player];
  tp: Side = 0;
  turn = 0;
  phase: Phase = 'DP';
  logLines: string[] = [];
  disabledZones = 0;
  activeAttack: { attacker: Card; target: Card | null } | null = null;
  /** Transient targets announced for the current resolving chain link (not persistent card effects). */
  chainTargets: number[] = [];
  private ids = new Map<number, Card>();
  /** The visible OCG passcode for each projected object; needed to preserve UIDs across core shuffle messages. */
  private cardCodes = new WeakMap<Card, number>();
  /** Per-location/controller field slots affected by set-card shuffles before the next authoritative sync. */
  private pendingSetShuffles = new Map<number, SetShuffleScope>();
  /** Selection notifications are resolved only after the complete Core message batch has synced. */
  private deferredUiEvents?: ({ kind: 'event'; event: UIEvent }
    | { kind: 'selection'; player: Side | null; locations: Location[]; valid: boolean })[];
  private selectionPresentationActive = false;
  private chain = new Map<number, Card>();
  /** Chain links disabled while resolving (distinct from activation-negated links). */
  private disabledChainLinks = new Set<number>();
  /** Activation-negated links are marked before their later CHAIN_SOLVED completion message. */
  private negatedChainLinks = new Set<number>();
  private session?: ReturnType<typeof openDuel>;
  private engineFirst: Side = 0;
  private stopped = false;
  /** One OcgDuel instance owns exactly one native OCGCore handle for its lifetime. */
  private runStarted = false;
  private cpuRandom: () => number = Math.random;
  private nextId = 1;
  private slot?: number;
  private cpuAttacker?: Card;
  /** A CPU-selected attacker is committed only after the next Core advance accepts its response. */
  private pendingCpuAttacker?: Card | null;
  private readonly cancelledCpuAttacks = new Set<number>();
  /** Whether Core offered a legal Battle Phase exit when it accepted the current CPU attacker. */
  private cpuAttackCanCancel = false;
  private pendingCpuAttackCanCancel?: boolean;
  /** A canceled attack becomes persistent only after Core accepts the final cancel response. */
  private pendingCancelledCpuAttack?: number;
  private selectionHint?: { player: number; id: bigint };
  private cpuAttackCostPaid = false;
  private attackTarget?: Card | null;
  private choosingAttack = false;
  private destroyed = new Set<number>();
  private readonly cpuDeckProfiles: readonly CpuDeckProfile[];
  /** Per-seat, public-only opponent history. It is bounded and exists only for this duel instance. */
  private cpuOpponentModels: [CpuOpponentModel, CpuOpponentModel] = [createCpuOpponentModel(), createCpuOpponentModel()];
  /** The last CPU Quick Effect offered to Core, retained only until a retry or CHAIN_END. */
  private lastCpuChainCardCode: number | null = null;
  /** Cards just used as summon materials, shown spiralling into the next Fusion Summon. */
  private materials: Card[] = [];
  /** The chain link resolving now, while it resolves. */
  private solving?: Card;
  /**
   * Cards an effect sent from the Deck to the Graveyard, by the uid of the card whose effect it was: Future Fusion
   * sends its materials turns before it Fusion Summons, and the summon spirals them in all the same.
   */
  private delayedMaterials = new Map<number, Card[]>();
  /** The side that just summoned a monster, until play moves on: the CPU answers summons with its traps. */
  private lastSummon: Side | null = null;
  /** Summon attempts are not successes; the matching *_SUMMONED marker commits the UI event. */
  private pendingSummons = new Map<number, PendingSummon>();
  /** Chain windows already shown to the human this turn, so Smart chain prompts ask once per moment. */
  private shownWindows = new Set<string>();
  private summonAttempts = 0;
  /** The card the CPU is activating, so its target choices can follow what the card does. */
  private cpuEffect?: CardDef;
  /** An effect chosen by the CPU; it becomes active only after Core accepts the final exchanged response. */
  private pendingCpuEffect?: CardDef;
  /** Fusion target selected by this CPU; undefined means Core resolved a sole legal target implicitly. */
  private cpuFusionMaterialTarget?: CardDef | null;
  /** A Fusion target is staged from the final CPU response and committed only after Core accepts it. */
  private pendingCpuFusionMaterialTarget?: CardDef | null;
  constructor(private decks: [DeckList, DeckList], names: [string, string], private ask: Ask | null,
    private emit: (event: UIEvent) => Promise<void> | void, readonly startingLP = 8000,
    public delay = 200, public nearDelay = 200, private refresh = () => {},
    private readonly cpuDifficulty: readonly [Difficulty, Difficulty] = ['normal', 'normal']) {
    const player = (side: Side): Player => {
      const n = side;
      return {
        side, name: names[n], lp: startingLP, deck: decks[n].main.map(() => this.card(side, 'deck')),
        extra: decks[n].extra.map(id => this.card(side, 'extra', getCard(id))), hand: [], m: Array(5).fill(null),
        s: Array(5).fill(null), f: null, gy: [], banished: [], normalDone: false, extraDone: 0, bonusSummons: 0, shieldTurn: -1, noAttackTurn: -1,
      };
    };
    this.players = [player(0), player(1)];
    this.cpuDeckProfiles = decks.map(deck => buildCpuDeckProfile(
      [...deck.main, ...deck.extra].flatMap(id => {
        try {
          const card = getCard(id);
          return [{ name: card.name, text: card.text, kind: card.kind, stype: card.stype, mtype: card.mtype }];
        } catch {
          return [];
        }
      }),
    ));
  }

  private side(player: number) { return player === 0 ? this.engineFirst : opp(this.engineFirst); }

  private observeCpuOpponentAction(actor: Side, action: CpuObservedAction, card?: CardDef) {
    const observer = opp(actor);
    this.cpuOpponentModels[observer] = observeCpuOpponentAction(this.cpuOpponentModels[observer], {
      action,
      removal: action === 'chain' && !!card && /destroy|banish|return .* hand|take control|negate/i.test(card.text),
      ...(card?.name ? { publicCardName: card.name } : {}),
    });
  }
  private async emitUiEvent(event: UIEvent) {
    if (this.deferredUiEvents) this.deferredUiEvents.push({ kind: 'event', event });
    else await this.emit(event);
  }
  private deferSelection(player: Side | null, locations: readonly OcgLocPos[]) {
    this.deferredUiEvents ??= [];
    if (this.selectionPresentationActive) {
      this.selectionPresentationActive = false;
      this.deferredUiEvents.push({ kind: 'event', event: { t: 'selectionClear' } });
    }
    this.deferredUiEvents.push({
      kind: 'selection', player,
      locations: locations.map(({ controller, location, sequence }) => ({ controller, location, sequence })),
      valid: true,
    });
  }
  private invalidateDeferredSelections() {
    for (const item of this.deferredUiEvents ?? []) if (item.kind === 'selection') item.valid = false;
  }
  private async clearSelectionPresentation(force = false) {
    const pending = this.deferredUiEvents?.some(item => item.kind === 'selection' && item.valid) ?? false;
    const alreadyQueued = this.deferredUiEvents?.some(item =>
      item.kind === 'event' && item.event.t === 'selectionClear') ?? false;
    if ((force || pending || this.selectionPresentationActive) && !alreadyQueued) {
      await this.emitUiEvent({ t: 'selectionClear' });
    }
    this.selectionPresentationActive = false;
  }
  private async flushDeferredUiEvents() {
    const pending = this.deferredUiEvents;
    this.deferredUiEvents = undefined;
    if (!pending) return;
    for (const item of pending) {
      if (this.stopped) return;
      if (item.kind === 'event') {
        await this.emit(item.event);
        continue;
      }
      if (!item.valid) continue;
      const locations = item.locations.flatMap(location => {
        const zone = zoneOf(location);
        const card = this.lookup(location);
        const controller = this.side(location.controller);
        if (!zone || !card || card.zone !== zone || card.ctrl !== controller || card.slot !== location.sequence) return [];
        return [{ uid: card.uid, controller, zone, sequence: location.sequence }];
      });
      if (locations.length) {
        this.selectionPresentationActive = true;
        await this.emit({ t: 'selection', player: item.player, locations });
      }
    }
  }
  private selectionLocationInvalidated(type: OcgMessage['type']) {
    switch (type) {
      case M.MOVE: case M.REMOVE_CARDS: case M.SWAP: case M.SWAP_GRAVE_DECK:
      case M.SHUFFLE_HAND: case M.SHUFFLE_EXTRA: case M.SHUFFLE_SET_CARD:
      case M.REVERSE_DECK: case M.SHUFFLE_DECK: case M.DRAW: case M.RELOAD_FIELD:
        return true;
      default:
        return false;
    }
  }
  name(side: Side) { return this.players[side].name; }
  banishedFor(side: Side) {
    return [...this.players[0].banished, ...this.players[1].banished].filter(card => card.owner === side);
  }
  byUid(uid: number) { return this.ids.get(uid); }
  onField(c: Card) { return c.zone === 'mzone' || c.zone === 'szone' || c.zone === 'fzone'; }
  private knows(side: Side) { return side === 0; }
  fieldCards(side: Side) { const p = this.players[side]; return [...p.m, ...p.s, p.f].filter((c): c is Card => c !== null); }
  handRevealed(side: Side) { return this.players[side].hand.every(c => c.faceUp); }
  atk(card: Card) { return card.data.atk ?? card.def.atk ?? 0; }
  defv(card: Card) { return card.data.def ?? card.def.def ?? 0; }
  nameOf(card: Card) { return card.def.name; }
  equipsOf(card: Card) { return [...this.fieldCards(0), ...this.fieldCards(1)].filter(c => c.equipTo === card.uid); }
  equippedTo(card: Card) { const target = card.equipTo === undefined ? undefined : this.byUid(card.equipTo); return target; }
  /** OCGCore clear_card_target() clears both the card's outgoing targets and incoming target-owner links. */
  private clearTargetRelations(card: Card) {
    delete card.targetedCards;
    for (const other of this.ids.values()) {
      if (other === card || !other.targetedCards?.includes(card.uid)) continue;
      const remaining = other.targetedCards.filter(uid => uid !== card.uid);
      if (remaining.length) other.targetedCards = remaining;
      else delete other.targetedCards;
    }
  }
  /** Detach both sides of Equip relationships when the target/card leaves the state that supports Equip. */
  private clearEquipRelations(card: Card) {
    delete card.equipTo;
    for (const other of this.ids.values()) {
      if (other !== card && other.equipTo === card.uid) delete other.equipTo;
    }
  }
  /** Add a duel-log line. `kind` picks its colour in the log (see LOG_KINDS); it rides along as an invisible first character. */
  log(text: string, kind: LogKind = 'note') { const line = LOG_MARK[kind] + text; this.logLines.push(line); void this.emitUiEvent({ t: 'log', text: line }); }
  stop() { this.stopped = true; this.deferredUiEvents = undefined; this.selectionPresentationActive = false; this.session?.close(); }
  /** Called when the core rejects an answer, with what was asked and answered (for error reports). */
  onRejected?: (info: RejectedAnswer) => void;
  /** Optional benchmark/debug observer; it returns before building telemetry when unset. */
  onCpuIdleDecision?: (observation: CpuIdleDecisionObservation) => void;
  /** Set OCGCORE_TRACE=1 to emit raw core messages, prompts, responses and projected board snapshots as JSON lines. */
  private trace(record: OcgTraceRecord) {
    const processLike = (globalThis as typeof globalThis & { process?: { env?: Record<string, string | undefined> } }).process;
    if (processLike?.env?.OCGCORE_TRACE !== '1') return;
    const board = this.players.map(player => ({ side: player.side, lp: player.lp,
      hand: player.hand.map(card => ({ name: card.def.name, zone: card.zone, faceUp: card.faceUp })),
      monsters: player.m.map(card => card && ({ name: card.def.name, zone: card.zone, slot: card.slot, faceUp: card.faceUp, pos: card.pos })),
      spells: player.s.map(card => card && ({ name: card.def.name, zone: card.zone, slot: card.slot, faceUp: card.faceUp })),
      field: player.f && { name: player.f.def.name, zone: player.f.zone, faceUp: player.f.faceUp },
      graveyard: player.gy.map(card => card.def.name), banished: player.banished.map(card => card.def.name), deckCount: player.deck.length }));
    console.info('[OCGCore trace] ' + JSON.stringify({ ...record, board }, (_key, value) => typeof value === 'bigint' ? value.toString() : value));
  }

  /** Build legal ANNOUNCE_CARD candidates from the opponent's known deck list, never from hidden draw order. */
  private cpuAnnounceOptions(side: Side, opcodes?: readonly bigint[]): { code: number; score: number }[] {
    const rows = this.session?.rows;
    if (!rows?.size) return [];
    const matchesOpcodeFilter = (row: DatabaseRow) => !opcodes
      || cardMatchesAnnounceOpcodes(cardData(row), opcodes);
    const opponentDeck = this.decks[opp(side)];
    const counts = new Map<string, number>();
    for (const id of [...opponentDeck.main, ...opponentDeck.extra]) counts.set(id, (counts.get(id) ?? 0) + 1);
    const candidates = new Map<number, { code: number; score: number }>();
    for (const [id, copies] of counts) {
      const code = Number(cardImagePasscode(id));
      const row = rows.get(code);
      if (!Number.isSafeInteger(code) || code <= 0 || !row || !matchesOpcodeFilter(row)) continue;
      let card: CardDef | undefined;
      try { card = getCard(id); } catch { /* Some imported legacy IDs have no UI definition. */ }
      const atk = card?.atk ?? Number(row.atk);
      const def = card?.def ?? Number(row.def);
      const text = card?.text ?? row.desc;
      const effectWeight = /negat|destroy|banish|draw|search|special summon|cannot/i.test(text) ? 600 : 0;
      const score = (Number.isFinite(atk) ? atk : 0) + (Number.isFinite(def) ? def * 0.15 : 0)
        + effectWeight + (card?.effects?.length ?? 0) * 350 + Math.min(copies, 3) * 25;
      const previous = candidates.get(code);
      if (!previous || score > previous.score) candidates.set(code, { code, score });
    }
    if (candidates.size) return [...candidates.values()];
    // A valid fallback still exists if a legacy deck ID cannot be mapped to the imported catalog.
    return [...rows.values()].filter(matchesOpcodeFilter).map(row => {
      const code = Number(row.id);
      const atk = Number(row.atk), def = Number(row.def);
      return { code, score: (Number.isFinite(atk) ? atk : 0) + (Number.isFinite(def) ? def * 0.15 : 0) };
    }).filter(option => Number.isSafeInteger(option.code) && option.code > 0);
  }

  /** A legal CPU fallback; its difficulty policy may vary preferences but never invents an OCGore response. */
  private fallback(message: OcgMessage & { player: number }): OcgResponse {
    const side = this.side(message.player);
    const difficulty = this.cpuDifficulty[side];
    // After Core rejects a CPU chain response, retry a different Core-offered Quick Effect when one exists.
    // This avoids repeating the same failed link and avoids the generic Pass choice masking a valid alternative.
    if ((side !== 0 || !this.ask) && message.type === M.SELECT_CHAIN && !message.forced) {
      const candidates = message.selects.flatMap((loc, index) => {
        const card = this.definition(loc.code);
        return this.cpuChains(side, card, difficulty) && loc.code !== this.lastCpuChainCardCode
          ? [{ score: this.cpuChainScore(card, side, difficulty), value: index }] : [];
      });
      this.lastCpuChainCardCode = null;
      const pick = chooseScoredCpuChoice(candidates, difficulty, this.cpuRandom);
      if (pick !== undefined) return { type: R.SELECT_CHAIN, index: pick };
    }
    const prompt = decision(message, code => cardName(this.definition(code)), this.session?.describe,
      this.cpuAnnounceOptions(side, message.type === M.ANNOUNCE_CARD ? message.opcodes : undefined));
    this.configureCpuSelection(message, prompt, side);
    return cpuChoice(prompt, difficulty, this.cpuRandom);
  }

  private card(owner: Side, zone: Zone, def = hidden): Card {
    const card: Card = { uid: this.nextId++, def, owner, ctrl: owner, zone, slot: -1, faceUp: false, pos: 'atk',
      mv: 0, turnIn: 0, summonedTurn: -1, posTurn: -1, attacks: 0, mods: [], properly: false, counter: 0,
      noAttackTurn: -1, opt: {}, token: def.token === true, data: {}, last: {}, mark: {} };
    this.ids.set(card.uid, card);
    const displayCode = /^ocg_(\d+)$/.exec(def.id)?.[1];
    const code = displayCode ? Number(displayCode) : def.id ? Number(cardImagePasscode(def.id)) : 0;
    if (Number.isSafeInteger(code) && code > 0) this.cardCodes.set(card, code);
    return card;
  }
  private definition(code: number): CardDef {
    if (!code) return hidden;
    const row = this.session?.rows.get(code);
    const metadata = displayCards.get(code);
    if (metadata) return { ...metadata, text: row?.desc ?? metadata.text };
    if (!row) return hidden;
    const type = Number(row.type);
    return { id: `ocg_${code}`, name: row.name, text: row.desc, art: '', kind: type & 1 ? 'monster' : type & 2 ? 'spell' : 'trap',
      mtype: type & 64 ? 'fusion' : type & 128 ? 'ritual' : type & 32 ? 'effect' : 'normal',
      stype: type & 0x80000 ? 'field' : type & 0x10000 ? 'quick' : 'normal', atk: Number(row.atk), def: Number(row.def), lv: Number(row.level) & 255,
      token: (type & OcgType.TOKEN) !== 0 };
  }
  /** Keep the shared Card and CardDef token markers aligned when the OCG snapshot changes identity/visibility. */
  private setDefinition(card: Card, def: CardDef, code = 0) {
    card.def = def;
    card.token = def.token === true;
    if (Number.isSafeInteger(code) && code > 0) this.cardCodes.set(card, code);
    else this.cardCodes.delete(card);
  }
  /**
   * SHUFFLE_HAND/SHUFFLE_EXTRA carry the post-shuffle passcodes. A passcode identifies a Card object
   * only when it occurs exactly once in both the old pile and the returned order. Duplicate or hidden
   * entries are physically ambiguous: invalidate their old UIDs and let sync() create fresh projections.
   */
  private reorderPileByCodes(side: Side, zone: 'hand' | 'extra', rawCodes: readonly number[]) {
    const pile = this.players[side][zone];
    const codes = rawCodes.map(raw => (Number(raw) >>> 0) & 0x7fffffff);
    const oldCodes = pile.map(card => this.cardCodes.get(card) ?? 0);
    const count = (values: readonly number[]) => {
      const counts = new Map<number, number>();
      for (const code of values) if (code > 0) counts.set(code, (counts.get(code) ?? 0) + 1);
      return counts;
    };
    const oldCounts = count(oldCodes);
    const newCounts = count(codes);
    const oldByCode = new Map<number, Card>();
    for (let index = 0; index < pile.length; index++) {
      const code = oldCodes[index]!;
      if (code > 0 && oldCounts.get(code) === 1) oldByCode.set(code, pile[index]!);
    }

    const preserved = new Set<Card>();
    const ordered = codes.map(code => {
      const match = code > 0 && newCounts.get(code) === 1 && oldCounts.get(code) === 1
        ? oldByCode.get(code)
        : undefined;
      if (match) {
        preserved.add(match);
        return match;
      }
      // Do not carry a potentially unrelated identity through duplicate/hidden/unknown shuffle slots.
      return this.card(side, zone);
    });

    for (const card of pile) if (!preserved.has(card)) this.ids.delete(card.uid);
    pile.splice(0, pile.length, ...ordered);
  }
  /**
   * Magical Hats / SHUFFLE_SET_CARD can move Set cards between slots without individual MOVE messages.
   * The decoder's `cards[{from,to}]` payload is not the source of truth; the core query is authoritative.
   * Preserve a prior UID only when its visible passcode is unique in both snapshots. Duplicate and hidden
   * passcodes cannot distinguish physical copies, so their previous objects are invalidated before sync().
   */
  private reorderFieldBySnapshot(side: Side, location: typeof L.MZONE | typeof L.SZONE, rows: readonly ({ code?: number } | null)[], affectedSequences?: ReadonlySet<number>) {
    const player = this.players[side];
    const slots: (Card | null)[] = location === L.MZONE ? [...player.m] : [...player.s, player.f];
    // duelQueryLocation returns fixed field slots (including the Field Zone at SZONE sequence 5); never truncate.
    if (rows.length < slots.length) return;
    const oldCodes = slots.map(card => card ? this.cardCodes.get(card) ?? 0 : 0);
    const newCodes = rows.slice(0, slots.length).map(row => (Number(row?.code ?? 0) >>> 0) & 0x7fffffff);
    const count = (values: readonly number[]) => {
      const counts = new Map<number, number>();
      for (const code of values) if (code > 0) counts.set(code, (counts.get(code) ?? 0) + 1);
      return counts;
    };
    const oldCounts = count(oldCodes);
    const newCounts = count(newCodes);
    const oldByCode = new Map<number, Card>();
    for (let index = 0; index < slots.length; index++) {
      const card = slots[index];
      const code = oldCodes[index]!;
      if (card && code > 0 && oldCounts.get(code) === 1) oldByCode.set(code, card);
    }

    const ordered: (Card | null)[] = Array(slots.length).fill(null);
    const preserved = new Set<Card>();
    for (let index = 0; index < slots.length; index++) {
      // Slots outside the shuffle's from/to set were not shuffled: retain their existing object
      // even when its passcode is hidden. The snapshot remains authoritative for card state.
      if (affectedSequences && !affectedSequences.has(index)) {
        const unchanged = slots[index];
        if (unchanged) { ordered[index] = unchanged; preserved.add(unchanged); }
        continue;
      }
      const code = newCodes[index]!;
      const match = code > 0 && newCounts.get(code) === 1 && oldCounts.get(code) === 1
        ? oldByCode.get(code)
        : undefined;
      if (match) {
        ordered[index] = match;
        preserved.add(match);
      }
    }
    // Invalidate every old field identity that could not be proven by a unique passcode match.
    for (const card of slots) if (card && !preserved.has(card)) this.ids.delete(card.uid);
    if (location === L.MZONE) player.m.splice(0, player.m.length, ...ordered);
    else {
      player.s.splice(0, player.s.length, ...ordered.slice(0, 5));
      player.f = ordered[5] ?? null;
    }
  }
  private fieldSlot(loc: Location, card: Card | null) {
    const zone = zoneOf(loc);
    const side = this.side(loc.controller);
    if (zone === 'fzone') this.players[side].f = card;
    else if (zone === 'mzone' || zone === 'szone') {
      const slots = this.pile(side, zone);
      if (loc.sequence >= 0 && loc.sequence < slots.length) slots[loc.sequence] = card;
    }
    if (card && zone) {
      const position = 'position' in loc ? Number((loc as OcgLocPos).position ?? 0) : 0;
      Object.assign(card, { zone, ctrl: side, slot: loc.sequence, faceUp: !!(position & 5), pos: position & 12 ? 'def' : 'atk' });
    }
  }
  /** Apply SWAP using the passcodes carried by the two post-swap locations. Never guess when identities are hidden. */
  private applySwap(firstLoc: OcgLocPos & OcgCardLoc, secondLoc: OcgLocPos & OcgCardLoc) {
    const firstZone = zoneOf(firstLoc), secondZone = zoneOf(secondLoc);
    const fieldZones = new Set<Zone>(['mzone', 'szone', 'fzone']);
    if (!firstZone || !secondZone || !fieldZones.has(firstZone) || !fieldZones.has(secondZone)) return;
    const same = firstLoc.controller === secondLoc.controller && firstLoc.location === secondLoc.location
      && firstLoc.sequence === secondLoc.sequence;
    if (same) return;
    const first = this.lookup(firstLoc), second = this.lookup(secondLoc);
    const code = (loc: OcgCardLoc) => (Number(loc.code ?? 0) >>> 0) & 0x7fffffff;
    const firstCode = code(firstLoc), secondCode = code(secondLoc);
    const firstKnown = first ? this.cardCodes.get(first) ?? 0 : 0;
    const secondKnown = second ? this.cardCodes.get(second) ?? 0 : 0;
    if (first && second && firstCode > 0 && secondCode > 0
      && firstCode === firstKnown && secondCode === secondKnown && firstCode !== secondCode) {
      // OCGCore serializes the original locations before changing the cards' current sequences.
      // When the projection still reflects that pre-swap state, exchange the two Card objects.
      this.fieldSlot(firstLoc, second);
      this.fieldSlot(secondLoc, first);
      return;
    }
    if (first && second && firstCode > 0 && secondCode > 0 && firstCode !== secondCode
      && firstCode === secondKnown && secondCode === firstKnown) {
      // A preceding MOVE batch may already have reflected this exchange. Do not swap the objects twice.
      this.fieldSlot(firstLoc, first);
      this.fieldSlot(secondLoc, second);
      return;
    }
    // Hidden, duplicate, missing or inconsistent codes cannot identify which object moved to which slot.
    // Drop only these field UIDs; the post-message query will reconstruct both slots without cross-wiring identity.
    if (first) this.ids.delete(first.uid);
    if (second) this.ids.delete(second.uid);
    this.fieldSlot(firstLoc, null);
    this.fieldSlot(secondLoc, null);
  }
  private resetPile(side: Side, zone: 'deck' | 'gy' | 'extra') {
    const pile = this.players[side][zone];
    for (const card of pile) this.ids.delete(card.uid);
    pile.splice(0, pile.length);
  }
  /** Drop a Deck-top identity when the physical card is no longer publicly known. */
  private clearDeckTopIdentity(card: Card, keepFaceUp = false) {
    if (card.data.deckTopPublic !== true) return;
    if (keepFaceUp && card.data.deckTopVisibility === 'faceup') return;
    delete card.data.deckTopPublic;
    delete card.data.deckTopVisibility;
    delete card.data.deckTopPosition;
    this.setDefinition(card, hidden);
  }
  private clearDeckTopIdentities(side: Side, keepFaceUp = false) {
    for (const card of this.players[side].deck) this.clearDeckTopIdentity(card, keepFaceUp);
  }
  private pile(side: Side, zone: Exclude<Zone, 'fzone'>): (Card | null)[] {
    const player = this.players[side];
    return zone === 'mzone' ? player.m : zone === 'szone' ? player.s : player[zone];
  }
  private lookup(loc: Location) {
    const zone = zoneOf(loc);
    const side = this.side(loc.controller);
    return zone === 'fzone' ? this.players[side].f : zone ? this.pile(side, zone)[loc.sequence] : undefined;
  }
  private put(card: Card, loc: OcgLocPos, code: number) {
    const zone = zoneOf(loc);
    if (!zone) return;
    const side = this.side(loc.controller);
    const faceUp = !!(loc.position & 5);
    const visible = zone === 'gy' || (zone !== 'deck' && (faceUp || this.knows(side) && zone !== 'banished'));
    if (code || !visible) this.setDefinition(card, this.definition(visible ? code : 0), visible ? code : 0);
    Object.assign(card, { zone, ctrl: side, slot: loc.sequence, faceUp, pos: loc.position & 12 ? 'def' : 'atk' });
    if (zone === 'fzone') this.players[side].f = card;
    else if (zone === 'mzone' || zone === 'szone') this.pile(side, zone)[loc.sequence] = card;
    else this.pile(side, zone).splice(loc.sequence, 0, card);
  }
  private remove(loc: Location) {
    const zone = zoneOf(loc);
    const side = this.side(loc.controller);
    if (zone === 'fzone') this.players[side].f = null;
    else if (zone === 'mzone' || zone === 'szone') this.pile(side, zone)[loc.sequence] = null;
    else if (zone) this.pile(side, zone).splice(loc.sequence, 1);
  }

  private cancelPendingSummon(card: Card) {
    if (!this.pendingSummons.delete(card.uid)) return;
    if (!this.pendingSummons.size) this.lastSummon = null;
  }

  private async completeSummons(kind: PendingSummon['kind']) {
    const completed = [...this.pendingSummons.values()].filter(pending => pending.kind === kind);
    for (const pending of completed) {
      this.pendingSummons.delete(pending.card.uid);
      const { card, how, materials } = pending;
      this.log(t(how === 'normal' ? '{player} Normal Summons {card}.'
        : how === 'flip' ? '{player} Flip Summons {card}.'
          : '{player} Special Summons {card}.',
      { player: this.name(card.ctrl), card: cardName(card.def) }), 'play');
      this.lastSummon = card.ctrl;
      if (how === 'ritual') await this.emitUiEvent({ t: 'ritual', card });
      if (how === 'fusion') {
        const delayed = !materials.length && this.solving ? this.delayedMaterials.get(this.solving.uid) : undefined;
        if (delayed) this.delayedMaterials.delete(this.solving!.uid);
        await this.emitUiEvent({ t: 'fusion', card, materials: delayed ?? materials });
      }
      await this.emitUiEvent({ t: 'summon', card, how });
    }
  }

  private async update(message: OcgMessage) {
    if (this.selectionLocationInvalidated(message.type)) {
      const hadPendingSelection = this.deferredUiEvents?.some(item => item.kind === 'selection' && item.valid) ?? false;
      if (hadPendingSelection) this.invalidateDeferredSelections();
      await this.clearSelectionPresentation(hadPendingSelection);
    }
    let event: UIEvent | undefined;
    switch (message.type) {
      case M.CARD_SELECTED:
        this.deferSelection(null, message.cards);
        break;
      case M.RANDOM_SELECTED:
        this.deferSelection(this.side(message.player), message.cards);
        break;
      case M.FIELD_DISABLED:
        this.disabledZones = this.engineFirst === 0 ? message.field_mask
          : (message.field_mask >>> 16) | (message.field_mask << 16);
        break;
      case M.UPDATE_DATA: case M.UPDATE_CARD:
        // ocgcore-wasm@0.1.6 marks both variants as "Not used" and exposes only the type tag.
        // Do not infer card fields from these markers; run() reconciles the authoritative query snapshot
        // once the whole message batch has been applied, preserving MOVE/POS_CHANGE ordering.
        break;
      case M.ADD_COUNTER: case M.REMOVE_COUNTER: {
        const card = this.lookup(message);
        if (card) {
          const counts = card.data.ctr ??= {};
          const id = message.counter_type;
          const delta = message.type === M.ADD_COUNTER ? message.count : -message.count;
          counts[id] = Math.max(0, (counts[id] ?? 0) + delta);
        }
        break;
      }
      case M.CARD_HINT: {
        const card = this.lookup(message);
        if (card && message.card_hint === OcgCardHintType.TURN) card.data.turnCounter = Number(message.description);
        break;
      }
      case M.HINT:
        if (message.hint_type === OcgHintType.SELECTMSG) this.selectionHint = { player: message.player, id: message.hint };
        break;
      case M.NEW_TURN:
        this.activeAttack = null;
        this.lastSummon = null;
        this.shownWindows.clear();
        this.cpuAttacker = undefined;
        this.cpuAttackCanCancel = false;
        this.pendingCpuAttackCanCancel = undefined;
        this.cancelledCpuAttacks.clear();
        this.tp = this.side(message.player);
        this.phase = 'DP';
        event = { t: 'turn', player: this.tp, turn: ++this.turn };
        this.log(t('Turn {n} · {player}', { n: this.turn, player: this.name(this.tp) }), 'turn');
        break;
      case M.NEW_PHASE:
        if (phases[message.phase] && this.phase !== phases[message.phase]) {
          this.phase = phases[message.phase]!;
          this.lastSummon = null;
          if (this.phase !== 'BP') this.activeAttack = null;
          this.log(t(PHASE_NAMES[this.phase]) + '.');
          event = { t: 'phase', phase: this.phase };
        }
        break;
      case M.DRAW: {
        const side = this.side(message.player);
        const p = this.players[side];
        if (message.drawn.length) this.log(t(message.drawn.length === 1 ? '{player} draws 1 card.' : '{player} draws {n} cards.', { player: this.name(side), n: message.drawn.length }));
        for (const draw of message.drawn) {
          const card = p.deck.pop() ?? this.card(side, 'deck');
          this.clearDeckTopIdentity(card);
          Object.assign(card, { zone: 'hand', ctrl: side, slot: p.hand.length, faceUp: !!(draw.position & 5) });
          // DRAW changes identity/visibility too: keep Card.token aligned with the new CardDef,
          // and never reveal an opponent's private draw merely because the message contains its code.
          const visibleCode = this.knows(side) ? draw.code : 0;
          this.setDefinition(card, this.definition(visibleCode), visibleCode);
          p.hand.push(card);
          await this.emitUiEvent({ t: 'draw', card, player: side });
        }
        break;
      }
      case M.REMOVE_CARDS: {
        // The payload contains the cards' locations before removal. Process each pile from the
        // highest sequence down so removing one card cannot shift the next location in the payload.
        const seen = new Set<string>();
        const removed = new Set<number>();
        const locations = [...message.cards].sort((a, b) =>
          a.controller - b.controller || a.location - b.location || b.sequence - a.sequence);
        for (const loc of locations) {
          const key = `${loc.controller}:${loc.location}:${loc.sequence}`;
          if (seen.has(key)) continue;
          seen.add(key);
          const card = this.lookup(loc);
          if (!card) continue;
          if (zoneOf(loc) === 'deck') this.clearDeckTopIdentity(card);
          this.cancelPendingSummon(card);
          this.clearTargetRelations(card);
          this.clearEquipRelations(card);
          this.remove(loc);
          this.ids.delete(card.uid);
          this.cancelledCpuAttacks.delete(card.uid);
          this.destroyed.delete(card.uid);
          removed.add(card.uid);
        }
        if (removed.size) {
          this.materials = this.materials.filter(card => !removed.has(card.uid));
          for (const [uid, materials] of this.delayedMaterials) {
            const remaining = materials.filter(card => !removed.has(card.uid));
            if (remaining.length === materials.length) continue;
            if (remaining.length) this.delayedMaterials.set(uid, remaining);
            else this.delayedMaterials.delete(uid);
          }
          const targets = this.chainTargets.filter(uid => !removed.has(uid));
          if (targets.length !== this.chainTargets.length) {
            this.chainTargets = targets;
            event = { t: 'chainTargets', cards: targets.map(uid => this.ids.get(uid)).filter((card): card is Card => !!card) };
          }
        }
        break;
      }
      case M.MOVE: {
        const from = zoneOf(message.from);
        const to = zoneOf(message.to);
        const card = this.lookup(message.from) ?? this.card(this.side(message.to.controller), to ?? 'deck');
        if ((from === 'deck' && to !== 'deck') || (from !== 'deck' && to === 'deck')) this.clearDeckTopIdentity(card);
        if (from === 'mzone' && to !== 'mzone') {
          this.cancelPendingSummon(card);
          // A card that leaves the Monster Zone and later returns is a fresh Core-legal
          // attacker. Keep the cancellation marker only while this physical card stays on MZONE.
          this.cancelledCpuAttacks.delete(card.uid);
        }
        const battleDestroyed = this.destroyed.delete(card.uid);
        // materials leave the hand or field for the Graveyard, banishment or the deck
        const reason = from && to && from !== to && (this.onField(card) || ['gy', 'banished', 'deck', 'extra'].includes(to)) ? this.session?.moveReason(message.to, message.card) ?? 0 : 0;
        if (reason & REASON_MATERIAL) this.materials.push(card);
        else if (this.solving && from === 'deck' && to === 'gy' && this.solving !== card) {
          // a snapshot: the Graveyard's card objects can be reused for other cards later
          const sent = this.delayedMaterials.get(this.solving.uid) ?? [];
          sent.push({ ...card, def: this.definition(message.card) });
          this.delayedMaterials.set(this.solving.uid, sent);
        }
        if (this.onField(card) && from !== to) this.delayedMaterials.delete(card.uid);
        if (this.onField(card) && (battleDestroyed || (reason & REASON_DESTROY))) {
          await this.emitUiEvent({ t: 'destroy', card, by: battleDestroyed || (reason & REASON_BATTLE) ? 'battle' : 'effect' });
        }
        // A location change resets OCGCore card-target relations. A control change within the same
        // location (e.g. MZONE -> MZONE) deliberately preserves them, matching MoveToField semantics.
        if (message.from.location !== message.to.location) {
          this.clearTargetRelations(card);
          this.clearEquipRelations(card);
        }
        this.remove(message.from);
        if (!to || !['mzone', 'szone', 'fzone'].includes(to)) {
          delete card.data.turnCounter;
          delete card.data.ctr;
        }
        if (to) this.put(card, message.to, message.card);
        else this.ids.delete(card.uid);
        if (to === 'banished' || to === 'gy') {
          const name = card.def.id ? cardName(card.def) : t('A face-down card');
          this.log(t(to === 'banished' ? '{card} was banished.' : '{card} was sent to the Graveyard.', { card: name }), 'lost');
        }
        if (from && to) event = { t: 'move', card, from, to };
        break;
      }
      case M.POS_CHANGE: {
        const card = this.lookup(message);
        if (!card) break;
        const wasUp = card.faceUp;
        card.pos = message.position & 12 ? 'def' : 'atk';
        card.faceUp = !!(message.position & 5);
        // OCGCore clears card-target and Equip links when a card is turned face-down.
        if (!card.faceUp) {
          this.clearTargetRelations(card);
          this.clearEquipRelations(card);
        }
        if (!card.faceUp && this.pendingSummons.get(card.uid)?.kind === 'flip') this.cancelPendingSummon(card);
        const visibleCode = card.faceUp || card.ctrl === 0 ? message.code : 0;
        this.setDefinition(card, this.definition(visibleCode), visibleCode);
        event = { t: card.faceUp && !wasUp ? 'flip' : 'pos', card };
        break;
      }
      case M.SET: case M.SUMMONING: case M.SPSUMMONING: case M.FLIPSUMMONING: {
        const card = this.lookup(message);
        if (!card) break;
        if (message.type === M.SET) {
          this.log(t('{player} sets a card.', { player: this.name(card.ctrl) }), 'play');
          event = { t: 'set', card };
        } else {
          const kind = message.type === M.SUMMONING ? 'normal' : message.type === M.FLIPSUMMONING ? 'flip' : 'special';
          const how = kind === 'normal' ? 'normal' : kind === 'flip' ? 'flip'
            : card.def.mtype === 'fusion' ? 'fusion' : card.def.mtype === 'ritual' ? 'ritual' : 'special';
          this.observeCpuOpponentAction(card.ctrl, 'summon', card.def);
          this.pendingSummons.set(card.uid, { card, kind, how, materials: [...this.materials] });
          // Keep the pending side available to CPU chain policy while the summon can still be negated.
          this.lastSummon = card.ctrl;
          this.summonAttempts++;
          this.materials = [];
        }
        break;
      }
      case M.SUMMONED: await this.completeSummons('normal'); break;
      case M.SPSUMMONED: await this.completeSummons('special'); break;
      case M.FLIPSUMMONED: await this.completeSummons('flip'); break;
      case M.CARD_TARGET: case M.CANCEL_TARGET: {
        // These messages mutate a persistent, directed relation: source card -> target card.
        // Keep it separate from BECOME_TARGET, which is only the temporary active-chain overlay.
        const source = this.lookup(message.card);
        const target = this.lookup(message.target);
        if (source && target && source !== target) {
          const targets = new Set(source.targetedCards ?? []);
          if (message.type === M.CARD_TARGET) targets.add(target.uid);
          else targets.delete(target.uid);
          if (targets.size) source.targetedCards = [...targets];
          else delete source.targetedCards;
        }
        break;
      }
      case M.BECOME_TARGET: {
        // Snapshot the temporary targets for this chain link. Never persist them on Card.targetedCards.
        const cards: Card[] = [];
        const seen = new Set<number>();
        for (const location of message.cards) {
          const card = this.lookup(location);
          if (card && !seen.has(card.uid)) {
            seen.add(card.uid);
            cards.push(card);
          }
        }
        this.chainTargets = cards.map(card => card.uid);
        event = { t: 'chainTargets', cards };
        break;
      }
      case M.BE_CHAIN_TARGET:
        // Protocol marker only in ocgcore-wasm 0.1.6: it carries no card location or target list.
        // The actual target locations arrive through BECOME_TARGET / CARD_TARGET messages.
        break;
      case M.CHAINING: {
        // The previous chain link's temporary target glow ends as the next link is announced.
        if (this.chainTargets.length) {
          this.chainTargets = [];
          await this.emitUiEvent({ t: 'chainTargets', cards: [] });
        }
        const card = this.lookup(message);
        if (!card) break;
        const link = message.chain_size;
        this.observeCpuOpponentAction(card.ctrl, 'chain', card.def);
        this.chain.set(link, card);
        this.log(t('{player} activates {card}.', { player: this.name(this.side(message.controller)), card: cardName(this.definition(message.code)) }), 'play');
        event = { t: 'activate', card, link, player: this.side(message.controller) };
        break;
      }
      case M.CHAIN_SOLVING: this.solving = this.chain.get(message.chain_size); break;
      case M.CHAIN_DISABLED:
        // The effect was disabled after activation; this is not the same as negating its activation.
        this.disabledChainLinks.add(message.chain_size);
        break;
      case M.CHAIN_NEGATED:
        // OCGCore emits this as an early marker while a counter-effect is resolving.
        // The negated link itself still receives CHAIN_SOLVED later; emit one final UI result there.
        this.negatedChainLinks.add(message.chain_size);
        break;
      case M.CHAIN_SOLVED: {
        this.solving = undefined;
        const card = this.chain.get(message.chain_size);
        const negated = this.negatedChainLinks.delete(message.chain_size);
        const disabled = this.disabledChainLinks.delete(message.chain_size) && !negated;
        if (card) event = { t: 'resolve', card, link: message.chain_size, negated, disabled };
        break;
      }
      case M.WIN: {
        await this.clearSelectionPresentation();
        // A terminal win can preempt CHAIN_END. Clear only the transient target overlay;
        // preserve chain history/flags while the rest of this Core message batch is consumed.
        if (this.chainTargets.length) event = { t: 'chainTargets', cards: [] };
        this.chainTargets = [];
        break;
      }
      case M.CHAIN_END: {
        await this.clearSelectionPresentation();
        this.chain.clear();
        this.lastCpuChainCardCode = null;
        this.disabledChainLinks.clear();
        this.negatedChainLinks.clear();
        this.solving = undefined;
        this.cpuEffect = undefined;
        this.cpuFusionMaterialTarget = undefined;
        if (this.chainTargets.length) event = { t: 'chainTargets', cards: [] };
        this.chainTargets = [];
        break;
      }
      case M.BATTLE:
        for (const combatant of [message.card, message.target]) {
          if (combatant?.destroyed) {
            const card = this.lookup(combatant);
            if (card) this.destroyed.add(card.uid);
          }
        }
        break;
      case M.ATTACK_DISABLED: case M.DAMAGE_STEP_END:
        this.activeAttack = null;
        break;
      case M.ATTACK: {
        this.choosingAttack = false;
        this.attackTarget = undefined;
        const attacker = this.lookup(message.card);
        if (attacker) {
          const target = message.target ? this.lookup(message.target) ?? null : null;
          this.observeCpuOpponentAction(attacker.ctrl, 'attack', attacker.def);
          this.activeAttack = { attacker, target };
          this.log(target ? t('{card} attacks {target}.', { card: cardName(attacker.def), target: target.faceUp ? cardName(target.def) : t('a face-down monster') }) : t('{card} attacks directly.', { card: cardName(attacker.def) }), 'play');
          event = { t: 'attack', attacker, target };
        }
        break;
      }
      case M.EQUIP: {
        const card = this.lookup(message.card), target = this.lookup(message.target);
        if (card && target) { card.equipTo = target.uid; event = { t: 'equip', card, target }; }
        break;
      }
      case M.LPUPDATE: case M.DAMAGE: case M.RECOVER: case M.PAY_LPCOST: {
        const side = this.side(message.player);
        const previous = this.players[side].lp;
        const lp = message.type === M.LPUPDATE ? message.lp : Math.max(0, previous + message.amount * (message.type === M.RECOVER ? 1 : -1));
        this.players[side].lp = lp;
        if (lp !== previous) {
          this.log(t(lp > previous ? '{player} gains {n} LP.' : '{player} loses {n} LP.', { player: this.name(side), n: Math.abs(lp - previous) }), lp > previous ? 'heal' : 'hurt');
          event = { t: 'lp', player: side, delta: lp - previous, lp };
        }
        break;
      }
      case M.MISSED_EFFECT: {
        // MISSED_EFFECT can refer to a hidden opponent card. Reveal its name only when public.
        const side = this.side(message.controller);
        const card = this.lookup(message);
        if (side === 0 || card?.faceUp) {
          const def = card?.def.id ? card.def : this.definition(message.code);
          this.log(t('{card} missed its timing.', { card: cardName(def) }));
        }
        break;
      }
      case M.CONFIRM_CARDS: case M.CONFIRM_DECKTOP: case M.CONFIRM_EXTRATOP: {
        // Private reveals are shown only to the addressed player. The top of a Main Deck is public
        // for CONFIRM_DECKTOP; the top of an Extra Deck remains private for CONFIRM_EXTRATOP.
        const forYou = message.type === M.CONFIRM_DECKTOP || this.side(message.player) === 0;
        if (!forYou || !this.ask || !message.cards.length) break;
        const zone: Zone = message.type === M.CONFIRM_EXTRATOP ? 'extra' : 'hand';
        const cards = message.cards.map(loc => this.card(this.side(loc.controller), zone, this.definition(loc.code)));
        try {
          // whose cards: the title says, the line under it says they are revealed
          const owners = new Set(cards.map(card => card.owner));
          const text = owners.size > 1 ? t('Revealed cards') : t(owners.has(0) ? 'Your cards' : "Your opponent's cards");
          await this.ask({ t: 'select', text, cards, min: 0, max: 0, purpose: 'good', reveal: true }, this);
        } finally { cards.forEach(card => this.ids.delete(card.uid)); }
        break;
      }
      case M.SHUFFLE_DECK: {
        const side = this.side(message.player);
        this.clearDeckTopIdentities(side);
        event = { t: 'shuffle', player: side };
        break;
      }
      case M.SHUFFLE_HAND: {
        this.reorderPileByCodes(this.side(message.player), 'hand', message.cards);
        break;
      }
      case M.SHUFFLE_EXTRA: {
        this.reorderPileByCodes(this.side(message.player), 'extra', message.cards);
        break;
      }
      case M.SHUFFLE_SET_CARD:
        // The from/to payload scopes which controllers and field slots were shuffled. Never use it
        // to identify hidden physical cards; the authoritative snapshot supplies visible passcodes.
        if (message.location === L.MZONE || message.location === L.SZONE) {
          const incoming = createSetShuffleScope(message.location, message.cards, L.MZONE, L.SZONE);
          const pending = this.pendingSetShuffles.get(message.location);
          this.pendingSetShuffles.set(message.location, pending ? mergeSetShuffleScopes(pending, incoming) : incoming);
        }
        break;
      case M.SWAP:
        this.applySwap(message.card1, message.card2);
        break;
      case M.SWAP_GRAVE_DECK: {
        const side = this.side(message.player);
        // Deck has no per-card query rows; Grave is fully rebuilt from the next authoritative snapshot.
        this.resetPile(side, 'deck');
        this.resetPile(side, 'gy');
        // The 0.1.6 payload marks cards returned to Extra. Rebuild that pile too when any marker is set.
        if (Array.isArray(message.returned_to_extra) && message.returned_to_extra.some(value => value !== 0)) {
          this.resetPile(side, 'extra');
        }
        break;
      }
      case M.REVERSE_DECK:
        // Core reverses both physical Deck lists. Keep the opaque placeholders aligned with those new sequences,
        // retaining only cards whose own face-up position makes their identity public independently of reversal.
        for (const player of this.players) player.deck.reverse();
        this.clearDeckTopIdentities(0, true);
        this.clearDeckTopIdentities(1, true);
        break;
      case M.DECK_TOP: {
        // count is an offset from the current top, not a Deck size. The announced physical placeholder
        // becomes the visible top after the preceding Core MOVE/DRAW messages have been projected.
        const side = this.side(message.player);
        const deck = this.players[side].deck;
        const index = deck.length - 1 - message.count;
        const card = deck[index];
        if (!card || !message.code) break;
        card.data.deckTopPublic = true;
        card.data.deckTopVisibility = message.position & 5 ? 'faceup' : 'reversed';
        card.data.deckTopPosition = message.position;
        this.setDefinition(card, this.definition(message.code), message.code);
        break;
      }
      case M.RELOAD_FIELD:
        // This is a marker with no payload in ocgcore-wasm@0.1.6; run() calls sync() after the whole message batch.
        break;
      case M.HAND_RES:
        if (message.results.length === 2 && message.results.every(value => value >= 1 && value <= 3)) {
          event = { t: 'rpsResult', players: [this.side(0), this.side(1)], choices: [message.results[0], message.results[1]] };
        }
        break;
      case M.PLAYER_HINT:
        if (message.player_hint === 6 || message.player_hint === 7) {
          event = { t: 'playerHint', player: this.side(message.player), descriptionId: message.description,
            text: this.session?.describe(message.description), active: message.player_hint === 6 };
        }
        break;
      case M.TOSS_COIN: event = { t: 'coinToss', results: message.results }; break;
      case M.TOSS_DICE:
        for (const result of message.results) {
          if (this.stopped) break;
          await this.emitUiEvent({ t: 'diceRoll', result, rerolled: false });
        }
        break;
    }
    if (event && !this.stopped) await this.emitUiEvent(event);
  }

  private sync() {
    const session = this.session!;
    const states = session.field().players;
    // OCGCore relationships refer to controller/location/sequence, not our Card UIDs. Resolve them only
    // after every location on both sides has been projected, otherwise cross-side targets may look missing.
    const relationships: { card: Card; equip: Location | null; targets: Location[] }[] = [];
    for (const coreSide of [0, 1] as const) {
      const side = this.side(coreSide), state = states[coreSide];
      const deck = this.players[side].deck;
      while (deck.length > state.deck_size) this.ids.delete(deck.pop()!.uid);
      while (deck.length < state.deck_size) deck.push(this.card(side, 'deck'));
      for (const location of [L.HAND, L.MZONE, L.SZONE, L.GRAVE, L.REMOVED, L.EXTRA] as const) {
        const fresh = session.cards(coreSide, location);
        const shuffleScope = this.pendingSetShuffles.get(location);
        if (shuffleScope && (location === L.MZONE || location === L.SZONE)) {
          const affected = shuffleScope.all ? undefined : new Set(shuffleScope.sequences[coreSide]);
          if (!affected || affected.size > 0) this.reorderFieldBySnapshot(side, location, fresh, affected);
        }
        const openSlots = location === L.MZONE || location === L.SZONE;
        const count = openSlots ? (location === L.MZONE ? 5 : 6) : fresh.length;
        for (let sequence = 0; sequence < count; sequence++) {
          const loc = { controller: coreSide, location, sequence };
          const zone = zoneOf(loc)!;
          const row = fresh[sequence];
          const current = this.lookup(loc);
          // A query row with code 0 can represent an occupied but hidden facedown card.
          // Only an absent row means an empty monster/spell slot; do not erase identity
          // merely because the core hides the passcode from this projection.
          if (!row && openSlots) {
            if (current) { this.remove(loc); this.ids.delete(current.uid); }
            continue;
          }
          if (!row) continue;
          const card = current ?? this.card(side, zone);
          const position = row.position ?? OcgPosition.FACEDOWN_DEFENSE;
          const visible = zone === 'gy' || !!(position & 5) || row.isPublic || this.knows(side) && zone !== 'banished';
          const visibleCode = visible ? row.code ?? 0 : 0;
          this.setDefinition(card, this.definition(visibleCode), visibleCode);
          Object.assign(card, { zone, ctrl: side, slot: sequence, faceUp: !!(position & 5) || row.isPublic === true,
            pos: position & 12 ? 'def' : 'atk' });
          if (row.owner === 0 || row.owner === 1) card.owner = this.side(row.owner);
          // The WASM decoder exposes signed query values as unsigned integers.
          card.data.atk = row.attack === undefined ? undefined : row.attack | 0;
          card.data.def = row.defense === undefined ? undefined : row.defense | 0;
          // Counter messages update the live model incrementally. Reconcile from the core's requested
          // COUNTERS snapshot as well, so a field sync cannot preserve a stale counter map.
          const counters = Object.fromEntries(Object.entries(row.counters ?? {})
            .filter(([, count]) => Number.isSafeInteger(count) && count > 0));
          if (Object.keys(counters).length) card.data.ctr = counters;
          else delete card.data.ctr;
          if (!current) this.put(card, { ...loc, position }, visible ? row.code ?? 0 : 0);
          card.faceUp ||= row.isPublic === true;
          relationships.push({
            card,
            equip: row.equipCard ? { controller: row.equipCard.controller, location: row.equipCard.location, sequence: row.equipCard.sequence } : null,
            targets: (row.targetCards ?? []).map(target => ({
              controller: target.controller, location: target.location, sequence: target.sequence,
            })),
          });
        }
        if (!openSlots) {
          const pile = this.pile(side, zoneOf({ location, controller: coreSide, sequence: 0 }) as Exclude<Zone, 'fzone'>);
          while (pile.length > count) { const stale = pile.pop(); if (stale) this.ids.delete(stale.uid); }
        }
      }
    }
    this.pendingSetShuffles.clear();
    for (const relationship of relationships) {
      const { card, equip, targets } = relationship;
      const equipTarget = equip ? this.lookup(equip) : undefined;
      if (equipTarget && equipTarget !== card) card.equipTo = equipTarget.uid;
      else delete card.equipTo;
      const targetIds = [...new Set(targets.map(target => this.lookup(target)?.uid)
        .filter((uid): uid is number => uid !== undefined && uid !== card.uid))];
      if (targetIds.length) card.targetedCards = targetIds;
      else delete card.targetedCards;
    }
  }

  private rankIdleChoices(message: Extract<OcgMessage, { type: M.SELECT_IDLECMD }>, side: Side, choices: Choice[], difficulty: Difficulty) {
    const player = this.players[side];
    const opponent = this.players[opp(side)];
    const monsters = player.m.filter((card): card is Card => card !== null);
    const defenders = opponent.m.filter((card): card is Card => card !== null);
    const threat = Math.max(0, ...defenders.filter(card => card.faceUp && card.pos === 'atk').map(card => this.atk(card)));
    const ownAttack = monsters.reduce((sum, card) => sum + Math.max(0, this.atk(card)), 0);
    const opposingAttack = defenders.filter(card => card.faceUp).reduce((sum, card) => sum + Math.max(0, this.atk(card)), 0);
    const position = {
      ownMonsters: monsters.length,
      opposingMonsters: defenders.length,
      ownAttack,
      opposingAttack,
      ownHand: player.hand.length,
      opposingHand: opponent.hand.length,
      ownBackrow: player.s.filter((card): card is Card => !!card).length + (player.f ? 1 : 0),
      opposingBackrow: opponent.s.filter((card): card is Card => !!card).length + (opponent.f ? 1 : 0),
      ownLifePoints: player.lp,
      opposingLifePoints: opponent.lp,
      ownGraveyard: player.gy.length,
      opposingGraveyard: opponent.gy.length,
    };
    const positionValue = evaluateCpuPosition(position);
    const deck = this.cpuDeckProfiles[side];
    const optionalChoiceContext: CpuOptionalChoiceContext = {
      ownHand: player.hand.length,
      ownDeck: player.deck.length,
      ownMonsters: monsters.length,
      ownFreeMonsterZones: player.m.filter(card => card === null).length,
      ownGraveyard: player.gy.length,
      ownLifePoints: player.lp,
      opponentLifePoints: opponent.lp,
      opponentMonsters: defenders.length,
      opponentBackrow: opponent.s.filter(Boolean).length + (opponent.f ? 1 : 0),
    };
    const opponentForecast = forecastCpuOpponent(this.cpuOpponentModels[side]);
    const opponentConfidence = opponentForecast.confidence;
    const canPressure = monsters.some(card => card.pos === 'atk' && (defenders.length
      ? defenders.some(target => this.battleScore(this.atk(card), target, card) > 0) : this.atk(card) > 0));
    const layeredScore = (
      card: CardDef,
      immediate: number,
      factors: { position?: number; resources?: number; threat?: number; risk?: number; future?: number; opponent?: number } = {},
    ) => scoreCpuAction({
      immediate,
      ...factors,
      synergy: scoreCpuDeckSynergy(card, deck, position),
      future: (factors.future ?? 0) + (positionValue < 0 ? Math.min(6, -positionValue * 0.12) : 0),
    }, difficulty);
    for (const choice of choices) {
      const response = choice.response;
      if (response.type !== R.SELECT_IDLECMD) continue;
      const index = response.index ?? -1;
      switch (response.action) {
        case I.SELECT_ACTIVATE: {
          const loc = message.activates[index];
          const card = this.definition(loc.code);
          choice.score = card.kind === 'spell' && card.stype !== 'quick' ? 24 : card.kind === 'monster' ? 14 : -2;
          // Shared parser keeps fixed and half-LP costs consistent with chain decisions.
          // Ongoing upkeep ("pay 100 LP or destroy this card") is handled in SELECT_YESNO, not as an
          // activation cost. Treating it as an up-front payment incorrectly suppresses Messenger of Peace.
          const immediateLpCost = upkeepCost(card) > 0 ? 0 : cpuLifePointCost(card.text, player.lp);
          if (shouldPreserveLifePointsForCost(player.lp, immediateLpCost, UPKEEP_FLOOR)) choice.score = -1000;
          const source = this.lookup(loc);
          const newCopy = !source || !source.faceUp || !this.onField(source);
          if (card.name === 'Time Wizard') {
            const fieldIsKnown = monsters.every(monster => monster.faceUp) && defenders.every(monster => monster.faceUp);
            if (!fieldIsKnown || shouldPreserveTimeWizard(ownAttack, opposingAttack)) choice.score = -1000;
          }
          // Doom Lord temporarily prevents all of our other monsters from attacking this turn.
          if (card.name === 'Destiny Hero - Doom Lord' && canPressure) choice.score = -1000;
          const lasting = card.kind === 'spell' && (card.stype === 'continuous' || card.stype === 'field');
          if (lasting && newCopy && [...player.s, player.f].some(other => other?.faceUp && other !== source && other.def.name === card.name)) choice.score = -1000;
          if (card.kind === 'spell' && card.stype === 'equip' && newCopy) {
            const targets = hurtsTarget(card) ? defenders : monsters;
            if (!targets.some(monster => monster.faceUp)) choice.score = -20;
          }
          const draws = /draw [a-z0-9]+ cards?|add .{1,90} to your hand/i.test(card.text);
          const removes = /destroy|banish|negate|return .* hand|take control/i.test(card.text);
          const reactiveQuickPlayRemoval = card.kind === 'spell' && card.stype === 'quick'
            && /destroy|banish|return .* hand|negate/i.test(card.text)
            && /spell|trap/i.test(card.text);
          const hasUnusedAttacker = this.phase === 'M1' && monsters.some(monster =>
            monster.faceUp && monster.pos === 'atk' && this.atk(monster) > 0
            && monster.attacks === 0 && monster.noAttackTurn !== this.turn);
          // Do not spend a Quick-Play removal from hand blindly on an unknown facedown backrow while attacks remain.
          // Keep it for a revealed threat or a real chain response such as Taunt; hidden card identities are never read.
          const hasKnownBackrowThreat = opponent.s.some(other => other?.faceUp)
            || !!opponent.f?.faceUp;
          const preserveReactiveQuickPlay = reactiveQuickPlayRemoval && hasUnusedAttacker && !hasKnownBackrowThreat;
          if (preserveReactiveQuickPlay) choice.score = -1000;
          // Preserve hard safety/strategic reservations. Later scoring layers may rank viable choices, never undo a lock.
          if (choice.score > -900) {
            // Use recognized official effect text and public board facts to distinguish live activations
            // from empty/low-value effects. Unknown wording contributes nothing; hard safety locks above win.
            const effectScore = scoreCpuOptionalEffectText(card.text, optionalChoiceContext, difficulty);
            const effectBonus = effectScore === undefined ? 0 : Math.max(-16, Math.min(16, effectScore));
            choice.score = layeredScore(card, choice.score + effectBonus, {
              position: removes ? threat / 160 : 0,
              resources: draws ? (player.hand.length <= 2 ? 10 : player.hand.length >= 5 ? -4 : 3) : 0,
              threat: removes ? threat / 180 + defenders.length * 2 : 0,
              // Immediate LP affordability is enforced above. Only unavoidable symmetrical damage remains a risk cost.
              risk: /damage to both players/i.test(card.text) ? 400 : 0,
              future: draws && deck.draw >= 3 ? 4 : 0,
            });
          }
          break;
        }
        case I.SELECT_SPELL_SET: {
          const card = this.definition(message.spell_sets[index].code);
          // A Quick-Play removal Spell in hand can respond during our current turn. Setting it now
          // disables it until a later turn; preserve it through our own Battle Phase when we can attack.
          const reactiveQuickPlay = card.kind === 'spell' && card.stype === 'quick'
            && /destroy|banish|return .* hand|negate/i.test(card.text)
            && /spell|trap/i.test(card.text);
          // to_bp may be false in intermediate Main Phase prompts even though the player can still
          // proceed to Battle Phase. Use the live attackers and phase instead of relying on that hint alone.
          const canStillEnterBattle = this.phase === 'M1' && monsters.some(monster =>
            monster.faceUp && monster.pos === 'atk' && this.atk(monster) > 0
            && monster.attacks === 0 && monster.noAttackTurn !== this.turn);
          const holdForOwnBattleWindow = reactiveQuickPlay && canStillEnterBattle;
          choice.score = holdForOwnBattleWindow ? -1000 : layeredScore(
            card, card.kind === 'trap' || card.stype === 'quick' ? 2 : -10, {
              position: player.s.filter(Boolean).length < 2 ? 2 : -2,
              resources: player.hand.length <= 2 ? 2 : 0,
              opponent: opponentConfidence * (opponentForecast.aggression * 4 + opponentForecast.interaction * 3),
            });
          break;
        }
        case I.SELECT_SUMMON:
        case I.SELECT_SPECIAL_SUMMON: {
          const special = response.action === I.SELECT_SPECIAL_SUMMON;
          const card = this.definition((special ? message.special_summons : message.summons)[index].code);
          const atk = Math.max(0, card.atk ?? 0);
          const tributes = special ? 0 : normalTributes(message.summons[index].code, card.lv);
          const existingATK = Math.max(0, ...monsters.map(monster => this.atk(monster)));
          choice.score = cpuTributeScore(8 + atk / 300 + (special ? 3 : 0) - tributes * 3, tributes, difficulty);
          if (special && card.name === 'Lava Golem') {
            const removedThreat = defenders
              .map(monster => Math.max(0, this.atk(monster)))
              .sort((a, b) => b - a)
              .slice(0, 2)
              .reduce((sum, value) => sum + value, 0);
            choice.score = defenders.length >= 2 && removedThreat >= 6000 ? 30 : -1000;
          }
          if (EXODIA_PIECES.has(card.name) && !this.playsNecross(side)) { choice.score = -20; break; }
          if (tributes && existingATK >= atk && monsters.length <= tributes + 1) choice.score = -4;
          if (!special && atk < threat && (card.def ?? 0) >= atk) choice.score -= 6;
          const summonTriggerValue = scoreCpuSummonTrigger(card, special ? 'special' : 'normal', {
            ownHand: player.hand.length,
            freeMonsterZones: player.m.filter(monster => !monster).length,
            opposingMonsters: defenders.length,
            ownLifePoints: player.lp,
          });
          choice.score = layeredScore(card, choice.score, {
            position: atk / 220 + Math.max(-8, Math.min(8, defenders.length - monsters.length)) * 1.5,
            resources: -tributes * (player.m.filter(Boolean).length <= tributes + 1 ? 5 : 2),
            threat: threat > atk ? Math.min(8, (threat - atk) / 300) : 2,
            risk: tributes * 2 + opponentForecast.removal * opponentConfidence * (monsters.length >= 2 ? 5 : 2),
            opponent: -opponentForecast.interaction * opponentConfidence * (monsters.length >= 2 ? 2 : 0),
            future: (deck.fusion > 0 && card.mtype === 'fusion' ? 5 : 0) + summonTriggerValue,
          });
          break;
        }
        case I.SELECT_MONSTER_SET: {
          const card = this.definition(message.monster_sets[index].code);
          const defense = Math.max(0, card.def ?? 0);
          const lowLevel = (card.lv ?? 0) < 5;
          choice.score = lowLevel && monsters.length === 0 ? 5 + defense / 400 : -3;
          if (EXODIA_PIECES.has(card.name) && !this.playsNecross(side)) { choice.score = -20; break; }
          choice.score = layeredScore(card, choice.score, {
            position: defenders.length > monsters.length ? 3 : 0,
            resources: -1,
            risk: 0,
            opponent: opponentConfidence * opponentForecast.aggression * 3,
          });
          break;
        }
        case I.SELECT_POS_CHANGE: {
          const card = this.lookup(message.pos_changes[index]);
          if (!card) break;
          const attack = this.atk(card);
          const defense = this.defv(card);
          const canWinVisibleBattle = message.to_bp && attack > 0
            && (!defenders.length || defenders.some(target => this.battleScore(attack, target, card) > 0));
          const currentPosition = card.pos === 'atk' ? 'attack' : 'defense';
          if (!cpuShouldChangePosition(
            card.faceUp, currentPosition, attack, defense, threat, canWinVisibleBattle,
          )) {
            // A large Expert position weight must never turn an unsupported flip into a positive action.
            choice.score = -1000;
            break;
          }
          const switchingToAttack = card.pos === 'def';
          choice.score = layeredScore(card.def, switchingToAttack ? 5 : 4, {
            // Bound this preference; the tactical legality/benefit test above is the deciding factor.
            position: switchingToAttack ? Math.min(3, attack / 600) : 0,
          });
          break;
        }
        case I.TO_BP:
          choice.score = scoreCpuAction({
            immediate: choice.score + (canPressure ? 2 : monsters.some(card => card.pos === 'atk') ? 1 : -1),
            position: canPressure ? 3 : 0,
            threat: canPressure ? Math.min(6, threat / 400) : 0,
            future: positionValue > 0 ? Math.min(3, positionValue * 0.05) : 0,
          }, difficulty);
          break;
      }
    }
  }

  /**
   * Exodia pieces stay in the hand (they win from there) unless the deck plays Exodia Necross, which wants them in the
   * Graveyard: only then may the CPU summon or set them.
   */
  /**
   * Estimate the resource cost of consuming a Core-offered card. Unknown cards receive only a
   * zone-based estimate; this method never looks up or infers the identity of a hidden card.
   * Positive means a cost to this CPU; negative means an opponent resource is being consumed.
   */
  private cpuSelectionOpportunityCost(loc: OcgCardLoc, side: Side): number {
    const controller = this.side(loc.controller);
    const ours = controller === side;
    const projection = this.lookup(loc);
    const location = loc.location === L.DECK ? 'deck'
      : loc.location === L.HAND ? 'hand'
        : loc.location === L.MZONE || loc.location === L.SZONE ? 'field'
          : loc.location === L.GRAVE ? 'grave'
            : loc.location === L.REMOVED ? 'banished'
              : loc.location === L.EXTRA ? 'extra' : 'other';
    const known = cpuCanInspectSelectionCardIdentity({
      sameController: ours,
      location,
      faceUp: projection?.faceUp === true,
      opponentHandRevealed: !ours && loc.location === L.HAND && this.handRevealed(controller),
      publicDeckTop: projection?.data.deckTopPublic === true && projection?.data.deckTopVisibility === 'faceup',
    });
    const card = known ? this.definition(loc.code) : hidden;
    const hasKnownIdentity = known && !!card.id && card.name !== 'Face-down card';
    let value = !hasKnownIdentity
      ? loc.location === L.MZONE ? 220 : loc.location === L.SZONE ? 170 : 90
      : card.kind === 'monster'
        ? 100 + Math.max(0, card.atk ?? 0) * 0.14 + Math.max(0, card.def ?? 0) * 0.05 + Math.max(0, card.lv ?? 0) * 8
        : 115;
    if (hasKnownIdentity) {
      if (card.kind !== 'monster' && /counter|negate|draw|search|special summon|destroy|banish|return .* hand/i.test(card.text)) value += 95;
      value += Math.min(180, (card.effects?.length ?? 0) * 45);
      if (ours) {
        const player = this.players[side];
        const opponent = this.players[opp(side)];
        value += scoreCpuDeckSynergy(card, this.cpuDeckProfiles[side], {
          ownHand: player.hand.length,
          opposingMonsters: opponent.m.filter(Boolean).length,
          ownGraveyard: player.gy.length,
          opposingLifePoints: opponent.lp,
          ownLifePoints: player.lp,
        }) * 6;
      }
      if (card.token) value = 8;
      if (ours && loc.location === L.HAND
        && /Exodia the Forbidden One|Left Arm of the Forbidden One|Right Arm of the Forbidden One|Left Leg of the Forbidden One|Right Leg of the Forbidden One/i.test(card.name)) {
        return 10000;
      }
    }
    switch (loc.location) {
      case L.HAND: value *= 1.3; break;
      case L.MZONE: value *= 1.25; break;
      case L.SZONE: value *= 1.1; break;
      case L.GRAVE: value *= this.cpuDeckProfiles[side].graveyard >= 3 && ours ? 0.7 : 0.45; break;
      case L.REMOVED: value *= 0.3; break;
      case L.EXTRA: value *= 0.9; break;
      case L.DECK: value *= 0.2; break;
      default: value *= 0.6; break;
    }
    return ours ? value : -value;
  }

  /**
   * Rank only optional choices whose visible description has a recognized strategic meaning.
   * Unknown prompts keep their established Core order/default; no hidden card identity is inspected.
   */
  private configureCpuOptionalChoices(
    message: OcgMessage,
    prompt: ReturnType<typeof decision>,
    side: Side,
    difficulty: Difficulty,
  ) {
    const player = this.players[side];
    const opponent = this.players[opp(side)];
    const context: CpuOptionalChoiceContext = {
      ownHand: player.hand.length,
      ownDeck: player.deck.length,
      ownMonsters: player.m.filter(Boolean).length,
      ownFreeMonsterZones: player.m.filter(card => card === null).length,
      ownGraveyard: player.gy.length,
      ownLifePoints: player.lp,
      opponentLifePoints: opponent.lp,
      opponentMonsters: opponent.m.filter(Boolean).length,
      opponentBackrow: opponent.s.filter(Boolean).length + (opponent.f ? 1 : 0),
    };

    if (message.type === M.SELECT_OPTION) {
      // Mandatory trigger effects can enter the chain without a CPU SELECT_CHAIN response; CHAIN_SOLVING
      // is therefore the most reliable source for the effect whose SELECT_OPTION prompt is being resolved.
      const activeEffect = this.solving?.def ?? this.cpuEffect;
      const outcomes = activeEffect
        ? scoreCpuCoinCall(activeEffect.text, context, difficulty)
        : undefined;
      const heads = prompt.choices.find(choice => /\bheads\b/i.test(choice.label));
      const tails = prompt.choices.find(choice => /\btails\b/i.test(choice.label));
      if (heads && tails) {
        if (outcomes && outcomes.heads !== outcomes.tails) {
          // Light Barrier exposes Heads/Tails as system-string options, while ordinary random coin calls
          // may expose numeric 60/61 values. Both paths reach this same card-text-aware chooser.
          prompt.randomChoice = false;
          heads.score = outcomes.heads;
          tails.score = outcomes.tails;
        } else {
          // If card text cannot be scored, do not let Expert's zero-noise tie-break always choose Heads.
          prompt.randomChoice = true;
        }
        return;
      }
      if (prompt.randomChoice) return;
      const scores = prompt.choices.map(choice =>
        scoreCpuOptionalEffectText(choice.label, context, difficulty));
      // Partial interpretation is unsafe: if even one offered option is unknown, preserve Core's order.
      if (!scores.length || scores.some(score => score === undefined)) return;
      prompt.choices.forEach((choice, index) => { choice.score = scores[index]!; });
      return;
    }
    if (message.type !== M.SELECT_EFFECTYN && message.type !== M.SELECT_YESNO) return;
    const score = scoreCpuOptionalEffectText(prompt.title, context, difficulty);
    if (score === undefined) return;
    for (const choice of prompt.choices) {
      const response = choice.response;
      if (response.type !== R.SELECT_EFFECTYN && response.type !== R.SELECT_YESNO) continue;
      choice.score = response.yes ? score : 0;
    }
  }

  /** Attach strategic ranking only when Core supplied enough prompt facts to score safely. */
  private configureCpuSelection(
    message: OcgMessage,
    prompt: ReturnType<typeof decision>,
    side: Side,
  ) {
    const selection = prompt.selection;
    if (!selection || selection.ordered) return;
    if (message.type === M.SELECT_SUM) {
      selection.minSize = message.min;
      selection.maxSize = message.max === 0 ? message.selects.length : message.max;
      const opportunityCosts = message.selects.map(loc => this.cpuSelectionOpportunityCost(loc, side));
      selection.candidateScore = index => -opportunityCosts[index]!;
      selection.score = indices => {
        const cost = indices.reduce((sum, index) => sum + opportunityCosts[index]!, 0);
        const materialCountCost = indices.length * 18;
        const cards = [...message.selects_must, ...indices.map(index => message.selects[index]!)];
        const alternatives = cards.map(card => selectSumAlternatives(card.amount));
        let totals = [0];
        for (const options of alternatives) {
          if (!options.length) continue;
          const next = new Set<number>();
          for (const total of totals) for (const amount of options) next.add(total + amount);
          totals = [...next].sort((a, b) => Math.abs(a - message.amount) - Math.abs(b - message.amount)).slice(0, 2048);
        }
        const excessContributions = totals.filter(total => total >= message.amount)
          .map(total => total - message.amount);
        const contributionWaste = message.select_max && excessContributions.length
          ? Math.min(...excessContributions)
          : 0;
        return -cost - materialCountCost - Math.max(0, contributionWaste) * 3;
      };
      return;
    }
    if (message.type === M.SELECT_TRIBUTE) {
      selection.minSize = 0;
      selection.maxSize = message.max === 0 ? message.selects.length : Math.min(message.max, message.selects.length);
      const opportunityCosts = message.selects.map(loc => this.cpuSelectionOpportunityCost(loc, side));
      selection.candidateScore = index => -opportunityCosts[index]!;
      selection.score = indices => {
        let cost = 0, contribution = 0;
        for (const index of indices) {
          const candidate = message.selects[index]!;
          cost += opportunityCosts[index]!;
          contribution += Math.max(0, candidate.release_param);
        }
        const excessContribution = Math.max(0, contribution - message.min);
        return -cost - indices.length * 12 - excessContribution * 18;
      };
      return;
    }
    if (message.type === M.SELECT_CARD && this.cpuEffect) {
      const effectText = this.cpuEffect.text;
      const removesOpponent = /destroy|banish|send .{0,50}graveyard|return .{0,50}hand|take control|negate/i.test(effectText);
      const benefitsOwn = /increase .{0,50}(?:ATK|DEF)|equip|protect|cannot be destroyed|gain .{0,30}(?:ATK|DEF)/i.test(effectText);
      if (!removesOpponent && !benefitsOwn) return;
      selection.minSize = message.min;
      selection.maxSize = message.max === 0 ? message.selects.length : Math.min(message.max, message.selects.length);
      const opportunityCosts = message.selects.map(loc => this.cpuSelectionOpportunityCost(loc, side));
      selection.candidateScore = index => removesOpponent ? -opportunityCosts[index]! : opportunityCosts[index]!;
      selection.score = indices => indices.reduce((sum, index) => sum + selection.candidateScore!(index), 0)
        - indices.length * 8;
    }
  }

  private playsNecross(side: Side) {
    return [...this.decks[side].main, ...this.decks[side].extra].some(id => getCard(id).name === 'Exodia Necross');
  }

  /**
   * Whether the CPU activates a card in an optional chain window. It answers the opponent: their attack declaration,
   * their summon, or a card they just activated (Counter Traps and negation). Lasting traps (Call of the Haunted,
   * Dust Tornado…) are sprung in the opponent's End Phase. It never chains to its own cards and holds everything
   * during its own turn.
   */
  private cpuChains(side: Side, card: CardDef, difficulty: Difficulty = this.cpuDifficulty[side]): boolean {
    const profile = cpuDifficultyProfile(difficulty);
    const chainScore = this.cpuChainScore(card, side, difficulty);
    const foe = opp(side);
    const links = [...this.chain.values()];
    const last = links[links.length - 1];
    const text = card.text;
    const positiveTrigger = card.kind === 'monster'
      && (/special summon/i.test(text) && /token|from your hand|from your graveyard|from your deck/i.test(text)
        || /draw (?:a|one|[0-9]+) cards?/i.test(text)
        || /add .{1,80} to your hand/i.test(text));
    if (last && last.ctrl === side && !positiveTrigger) return false;
    // A second copy of a Continuous card already face-up (or already chained) adds nothing.
    if ((card.stype === 'continuous' || card.stype === 'field')
      && (links.some(link => link.ctrl === side && link.def.id === card.id)
        || this.players[side].s.some(c => c?.faceUp && c.def.id === card.id))) return false;
    const strongest = Math.max(0, ...this.players[foe].m.filter((m): m is Card => !!m?.faceUp).map(m => this.atk(m)));
    if (last) {
      const negating = card.stype === 'counter' || /negate/i.test(card.text);
      const effectLooksMaterial = /destroy|banish|negate|special summon|draw|take control|change control|send .*graveyard|return .*hand|inflict .*damage/i.test(last.def.text);
      if (negating && profile.counterTrapReserveThreshold && strongest < profile.counterTrapReserveThreshold && !effectLooksMaterial) return false;
      // Positive Trigger Effects may be chained after the same controller's mandatory
      // simultaneous effects, as in the current optional Dandylion trigger.
      if (positiveTrigger) return true;
      const tacticalResponse = shouldCpuChainOnOpponentEffect(card, side, last.ctrl, strongest);
      // MST-like Quick-Play effects may remove the actual Spell/Trap source being chained (e.g. Taunt).
      // Their value is not dependent on the opponent controlling a monster with 1800+ ATK.
      const removesActiveSpellTrap = last.ctrl !== side && card.stype === 'quick'
        && /destroy|banish|return .* hand/i.test(card.text)
        && /spell|trap/i.test(card.text) && (last.def.kind === 'spell' || last.def.kind === 'trap');
      return (tacticalResponse || removesActiveSpellTrap) && (cpuShouldConsiderChain(chainScore, difficulty)
        || negating || isThreatNeutralizer(card) || removesActiveSpellTrap
        || /destroy|banish|return .* hand|take control/i.test(card.text));
    }
    if (this.tp !== foe) return false;
    // "damage to both players" (Ring of Destruction): only when the CPU can afford it
    if (/damage to both players/i.test(card.text)) {
      if (!strongest || strongest >= this.players[side].lp) return false;
    }
    if (this.activeAttack && this.activeAttack.attacker.ctrl === foe) {
      // A card explicitly written for the Damage Step / attack window is a tactical answer, not a weak random chain.
      // Keep it available at every difficulty; its score still ranks it against other legal responses.
      const attackResponse = isCpuMonsterResponse(card, 'attack');
      return attackResponse || card.kind === 'trap' || card.stype === 'quick';
    }
    if (this.lastSummon === foe) {
      const summonResponse = isCpuMonsterResponse(card, 'summon');
      return summonResponse || card.kind === 'trap' || card.stype === 'quick';
    }
    return this.phase === 'EP'
      && (card.kind === 'trap' && card.stype !== 'counter' || isCpuMonsterResponse(card, 'end'))
      && cpuShouldConsiderChain(chainScore, difficulty);
  }

  /**
   * CPU card choices for effects whose aim is clear: removal and curses take the opponent's best cards, boosts go on
   * the CPU's own best monster. Returns the chosen indices (best first), or undefined to fall back to the default.
   */
  /** Choose the best Fusion Monster offered by OCGCore instead of accepting the first Extra Deck entry. */
  private cpuFusionTarget(message: Extract<OcgMessage, { type: M.SELECT_CARD }>, side: Side,
    valid: (indices: number[]) => boolean, difficulty: Difficulty): number[] | undefined {
    const effect = this.cpuEffect;
    if (!effect || effect.kind !== 'spell' || !/fusion summon/i.test(effect.text)) return;
    const powerBond = /^Power Bond$/i.test(effect.name);
    if (message.min !== 1 || message.max !== 1 || message.selects.length < 1
      || !message.selects.every(loc => loc.location === L.EXTRA && this.side(loc.controller) === side)) return;
    const monsters = [...this.players[side].hand, ...this.players[side].m.filter((card): card is Card => card !== null)]
      .filter(card => card.def.kind === 'monster');
    const materialCount = monsters.filter(card => !powerBond || card.def.race === 'Machine').length;
    const ranked = message.selects.map((loc, index) => ({
      index,
      score: cpuScore(cpuFusionTargetScore(this.definition(loc.code), powerBond, materialCount), difficulty, this.cpuRandom),
    })).sort((a, b) => b.score - a.score);
    for (const candidate of ranked) {
      if (!valid([candidate.index])) continue;
      return [candidate.index];
    }
    return undefined;
  }

  /** Continue an Overdragon material prompt while preserving its named mandatory Cyber Dragon material. */
  private cpuOverdragonMaterialResponse(message: OcgMessage, side: Side): OcgResponse | undefined {
    if (message.type !== M.SELECT_UNSELECT_CARD || this.cpuEffect?.name !== 'Power Bond') return;
    const implicitTarget = this.cpuFusionMaterialTarget === undefined
      ? this.players[side].extra.filter(card => card.def.mtype === 'fusion' && card.def.race === 'Machine').length === 1
        ? this.players[side].extra.find(card => card.def.name === 'Chimeratech Overdragon')?.def
        : undefined
      : this.cpuFusionMaterialTarget;
    if (implicitTarget?.name !== 'Chimeratech Overdragon') return;

    // Overdragon's procedure requires 1 "Cyber Dragon" plus 1+ Machine monsters. The generic
    // SELECT_UNSELECT_CARD fallback previously consumed the first available cards and could leave
    // Cyber Dragon until last, forcing an unnecessary fifth material before Core allowed Confirm.
    const selectedCyberDragon = message.unselect_cards.some(loc =>
      this.side(loc.controller) === side && this.definition(loc.code).name === 'Cyber Dragon');
    if (!selectedCyberDragon) {
      const requiredIndex = message.select_cards.findIndex(loc =>
        this.side(loc.controller) === side && this.definition(loc.code).name === 'Cyber Dragon');
      if (requiredIndex >= 0) return { type: R.SELECT_UNSELECT_CARD, index: requiredIndex };
    }

    if (!message.can_finish) return;
    const opposingMonsters = this.players[opp(side)].m.filter((card): card is Card => card !== null).length;
    const addMaterial = shouldAddOverdragonMaterial(
      message.unselect_cards.length, message.select_cards.length, opposingMonsters,
      this.players[side].lp, true,
    );
    // Only take an optional extra material when it unlocks another attack and preserves the LP floor.
    // Otherwise explicitly confirm rather than allowing generic choice noise to consume another resource.
    return { type: R.SELECT_UNSELECT_CARD, index: addMaterial ? 0 : null };
  }

  private cpuTargets(message: Extract<OcgMessage, { type: M.SELECT_CARD }>, side: Side, hint: bigint | undefined,
    valid: (indices: number[]) => boolean, difficulty: Difficulty) {
    const effect = this.cpuEffect;
    const removal = hint !== undefined && REMOVAL_HINTS.has(hint);
    // HINTMSG_FACEUP (514) is also used by target effects such as Rush Recklessly; do not treat
    // every face-up selection as a target unless the active effect text explicitly says "Target".
    const faceupTarget = hint === FACEUP_HINT && !!effect && /\btarget\b/i.test(effect.text);
    const aimed = effect && (hint === EQUIP_HINT || hint === TARGET_HINT || faceupTarget || removal);
    if (!removal && !aimed) return;
    const atOpponent = removal || (effect ? hurtsTarget(effect) || isThreatNeutralizer(effect) : false);
    const lp = this.players[side].lp;
    const bothHurt = effect && /damage to both players/i.test(effect.text);
    const value = (index: number) => {
      const loc = message.selects[index];
      const card = this.lookup(loc);
      const theirs = this.side(loc.controller) !== side;
      const worth = card?.def.kind === 'monster' ? (card.faceUp ? this.atk(card) : 1200) : 600;
      // Ring of Destruction must not take a monster whose ATK would also finish the CPU
      if (bothHurt && card?.faceUp && this.atk(card) >= lp) return -1e6;
      return theirs === atOpponent ? 1e4 + worth : -worth;
    };
    const ranked = message.selects.map((_, index) => ({ index, score: cpuScore(value(index), difficulty, this.cpuRandom) }))
      .sort((a, b) => b.score - a.score).map(item => item.index);
    for (let count = Math.max(1, message.min); count <= Math.max(1, message.max); count++) {
      const picked = ranked.slice(0, count);
      if (valid(picked)) return picked;
    }
  }

  private cpuChainScore(card: CardDef, side: Side, difficulty: Difficulty): number {
    const text = card.text;
    const positiveTrigger = card.kind === 'monster'
      && (/special summon/i.test(text) && /token|from your hand|from your graveyard|from your deck/i.test(text)
        || /draw (?:a|one|[0-9]+) cards?/i.test(text)
        || /add .{1,80} to your hand/i.test(text));
    const base = (card.stype === 'counter' ? 100 : /negate/i.test(text) ? 80 : card.kind === 'trap' ? 30 : 10)
      + (positiveTrigger ? 45 : 0)
      + (/destroy|remove from the field|banish/i.test(text) ? 15 : 0)
      + (/draw|search your deck/i.test(text) ? 5 : 0);
    const links = [...this.chain.values()];
    const last = links[links.length - 1];
    const opponent = this.players[opp(side)];
    const visibleMonsters = opponent.m.filter((candidate): candidate is Card => !!candidate?.faceUp);
    const visibleBackrow = opponent.s.filter((candidate): candidate is Card => !!candidate);
    const incomingLink = last && last.ctrl !== side ? last : undefined;
    const incomingText = incomingLink?.def.text ?? '';
    const incomingSourceKind = incomingLink?.def.kind === 'monster' ? 'monster'
      : incomingLink?.def.kind === 'spell' ? 'spell'
        : incomingLink?.def.kind === 'trap' ? 'trap' : 'other';
    const incomingSourceImpact = incomingLink
      ? Math.min(60, 8
        + (/negate|destroy|banish|take control|change control|send .*graveyard|return .*hand/i.test(incomingText) ? 18 : 0)
        + (/special summon|draw|add .* to your hand|search your deck/i.test(incomingText) ? 14 : 0)
        + (/inflict .* damage|gain .* LP|pay .* LP/i.test(incomingText) ? 8 : 0))
      : 0;
    const materialEffect = /destroy|banish|negate|special summon|draw|take control|change control|send .*graveyard|return .*hand|inflict .*damage/i.test(incomingText);
    const negatesIncomingActivation = /negate.{0,40}activation/i.test(text)
      && incomingSourceImpact > 0;
    const removesIncomingSource = !!incomingLink
      && (incomingSourceKind === 'spell' || incomingSourceKind === 'trap')
      && /destroy|banish|return .* hand/i.test(text)
      && /spell|trap/i.test(text);
    const bonus = cpuChainContextBonus({
      negatesMaterialEffect: /negate/i.test(text) && materialEffect,
      negatesIncomingActivation,
      removesIncomingSource,
      incomingSourceKind,
      incomingSourceImpact,
      removesVisibleMonster: /destroy|banish|return .* hand|send .*graveyard|take control/i.test(text)
        && /monster|card/i.test(text),
      opponentFaceUpMonsters: visibleMonsters.length,
      strongestOpponentAttack: Math.max(0, ...visibleMonsters.map(candidate => this.atk(candidate))),
      removesSpellTrap: /destroy|banish|return .* hand/i.test(text) && /spell|trap/i.test(text),
      opponentBackrowCount: visibleBackrow.length,
      drawsOrSearches: /draw|add .* to your hand|search your deck/i.test(text),
      ownHandCount: this.players[side].hand.length,
      specialSummons: /special summon/i.test(text),
      ownFreeMonsterZones: this.players[side].m.filter(candidate => !candidate).length,
      ownLifePoints: this.players[side].lp,
      lifePointCost: cpuLifePointCost(text, this.players[side].lp),
    }, difficulty);
    return base + bonus;
  }

  /**
   * Whether a human chain window can be skipped by Smart chain prompts. The human is asked when a card answers
   * something specific (spe_count), when the opponent's card is on the chain, and once per moment that matters on
   * the opponent's turn (their summon, the start of their Battle Phase, their attack, their End Phase). Damage step
   * windows only ask when a card mentions the damage step. Everything else (phase starts, the human's own chain
   * links, repeated windows of the same moment) passes on its own; "Chain prompts: Always" shows every window.
   */
  private optionalChainWindow(message: Extract<OcgMessage, { type: M.SELECT_CHAIN }>, side: Side): boolean {
    if (message.spe_count > 0) return false;
    const links = [...this.chain.values()];
    const last = links[links.length - 1];
    if (last) return last.ctrl === side;
    const timing = message.hint_timing | message.hint_timing_other;
    const once = (key: string) => {
      if (this.shownWindows.has(key)) return true;
      this.shownWindows.add(key);
      return false;
    };
    if (timing & (T.DAMAGE_STEP | T.DAMAGE_CAL)) {
      return !message.selects.some(loc => /damage (step|calculation)/i.test(this.definition(loc.code).text));
    }
    const foe = opp(side);
    if (this.activeAttack) {
      if (this.activeAttack.attacker.ctrl === side) return true;
      const battleRelevant = message.selects.some(loc => {
        const card = this.definition(loc.code);
        return isCpuMonsterResponse(card, 'attack') || isThreatNeutralizer(card)
          || (/\\bmonster\\b/i.test(card.text) && /destroy|banish|return|negate/i.test(card.text));
      });
      return !battleRelevant || once(`attack:${this.activeAttack.attacker.uid}:${this.activeAttack.target?.uid ?? 0}`);
    }
    if (this.tp !== foe) return true;
    if (this.lastSummon === foe) return once(`summon:${this.summonAttempts}`);
    if (this.phase === 'BP') {
      const battleRelevant = message.selects.some(loc => {
        const text = this.definition(loc.code).text;
        return /start of the battle phase|during the battle phase|when.*attack|attack declaration|damage step|damage calculation/i.test(text);
      });
      return !battleRelevant || once('bp');
    }
    if (this.phase === 'EP') return once('ep');
    return true;
  }

  private idleActionCardCode(
    message: Extract<OcgMessage, { type: M.SELECT_IDLECMD }>,
    response: OcgResponse,
  ): number | null {
    if (response.type !== R.SELECT_IDLECMD || typeof response.index !== 'number'
      || !Number.isInteger(response.index)) return null;
    const index = response.index;
    switch (response.action) {
      case I.SELECT_SUMMON: return message.summons[index]?.code ?? null;
      case I.SELECT_SPECIAL_SUMMON: return message.special_summons[index]?.code ?? null;
      case I.SELECT_POS_CHANGE: return message.pos_changes[index]?.code ?? null;
      case I.SELECT_MONSTER_SET: return message.monster_sets[index]?.code ?? null;
      case I.SELECT_SPELL_SET: return message.spell_sets[index]?.code ?? null;
      case I.SELECT_ACTIVATE: return message.activates[index]?.code ?? null;
      default: return null;
    }
  }

  /** Emit only Core-offered Main Phase choices and their base heuristic scores. */
  private observeCpuIdleDecision(
    message: Extract<OcgMessage, { type: M.SELECT_IDLECMD }>,
    choices: readonly Choice[],
    response: OcgResponse,
    difficulty: Difficulty,
  ) {
    const observer = this.onCpuIdleDecision;
    if (!observer || response.type !== R.SELECT_IDLECMD) return;
    const candidates: CpuIdleDecisionCandidate[] = choices.flatMap((choice, choiceIndex) => {
      const candidate = choice.response;
      if (candidate.type !== R.SELECT_IDLECMD) return [];
      return [{
        choiceIndex,
        action: String(I[candidate.action] ?? candidate.action),
        cardCode: this.idleActionCardCode(message, candidate),
        score: Number.isFinite(choice.score) ? choice.score : null,
      }];
    });
    const chosenChoiceIndex = choices.findIndex(choice => choice.response === response);
    const chosen = candidates.find(candidate => candidate.choiceIndex === chosenChoiceIndex);
    if (!chosen) return;
    const ranked = candidates
      .filter((candidate): candidate is CpuIdleDecisionCandidate & { score: number } => candidate.score !== null)
      .sort((a, b) => b.score - a.score || a.choiceIndex - b.choiceIndex);
    const best = ranked[0];
    const selectedRank = chosen.score === null
      ? null
      : 1 + ranked.filter(candidate => candidate.score > chosen.score!).length;
    observer({
      difficulty,
      turn: this.turn,
      phase: this.phase,
      candidateCount: candidates.length,
      candidates,
      chosenChoiceIndex,
      chosenAction: chosen.action,
      chosenCardCode: chosen.cardCode,
      chosenScore: chosen.score,
      bestAction: best?.action ?? null,
      bestCardCode: best?.cardCode ?? null,
      bestScore: best?.score ?? null,
      selectedRank,
      scoreGap: best && chosen.score !== null ? best.score - chosen.score : null,
    });
  }

  private async answer(message: OcgMessage & { player: number }): Promise<OcgResponse | undefined> {
    const side = this.side(message.player);
    const difficulty = this.cpuDifficulty[side];
    const selectionHint = this.selectionHint;
    const hint = selectionHint && selectionHint.player === message.player ? selectionHint.id : undefined;
    this.selectionHint = undefined;
    const prompt = decision(message, code => cardName(this.definition(code)), this.session?.describe,
      this.cpuAnnounceOptions(side, message.type === M.ANNOUNCE_CARD ? message.opcodes : undefined));
    // Apply strategic subset ranking on the normal CPU path, not only after an OCGCore retry.
    // Human prompts keep their unchanged UI/validation path; this mutates ranking metadata only.
    if (side !== 0 || !this.ask) {
      this.configureCpuSelection(message, prompt, side);
      this.configureCpuOptionalChoices(message, prompt, side, difficulty);
    }
    if (message.type === M.SELECT_CHAIN && !message.forced && !message.selects.length) return { type: R.SELECT_CHAIN, index: null };
    if (message.type === M.SELECT_PLACE) {
      const index = this.slot === undefined ? -1 : prompt.selection!.labels.findIndex(
        label => label.startsWith(`${t('Your')} ·`) && label.endsWith(' ' + (this.slot! + 1)),
      );
      this.slot = undefined;
      if (index >= 0 && prompt.selection!.valid([index])) return prompt.selection!.response([index]);
      if (side === 0 && this.ask && prompt.selection) {
        const all = prompt.selection.response(prompt.selection.labels.map((_, i) => i));
        if (all.type !== R.SELECT_PLACE) throw new Error('OCGCore returned an invalid field-placement prompt.');
        const entries = fieldZoneOptions(all.places,
          player => this.side(player),
          place => placementZoneOf(place.location, place.sequence));
        if (entries.length < message.count) throw new Error('OCGCore requested a field zone the current board cannot display.');
        const picked = await this.ask({ t: 'zones', count: message.count, zones: entries, purpose: 'place' }, this);
        if (picked === SURRENDER) return;
        const indices = selectedFieldPlaceIndices(picked, message.count, entries);
        if (!indices) throw new Error('The selected field zones are invalid.');
        return prompt.selection.response(indices);
      }
      return cpuChoice(prompt, difficulty, this.cpuRandom);
    }
    if (message.type === M.SELECT_IDLECMD || message.type === M.SELECT_BATTLECMD) this.lastSummon = null;
    // OCGCore labels the SELECT_CARD attack-target prompt with the defending player. That does not
    // transfer the decision to the human: once the CPU attacker has been accepted, the CPU owns this response.
    // Use the exact Core candidate list; never synthesize a target or inspect a facedown card's identity.
    if (message.type === M.SELECT_CARD && this.cpuAttacker
      && (hint === 549n || selectionHint?.id === 549n) && prompt.selection) {
      const attacker = this.cpuAttacker;
      // Filter through Core's validator before honoring the planner's target. The planner may deliberately
      // choose a locally losing battle when its removal unlocks a better follow-up attack.
      const legalTargets = message.selects.flatMap((loc, index) => {
        const target = this.lookup(loc);
        if (!target || !prompt.selection!.valid([index])) return [];
        return [{ index, targetUid: target.uid, score: this.battleScore(this.atk(attacker), target, attacker) }];
      });
      const plannedTargetUid = this.attackTarget?.uid;
      const plannedTargetStillLegal = plannedTargetUid !== undefined
        && legalTargets.some(candidate => candidate.targetUid === plannedTargetUid);
      const selectedTarget = chooseCpuBattleTarget(legalTargets, plannedTargetUid);
      const bestLegalScore = legalTargets.reduce((best, candidate) => Math.max(best, candidate.score), -Infinity);
      this.choosingAttack = false;
      this.attackTarget = undefined;
      // Only cancel when the original plan is no longer available and every remaining legal target is losing.
      if (!plannedTargetStillLegal && bestLegalScore <= 0 && message.can_cancel && this.cpuAttackCanCancel) {
        this.pendingCancelledCpuAttack = attacker.uid;
        this.pendingCpuAttacker = null;
        this.pendingCpuAttackCanCancel = undefined;
        return { type: R.SELECT_CARD, indicies: null };
      }
      if (selectedTarget) {
        this.pendingCpuAttacker = null;
        this.pendingCpuAttackCanCancel = undefined;
        return prompt.selection.response([selectedTarget.index]);
      }
    }
    if (side !== 0 || !this.ask) {
      if (message.type === M.SELECT_IDLECMD) this.rankIdleChoices(message, side, prompt.choices, difficulty);
      if (message.type === M.SELECT_CHAIN && !message.forced) {
        const candidates = message.selects.flatMap((loc, index) => {
          const card = this.definition(loc.code);
          if (!this.cpuChains(side, card, difficulty)) return [];
          const respondingToAttack = !!this.activeAttack && this.activeAttack.attacker.ctrl === opp(side);
          // A known battle neutralizer must outrank a generic stat boost while the opponent is attacking.
          // This is a deterministic tactical preference, not noise, and still only ranks Core-offered links.
          const battleBonus = respondingToAttack
            ? isThreatNeutralizer(card) ? 50
              : isCpuMonsterResponse(card, 'attack') ? 40
                : /\\bmonster\\b/i.test(card.text) && /destroy|banish|return|negate/i.test(card.text) ? 25
                  : 0
            : 0;
          return [{ score: this.cpuChainScore(card, side, difficulty) + battleBonus, value: index }];
        });
        // All levels rank only Core-offered responses; forced chains remain Core-mandated.
        const declineChance = cpuDifficultyProfile(difficulty).chainDeclineChance;
        const skip = declineChance > 0 && this.cpuRandom() < declineChance;
        const pick = skip ? undefined : chooseScoredCpuChoice(candidates, difficulty, this.cpuRandom);
        await new Promise(resolve => setTimeout(resolve, side === 0 ? this.nearDelay : this.delay));
        if (this.stopped) return;
        if (pick === undefined) {
          this.lastCpuChainCardCode = null;
          return { type: R.SELECT_CHAIN, index: null };
        }
        this.lastCpuChainCardCode = message.selects[pick]?.code ?? null;
        return { type: R.SELECT_CHAIN, index: pick };
      }
      // upkeep costs (Messenger of Peace): stop paying before the LP run out
      if (message.type === M.SELECT_YESNO && message.description >= 0x100000n) {
        const card = this.definition(Number(message.description >> 20n));
        const cost = upkeepCost(card);
        // Preserve the ongoing card while the payment remains above the configured LP floor.
        // The generic effect scorer must not turn a safe mandatory upkeep into an automatic decline.
        if (cost) return { type: R.SELECT_YESNO, yes: this.players[side].lp - cost > UPKEEP_FLOOR };
      }
      if (message.type === M.SELECT_BATTLECMD) {
        this.choosingAttack = false;
        this.attackTarget = undefined;
        const opponent = this.players[opp(side)];
        const defenders = opponent.m.filter((card): card is Card => card !== null);
        const phaseExitAvailable = message.to_m2 || message.to_ep;
        const facedownBackrowCount = opponent.s.filter(card => !!card && !card.faceUp).length
          + (opponent.f && !opponent.f.faceUp ? 1 : 0);
        const opponentForecast = forecastCpuOpponent(this.cpuOpponentModels[side]);
        // OCGCore exposes legal attackers first, then the legal target list only after the attacker is committed.
        // Keep its established greedy path for small/restricted attack windows (Taunt, Doomfire, Gravity, forced attacks);
        // the multi-attacker planner is enabled only on larger, unrestricted boards.
        const visibleCards = [
          ...this.players[side].m, ...this.players[opp(side)].m,
          ...this.players[side].s, ...this.players[opp(side)].s,
          this.players[side].f, this.players[opp(side)].f,
        ].filter((card): card is Card => !!card);
        const hasVisibleAttackRestriction = visibleCards.some(card => card.faceUp
          && /must attack|cannot attack|must attack this card|must attack monster|can only attack/i.test(card.def.text));
        const useSequencePlanner = shouldUseCpuBattleSequencePlanner(message.attacks.length, hasVisibleAttackRestriction);
        let attack: { index: number; target: Card | null } | undefined;

        if (!useSequencePlanner) {
          const attacks = message.attacks.flatMap((loc, index) => {
            const attacker = this.lookup(loc);
            if (!attacker || (phaseExitAvailable && this.cancelledCpuAttacks.has(attacker.uid))) return [];
            const atk = this.atk(attacker);
            const options: { index: number; target: Card | null; score: number }[] = [];
            const weakestProbeAtk = this.players[side].m
              .filter((card): card is Card => !!card && card.pos === 'atk' && card.faceUp)
              .reduce((minimum, card) => Math.min(minimum, this.atk(card)), atk);
            if (loc.can_direct && atk > 0) {
              const directScore = atk >= opponent.lp ? 1e6 : 1000 + atk;
              const riskAdjusted = scoreCpuOpponentBackrowProbe(
                directScore, atk, weakestProbeAtk, facedownBackrowCount, opponentForecast, difficulty,
              );
              options.push({ index, target: null, score: cpuScore(riskAdjusted, difficulty, this.cpuRandom) });
            }
            for (const target of defenders) {
              const base = this.battleScore(atk, target, attacker);
              const coreScore = cpuAttackProbeScore(base, atk, weakestProbeAtk, target.faceUp, difficulty);
              const score = scoreCpuOpponentBackrowProbe(
                coreScore, atk, weakestProbeAtk, facedownBackrowCount, opponentForecast, difficulty,
              );
              // Core can require an attack even when every legal target is strategically losing.
              if (score > 0 || !phaseExitAvailable) options.push({ index, target, score: cpuScore(score, difficulty, this.cpuRandom) });
            }
            return options;
          }).sort((a, b) => b.score - a.score);
          attack = attacks[0];
        } else {
          const planOptions: CpuBattlePlanOption[] = [];
          message.attacks.forEach((loc, index) => {
            const attacker = this.lookup(loc);
            if (!attacker || (phaseExitAvailable && this.cancelledCpuAttacks.has(attacker.uid))) return;
            const atk = this.atk(attacker);
            const weakestProbeAtk = this.players[side].m
              .filter((card): card is Card => !!card && card.pos === 'atk' && card.faceUp)
              .reduce((minimum, card) => Math.min(minimum, this.atk(card)), atk);
            if (loc.can_direct && atk > 0) {
              const directScore = atk >= opponent.lp ? 1e6 : 1000 + atk;
              const riskAdjusted = scoreCpuOpponentBackrowProbe(
                directScore, atk, weakestProbeAtk, facedownBackrowCount, opponentForecast, difficulty,
              );
              planOptions.push({
                attacker: index, target: null,
                score: cpuScore(riskAdjusted, difficulty, this.cpuRandom),
              });
            }
            defenders.forEach((target, targetIndex) => {
              const base = this.battleScore(atk, target, attacker);
              const coreScore = cpuAttackProbeScore(base, atk, weakestProbeAtk, target.faceUp, difficulty);
              const score = scoreCpuOpponentBackrowProbe(
                coreScore, atk, weakestProbeAtk, facedownBackrowCount, opponentForecast, difficulty,
              );
              if (score <= 0 && phaseExitAvailable) return;
              const removesTarget = cpuBattleTargetWillBeDestroyed(atk, {
                faceUp: target.faceUp,
                position: target.pos === 'atk' ? 'attack' : 'defense',
                attack: target.faceUp ? this.atk(target) : 0,
                defense: target.faceUp ? this.defv(target) : 0,
                battleImmune: target.faceUp && cpuCardIsBattleIndestructible(target.def),
              });
              planOptions.push({
                attacker: index, target: targetIndex,
                score: cpuScore(score, difficulty, this.cpuRandom),
                removesTarget,
              });
            });
          });
          const attackPlan = planCpuBattleSequence(planOptions, difficulty);
          const plannedAttack = attackPlan[0];
          attack = plannedAttack ? {
            index: plannedAttack.attacker,
            target: plannedAttack.target === null ? null : defenders[plannedAttack.target] ?? null,
          } : undefined;
        }
        if (attack) {
          await new Promise(resolve => setTimeout(resolve, side === 0 ? this.nearDelay : this.delay));
          if (this.stopped) return;
          this.attackTarget = attack.target;
          this.choosingAttack = true;
          return { type: R.SELECT_BATTLECMD, action: B.SELECT_BATTLE, index: attack.index };
        }
        if (message.to_m2 || message.to_ep) return { type: R.SELECT_BATTLECMD, action: message.to_m2 ? B.TO_M2 : B.TO_EP, index: null };
      }
      if (message.type === M.SELECT_UNSELECT_CARD) {
        const materialResponse = this.cpuOverdragonMaterialResponse(message, side);
        if (materialResponse) {
          await new Promise(resolve => setTimeout(resolve, side === 0 ? this.nearDelay : this.delay));
          return this.stopped ? undefined : materialResponse;
        }
      }
      if (message.type === M.SELECT_UNSELECT_CARD && this.choosingAttack && !this.cpuAttackCostPaid
          && message.select_cards.length && !message.unselect_cards.length && message.min === 1 && message.max === 1) {
        // Attack-cost scripts can offer cancellation even before the first tribute is paid.
        this.cpuAttackCostPaid = true;
        return { type: R.SELECT_UNSELECT_CARD, index: 0 };
      }
      if (message.type === M.SELECT_UNSELECT_CARD && !this.choosingAttack) {
        // Core permits an explicit Confirm regardless of the prompt's purpose.
        // Resource ranking is narrower: the active CPU effect must describe a summon procedure and its materials.
        // This message type is also used for other choose/unchoose prompts, so card locations alone are not proof.
        const materialContext = isCpuMaterialSelectionEffect(this.cpuEffect?.text);
        const index = message.can_finish
          ? null
          : materialContext
            ? chooseCpuUnselectGroupIndex(
              message.select_cards.map(loc => this.cpuSelectionOpportunityCost(loc, side)),
            )
            : undefined;
        if (index !== undefined) {
          await new Promise(resolve => setTimeout(resolve, side === 0 ? this.nearDelay : this.delay));
          if (this.stopped) return;
          return { type: R.SELECT_UNSELECT_CARD, index };
        }
      }
      const attacker = this.cpuAttacker;
      if (attacker && message.type === M.SELECT_YESNO) {
        if (message.description === 31n) {
          return { type: R.SELECT_YESNO, yes: this.attackTarget === null || !this.choosingAttack };
        }
        if (message.description === 30n) {
          const defenders = this.players[opp(side)].m.filter((card): card is Card => card !== null);
          return { type: R.SELECT_YESNO, yes: !defenders.length || defenders.some(card => this.battleScore(this.atk(attacker), card, attacker) > 0) };
        }
      }
      if (message.type === M.SELECT_CARD && prompt.selection) {
        const fusionTarget = this.cpuFusionTarget(message, side, prompt.selection.valid, difficulty);
        if (fusionTarget) {
          await new Promise(resolve => setTimeout(resolve, side === 0 ? this.nearDelay : this.delay));
          return this.stopped ? undefined : prompt.selection.response(fusionTarget);
        }
        const picked = this.cpuTargets(message, side, hint, prompt.selection.valid, difficulty);
        if (picked) {
          await new Promise(resolve => setTimeout(resolve, side === 0 ? this.nearDelay : this.delay));
          return this.stopped ? undefined : prompt.selection.response(picked);
        }
      }
      await new Promise(resolve => setTimeout(resolve, side === 0 ? this.nearDelay : this.delay));
      if (this.stopped) return;
      const response = cpuChoice(prompt, difficulty, this.cpuRandom);
      if (message.type === M.SELECT_IDLECMD) {
        this.observeCpuIdleDecision(message, prompt.choices, response, difficulty);
      }
      return response;
    }
    const ask = (p: Prompt) => this.ask!(p, this);
    if (message.type === M.SELECT_IDLECMD || message.type === M.SELECT_BATTLECMD || message.type === M.SELECT_CHAIN) {
      const actions = new Map<Action, Choice>();
      for (const choice of prompt.choices) {
        const r = choice.response;
        let action: Action | undefined;
        if (message.type === M.SELECT_IDLECMD && r.type === R.SELECT_IDLECMD) {
          const groups = [message.summons, message.special_summons, message.pos_changes, message.monster_sets, message.spell_sets, message.activates];
          const loc = r.index === null ? undefined : groups[r.action]?.[r.index];
          const card = loc && this.lookup(loc);
          if (card) {
            switch (r.action) {
              case I.SELECT_SUMMON: action = { a: 'summon', card, tributes: normalTributes(message.summons[r.index!].code, card.def.lv) }; break;
              case I.SELECT_SPECIAL_SUMMON: action = { a: 'ss', card }; break;
              case I.SELECT_POS_CHANGE: action = { a: card.faceUp ? 'pos' : 'flip', card }; break;
              case I.SELECT_MONSTER_SET: action = { a: 'mset', card, tributes: 0 }; break;
              case I.SELECT_SPELL_SET: action = { a: 'sset', card }; break;
              case I.SELECT_ACTIVATE: action = { a: 'act', card, eff: r.index!, description: this.session?.describe(message.activates[r.index!].description) }; break;
            }
          } else if (r.action === I.TO_BP || r.action === I.TO_EP) action = { a: 'phase', to: r.action === I.TO_BP ? 'BP' : 'EP' };
        }
        if (message.type === M.SELECT_BATTLECMD && r.type === R.SELECT_BATTLECMD) {
          if (r.index === null) action = { a: 'phase', to: r.action === B.TO_M2 ? 'M2' : 'EP' };
          else if (r.action === B.SELECT_CHAIN) {
            const card = this.lookup(message.chains[r.index]);
            if (card) action = { a: 'act', card, eff: r.index, description: this.session?.describe(message.chains[r.index].description) };
          } else {
            const card = this.lookup(message.attacks[r.index]);
            if (card) {
              const monsters = this.players[1].m.filter((c): c is Card => c !== null);
              const targets: (Card | null)[] = [...monsters];
              if (!targets.length || message.attacks[r.index].can_direct) targets.push(null);
              for (const target of targets) actions.set({ a: 'attack', card, target }, choice);
            }
          }
        }
        if (message.type === M.SELECT_CHAIN && r.type === R.SELECT_CHAIN && r.index !== null) {
          const card = this.lookup(message.selects[r.index]);
          if (card) action = { a: 'act', card, eff: r.index, description: this.session?.describe(message.selects[r.index].description) };
        }
        if (action) actions.set(action, choice);
      }
      if (actions.size && (message.type !== M.SELECT_CHAIN || !message.forced)) {
        const options = [...actions.keys()];
        const selection = await ask(message.type === M.SELECT_CHAIN
          ? { t: 'chain', actions: options, ev: { e: 'open', phase: this.phase }, text: '', core: true,
            optionalWindow: this.optionalChainWindow(message, side) }
          : { t: 'main', actions: options, phase: this.phase });
        if (selection === SURRENDER) return;
        if (selection === null && message.type === M.SELECT_CHAIN) return { type: R.SELECT_CHAIN, index: null };
        const chosen = selection as Action & { slot?: number };
        if (chosen?.a === 'attack') { this.attackTarget = chosen.target; this.choosingAttack = true; }
        this.slot = chosen && 'slot' in chosen ? chosen.slot : undefined;
        const match = actions.get(chosen) ?? [...actions].find(([a]) => a.a === chosen?.a && 'card' in a && 'card' in chosen
          && a.card === chosen.card && (a.a !== 'act' || chosen.a === 'act' && a.eff === chosen.eff))?.[1];
        if (match) return match.response;
        throw new Error('The selected action is no longer available.');
      }
    }
    this.slot = undefined;
    if (message.type === M.SELECT_CARD && this.choosingAttack && prompt.selection) {
      this.choosingAttack = false;
          const index = message.selects.findIndex(loc => this.lookup(loc) === this.attackTarget);
      this.attackTarget = undefined;
      if (index >= 0 && prompt.selection.valid([index])) return prompt.selection.response([index]);
    }
    if ((message.type === M.SELECT_CARD || message.type === M.SELECT_TRIBUTE || message.type === M.SELECT_SUM) && prompt.selection) {
      const created: Card[] = [];
      const used = new Set<Card>();
      const materialCard = (loc: OcgCardLoc): Card => {
        const current = this.lookup(loc);
        // Keep a distinct UI identity for each physical Core location, including duplicate card codes.
        if (current && !used.has(current)
          && (this.onField(current) || loc.code === 0 || current.def.name === this.definition(loc.code).name)) {
          used.add(current);
          return current;
        }
        const card = this.card(this.side(loc.controller), zoneOf(loc) ?? 'hand', this.definition(loc.code));
        created.push(card);
        used.add(card);
        return card;
      };
      const required = message.type === M.SELECT_SUM ? message.selects_must.map(materialCard) : [];
      const cards = message.selects.map(materialCard);
      const spec = prompt.selection;
      const indices = (picked: Card[]) => picked.map(card => cards.indexOf(card));
      try {
        const field = required.length === 0 && cards.length > 0
          && cards.every(card => !created.includes(card) && this.onField(card));
        const picked = await ask({ t: 'select', text: prompt.title, cards,
          min: message.type === M.SELECT_TRIBUTE ? 1 : message.min,
          max: message.type === M.SELECT_SUM && message.max === 0 ? cards.length : message.max,
          purpose: 'good', required: required.length ? required : undefined,
          selectionKind: field ? 'target' : undefined,
          showCardFaces: true, cancel: message.type !== M.SELECT_SUM && message.can_cancel,
          validate: message.type === M.SELECT_CARD ? undefined : picked => spec.valid(indices(picked)) });
        if (picked === SURRENDER) return;
        if (picked === null) return prompt.choices[0]?.response;
        return spec.response(indices(picked as Card[]));
      } finally { for (const card of created) this.ids.delete(card.uid); }
    }
    if (message.type === M.SELECT_UNSELECT_CARD) {
      const cards = [...message.select_cards, ...message.unselect_cards].map(loc => this.lookup(loc));
      if (cards.length && new Set(cards).size === cards.length && cards.every((card): card is Card => !!card && this.onField(card))) {
        const picked = await ask({ t: 'select', text: prompt.title, cards, min: 1, max: 1, purpose: 'good',
          selectionKind: 'target', marked: cards.slice(message.select_cards.length),
          finish: message.can_finish, cancel: message.can_cancel && !message.can_finish });
        if (picked === SURRENDER) return;
        return { type: R.SELECT_UNSELECT_CARD, index: picked === null ? null : cards.indexOf((picked as Card[])[0]) };
      }
      // cards in the Deck, hand or Graveyard (Future Fusion's materials): the card picker, one card a tap, with the
      // cards chosen so far listed first and marked, and Confirm once enough are chosen
      const locations = [...message.select_cards, ...message.unselect_cards];
      if (locations.length) {
        const offered = locations.map(loc => this.card(this.side(loc.controller), zoneOf(loc) ?? 'hand', this.definition(loc.code)));
        const marked = offered.slice(message.select_cards.length);
        try {
          const picked = await ask({ t: 'select', text: prompt.title, cards: [...marked, ...offered.slice(0, message.select_cards.length)],
            min: 1, max: 1, purpose: 'good', showCardFaces: true, marked,
            finish: message.can_finish, cancel: message.can_cancel && !message.can_finish });
          if (picked === SURRENDER) return;
          return { type: R.SELECT_UNSELECT_CARD, index: picked === null ? null : offered.indexOf((picked as Card[])[0]) };
        } finally { for (const card of offered) this.ids.delete(card.uid); }
      }
    }
    if (message.type === M.SELECT_POSITION && prompt.choices.every(c => c.response.type === R.SELECT_POSITION && (c.response.position === 1 || c.response.position === 4))) {
      const card = this.card(0, 'hand', this.definition(message.code));
      try {
        if (prompt.choices.length === 1) return prompt.choices[0].response;
        const pos = await ask({ t: 'position', card });
        if (pos === SURRENDER) return;
        return { type: R.SELECT_POSITION, position: pos === 'atk' ? 1 : 4 };
      } finally { this.ids.delete(card.uid); }
    }
    if (message.type === M.SELECT_DISFIELD && prompt.selection) {
      const selection = prompt.selection;
      const response = selection.response(selection.labels.map((_, index) => index));
      if (response.type === R.SELECT_DISFIELD) {
        const entries = fieldZoneOptions(response.places,
          player => this.side(player),
          place => placementZoneOf(place.location, place.sequence));
        if (entries.length >= message.count) {
          const picked = await ask({ t: 'zones', count: message.count, zones: entries, purpose: 'disable' });
          if (picked === SURRENDER) return undefined;
          const indices = selectedFieldPlaceIndices(picked, message.count, entries);
          if (!indices) throw new Error('The selected field zones are invalid.');
          return selection.response(indices);
        }
      }
    }
    if (prompt.announce) {
      const cards = [...this.session!.rows.values()]
        .filter(row => message.type !== M.ANNOUNCE_CARD || cardMatchesAnnounceOpcodes(cardData(row), message.opcodes))
        .map(row => ({ name: row.name, code: Number(row.id) }));
      const code = await ask({ t: 'announce', text: prompt.title, cards });
      return code === SURRENDER ? undefined : prompt.announce(code as number);
    }
    if (prompt.selection) {
      const spec = prompt.selection;
      const picked: number[] = [];
      for (;;) {
        const confirm = spec.valid(picked);
        const options = [...selectionOptions(spec.labels, picked, spec.ordered), ...(confirm ? [t('Confirm')] : [])];
        const choice = await ask({ t: 'option', text: prompt.title, options });
        if (choice === SURRENDER) return;
        const index = choice as number;
        if (index === spec.labels.length && confirm) return spec.response(picked);
        const selected = picked.indexOf(index);
        if (selected >= 0) picked.splice(selected, 1);
        else picked.push(index);
      }
    }
    if (message.type === M.SELECT_YESNO || message.type === M.SELECT_EFFECTYN) {
      const selected = await ask({ t: 'yesno', kind: 'choice', text: prompt.title });
      if (selected === SURRENDER) return;
      return { type: message.type === M.SELECT_YESNO ? R.SELECT_YESNO : R.SELECT_EFFECTYN, yes: selected === true };
    }
    if (prompt.choices.length === 1) return prompt.choices[0].response;
    const index = await ask({ t: 'option', text: prompt.title, options: prompt.choices.map(choice => choice.label) });
    return index === SURRENDER ? undefined : prompt.choices[index as number]?.response;
  }

  private battleScore(atk: number, target: Card, attacker?: Card) {
    // Never inspect a facedown card's identity or projected statistics.
    if (!target.faceUp) return cpuBattleOutcomeScore(atk, {
      faceUp: false, position: 'attack', attack: 0, defense: 0,
    });
    const battleImmune = cpuCardIsBattleIndestructible(target.def);
    const attackerPierces = !!attacker && (
      attacker.def.rules?.includes('pierce') === true
      || /piercing battle damage|inflict battle damage to your opponent/i.test(attacker.def.text)
    );
    return cpuBattleOutcomeScore(atk, {
      faceUp: true,
      position: target.pos === 'atk' ? 'attack' : 'defense',
      attack: this.atk(target),
      defense: this.defv(target),
      battleImmune,
    }, attackerPierces);
  }

  async run(core: OcgCoreSync, bundle: Bundle, debug?: DebugSetup, first: Side = Math.random() < 0.5 ? 0 : 1, hooks?: DuelRunHooks) {
    if (this.stopped) return;
    if (this.runStarted) throw new Error('This OCGCore duel has already been started. Create a new duel instance to play again.');
    this.runStarted = true;
    this.engineFirst = first;
    const { codeFor } = cardCatalog(bundle);
    const order = [this.decks[first], this.decks[opp(first)]] as const;
    const seededValues = hooks?.seed?.map(BigInt);
    if (seededValues && seededValues.length !== 4) throw new Error('A deterministic duel seed must contain exactly four values.');
    const random = seededValues
      ? seededRandom(Number(seededValues[0]! & 0xffffffffn))
      : Math.random;
    const shuffled = (ids: string[]) => {
      const codes = ids.map(codeFor);
      for (let i = codes.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [codes[i], codes[j]] = [codes[j], codes[i]];
      }
      return codes;
    };
    const seed = seededValues ?? crypto.getRandomValues(new BigUint64Array(4));
    // Keep difficulty randomness stable within this duel without consuming the deck-shuffle stream.
    this.cpuRandom = seededRandom(Number(BigInt(seed[1]) & 0xffffffffn));
    const session = openDuel(core, bundle, [shuffled(order[0].main), shuffled(order[1].main)], [order[0].extra.map(codeFor), order[1].extra.map(codeFor)],
      this.startingLP, [seed[0], seed[1], seed[2], seed[3]], debug && { ...debug, codeFor });
    this.session = session;
    let rejected = 0;
    let lastResponse: OcgResponse | undefined;
    try {
      while (!this.stopped) {
        const next = session.advance();
        if (next.retry) {
          // Rejected choices must not replace context that Core has already accepted.
          this.pendingCpuAttacker = undefined;
          this.pendingCpuAttackCanCancel = undefined;
          this.pendingCpuFusionMaterialTarget = undefined;
          this.pendingCpuEffect = undefined;
          this.pendingCancelledCpuAttack = undefined;
        } else {
          if (this.pendingCancelledCpuAttack !== undefined) {
            this.cancelledCpuAttacks.add(this.pendingCancelledCpuAttack);
            this.pendingCancelledCpuAttack = undefined;
          }
          if (this.pendingCpuEffect !== undefined) {
            this.cpuEffect = this.pendingCpuEffect;
            this.pendingCpuEffect = undefined;
          }
          if (this.pendingCpuAttacker !== undefined) {
            // Core has accepted the final response from answer()/fallback(); only now is its attacker active.
            const attacker = this.pendingCpuAttacker;
            this.pendingCpuAttacker = undefined;
            this.cpuAttacker = attacker ?? undefined;
            this.cpuAttackCanCancel = !!attacker && this.pendingCpuAttackCanCancel === true;
            this.pendingCpuAttackCanCancel = undefined;
            if (attacker) this.cancelledCpuAttacks.delete(attacker.uid);
            this.cpuAttackCostPaid = false;
            this.choosingAttack = !!attacker;
            if (!attacker) this.attackTarget = undefined;
          }
          if (this.pendingCpuFusionMaterialTarget !== undefined) {
            // Commit the target represented by the final response, not the specialized answer before exchange.
            this.cpuFusionMaterialTarget = this.pendingCpuFusionMaterialTarget;
            this.pendingCpuFusionMaterialTarget = undefined;
          }
        }
        for (const message of next.messages) {
          if (this.stopped) break;
          await this.update(message);
        }
        if (this.stopped) break;
        this.sync();
        this.refresh();
        await this.flushDeferredUiEvents();
        if (next.ended) {
          const player = next.win?.player;
          const winner = player === 0 || player === 1 ? this.side(player) : -1;
          await this.emitUiEvent({ t: 'end', winner, reason: next.win?.reason === 16 ? 'Exodia the Forbidden One' : winner === -1 ? 'Draw' : 'Duel complete' });
          return;
        }
        if (!next.prompt || !('player' in next.prompt)) throw new Error('OCGCore did not return a player decision.');
        const prompt = next.prompt as OcgMessage & { player: number };
        this.trace({ event: 'prompt', turn: this.turn, phase: this.phase, rawMessages: next.messages, prompt, board: null });
        const human = this.side(prompt.player) === 0 && !!this.ask;
        if (next.retry) {
          // The core rejected the last answer and asks the same question again. Report it, then ask once more (the
          // human may pick differently) and after that fall back to a plain legal answer, instead of ending the duel.
          rejected++;
          this.onRejected?.({ prompt: M[prompt.type] ?? String(prompt.type), response: lastResponse, human, attempt: rejected, turn: this.turn, phase: this.phase });
          if (rejected > 3) throw new Error('OCGCore rejected the selection. Restart the duel to try again.');
          this.slot = undefined;
          this.choosingAttack = false;
          this.attackTarget = undefined;
        } else rejected = 0;
        let cpuReplyUsed = false;
        const reply = () => {
          if (!human) cpuReplyUsed = true;
          return rejected >= 2 || (rejected === 1 && !human) ? Promise.resolve(this.fallback(prompt)) : this.answer(prompt);
        };
        const response = hooks?.exchange ? await hooks.exchange(prompt, human, reply) : await reply();
        if (cpuReplyUsed && this.pendingCancelledCpuAttack !== undefined
          && !(prompt.type === M.SELECT_CARD && response?.type === R.SELECT_CARD && response.indicies === null)) {
          // The local answer may have proposed a cancel that exchange() replaced with another final response.
          this.pendingCancelledCpuAttack = undefined;
        }
        if (!response || this.stopped) break;
        if (cpuReplyUsed && prompt.type === M.SELECT_BATTLECMD) {
          // Correlate the final (possibly fallback) response to Core's exact attack-list order.
          const attackIndex = response.type === R.SELECT_BATTLECMD && response.action === B.SELECT_BATTLE
            ? response.index : null;
          const attacker = typeof attackIndex === 'number' && Number.isInteger(attackIndex)
            && attackIndex >= 0 && attackIndex < prompt.attacks.length
            ? this.lookup(prompt.attacks[attackIndex]) : undefined;
          this.pendingCpuAttacker = attacker ?? null;
          this.pendingCpuAttackCanCancel = attacker ? !!(prompt.to_m2 || prompt.to_ep) : undefined;
        }
        if (cpuReplyUsed && prompt.type === M.SELECT_IDLECMD && response.type === R.SELECT_IDLECMD
          && response.action === I.SELECT_ACTIVATE) {
          const effect = selectedCpuEffect(response.index, prompt.activates.map(loc => this.definition(loc.code)));
          if (effect) this.pendingCpuEffect = effect;
        }
        if (cpuReplyUsed && prompt.type === M.SELECT_CHAIN && response.type === R.SELECT_CHAIN
          && response.index !== null) {
          const effect = selectedCpuEffect(response.index, prompt.selects.map(loc => this.definition(loc.code)));
          if (effect) this.pendingCpuEffect = effect;
        }
        if (cpuReplyUsed && prompt.type === M.SELECT_CARD && this.cpuEffect?.name === 'Power Bond'
          && prompt.min === 1 && prompt.max === 1 && prompt.selects.length > 0
          && prompt.selects.every(loc => loc.location === L.EXTRA && this.side(loc.controller) === this.side(prompt.player))) {
          // Stage from the response that actually leaves exchange(); a rejected specialized choice may be replaced by fallback.
          const targetIndex = response.type === R.SELECT_CARD && response.indicies?.length === 1
            ? response.indicies[0] : null;
          const target = typeof targetIndex === 'number' && Number.isInteger(targetIndex)
            && targetIndex >= 0 && targetIndex < prompt.selects.length
            ? this.definition(prompt.selects[targetIndex]!.code) : undefined;
          this.pendingCpuFusionMaterialTarget = target?.name === 'Chimeratech Overdragon' ? target : null;
        }
        this.trace({ event: 'response', turn: this.turn, phase: this.phase, prompt, response, board: null });
        lastResponse = response;
        session.respond(response);
      }
      if (!this.stopped) await this.emitUiEvent({ t: 'end', winner: 1, reason: 'You surrendered' });
    } finally { session.close(); }
  }
}
