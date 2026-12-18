import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, { OcgLocation, OcgMessageType, OcgPosition, type OcgMessage, type OcgResponse } from 'ocgcore-wasm';
import { seededRandom } from '../../src/multiplayer/protocol';
import type { Bundle } from '../../src/ocgcore/data';
import type { Action, Prompt } from '../../src/engine/duel';
import type { DuelNetwork } from '../../src/multiplayer/lockstep';
import type { OcgDuel } from '../../src/ocgcore/duel';
import { cardCatalog } from '../../src/ocgcore/data';
import { CARDS } from '../../src/ocgcore/catalog';

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const id = (name: string) => {
  const card = CARDS.find(candidate => candidate.name === name);
  assert.ok(card, 'The runtime catalog must contain ' + name + '.');
  return card.id;
};

const makeNetwork = (seed: [string, string, string, string]): DuelNetwork => ({
  seed,
  exchange: async (_message: OcgMessage, _local: boolean, answer: () => Promise<OcgResponse | undefined>) => answer(),
});

function shuffleCodes(ids: string[], codeFor: (id: string) => number, random: () => number) {
  const codes = ids.map(codeFor);
  for (let index = codes.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [codes[index], codes[other]] = [codes[other], codes[index]];
  }
  return codes;
}

function observeMessages(duel: OcgDuel): OcgMessage[] {
  const messages: OcgMessage[] = [];
  const update = Reflect.get(duel, 'update');
  if (typeof update !== 'function') throw new Error('OcgDuel.update must be available to the message observer.');
  const originalUpdate = update as (this: OcgDuel, message: OcgMessage) => Promise<void>;
  Object.defineProperty(duel, 'update', {
    configurable: true,
    writable: true,
    value: async (message: OcgMessage) => {
      messages.push(message);
      return originalUpdate.call(duel, message);
    },
  });
  return messages;
}

const fixtureSpell = (body: string) => `local s,id=GetID()
function s.initial_effect(c)
  local e=Effect.CreateEffect(c)
  e:SetType(EFFECT_TYPE_ACTIVATE)
  e:SetCode(EVENT_FREE_CHAIN)
  e:SetOperation(s.activate)
  c:RegisterEffect(e)
end
function s.activate(e,tp,eg,ep,ev,re,r,rp)
  ${body}
end
`;

async function answerSimplePrompt(prompt: Prompt, chooseAction: (actions: Action[]) => Action | typeof SURRENDER): Promise<unknown> {
  if (prompt.t === 'main') return chooseAction(prompt.actions);
  if (prompt.t === 'chain') return null;
  if (prompt.t === 'select' && prompt.reveal === true) return [];
  if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone: unknown, index: number) => index);
  if (prompt.t === 'option') return 0;
  if (prompt.t === 'yesno') return true;
  throw new Error('Unexpected DECK_TOP lifecycle prompt: ' + prompt.t);
}

test('DECK_TOP count offsets to the card that becomes top after DiscardDeck, then reversal-off invalidates it', { timeout: 30000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const blueEyes = id('Blue-Eyes White Dragon');
  const convulsion = id('Convulsion of Nature');
  const probeSpell = id('Dark Hole');
  const convulsionCode = codeFor(convulsion);
  const probeCode = codeFor(probeSpell);
  const probeScriptName = 'c' + probeCode + '.lua';

  assert.ok(bundle.scripts['c' + convulsionCode + '.lua'], 'Convulsion must use its pinned original Lua script');
  assert.ok(bundle.scripts[probeScriptName], 'the test fixture must replace an existing, data-backed Spell script');
  bundle.scripts[probeScriptName] = fixtureSpell(`
  Duel.DiscardDeck(1-tp,3,REASON_EFFECT)
  local continuousSpell=Duel.GetFieldCard(tp,LOCATION_SZONE,0)
  if continuousSpell then Duel.SendtoGrave(continuousSpell,REASON_EFFECT) end
`);

  const p1DeckIds = CARDS
    .filter(card => card.kind === 'monster' && card.mtype === 'normal')
    .flatMap(card => {
      try { return [{ id: card.id, code: codeFor(card.id) }]; }
      catch { return []; }
    })
    .slice(0, 20)
    .map(card => card.id);
  assert.equal(p1DeckIds.length, 20, 'the fixture needs twenty data-backed Normal Monsters');
  const p0DeckIds = Array(20).fill(blueEyes);
  const seed: [string, string, string, string] = ['2026112601', '62966332', '397', '401'];
  const random = seededRandom(Number(BigInt(seed[0]) & 0xffffffffn));
  shuffleCodes(p0DeckIds, codeFor, random);
  const expectedP1Order = shuffleCodes(p1DeckIds, codeFor, random);
  const expectedNewTopAfterThreeDiscards = expectedP1Order[3];

  const core = await createCore({ sync: true });
  const rejected: string[] = [];
  let convulsionSelected = false;
  let probeSelected = false;
  let advancedAfterProbe = false;
  const duel = new OcgDuel(
    [{ main: p0DeckIds, extra: [] }, { main: p1DeckIds, extra: [] }],
    ['You', 'CPU'],
    async prompt => answerSimplePrompt(prompt, actions => {
      if (!convulsionSelected) {
        const action = actions.find((item): item is Extract<Action, { a: 'act' }> => item.a === 'act' && item.card.def.name === 'Convulsion of Nature');
        if (action) { convulsionSelected = true; return action; }
      }
      if (!probeSelected) {
        const action = actions.find((item): item is Extract<Action, { a: 'act' }> => item.a === 'act' && item.card.def.name === 'Dark Hole');
        if (action) { probeSelected = true; return action; }
      }
      if (probeSelected && !advancedAfterProbe) {
        const endPhase = actions.find((item): item is Extract<Action, { a: 'phase' }> => item.a === 'phase' && item.to === 'EP');
        if (endPhase) { advancedAfterProbe = true; return endPhase; }
      }
      return SURRENDER;
    }),
    () => {}, 8000, 0, 0,
  );
  const messages = observeMessages(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [convulsion, probeSpell], monsters: [], traps: [], opponentMonsters: [], extra: [],
    }, 0, makeNetwork(seed));

    const reverseIndexes = messages
      .map((message, index) => message.type === OcgMessageType.REVERSE_DECK ? index : -1)
      .filter(index => index >= 0);
    const offsetIndex = messages.findIndex(message => message.type === OcgMessageType.DECK_TOP
      && message.player === 1 && message.count === 3);
    const offsetMessage = messages[offsetIndex];
    const convulsionLeaveIndex = messages.findIndex(message => message.type === OcgMessageType.MOVE
      && message.card === convulsionCode
      && message.from.location === OcgLocation.SZONE
      && message.to.location === OcgLocation.GRAVE);
    const deckMoves = messages
      .map((message, index) => ({ message, index }))
      .filter(item => item.message.type === OcgMessageType.MOVE
        && item.message.from.location === OcgLocation.DECK
        && item.message.to.location === OcgLocation.GRAVE);
    assert.equal(rejected.length, 0, 'all Core prompts must accept their answers');

    assert.ok(convulsionSelected && probeSelected, 'both real activation prompts must be reached');
    assert.ok(advancedAfterProbe, 'the human driver must advance to End Phase once so Core can complete the next field adjustment');
    assert.ok(convulsionLeaveIndex >= 0, 'the fixture must send Convulsion of Nature itself from SZONE to the Graveyard');
    assert.ok(offsetMessage, 'DiscardDeck must publish the card at offset three from the old Deck top');
    assert.equal(offsetMessage.code, expectedNewTopAfterThreeDiscards,
      'count=3 must identify the fourth card from the old top, which becomes top after three removals');
    assert.equal(offsetMessage.position, OcgPosition.FACEDOWN_DEFENSE,
      'the reversed Deck exposes identity without changing the card physical position');
    assert.equal(deckMoves.length, 3, 'the fixture must move exactly three cards from Deck to Graveyard');
    assert.ok(offsetIndex < deckMoves[0].index, 'DECK_TOP must arrive before the MOVE batch that shifts it to the top');
    assert.ok(reverseIndexes.length >= 2,
      'Core must publish reversal-on and reversal-off markers; message order: '
      + messages.map(message => OcgMessageType[message.type] ?? String(message.type)).join(' > ')
      + '; MOVE trace=' + JSON.stringify(messages.filter(message => message.type === OcgMessageType.MOVE)
        .map(message => ({ card: message.card, from: message.from, to: message.to }))));
    assert.ok(offsetIndex > reverseIndexes[0], 'the non-zero update must follow the reversal-on marker');

    const reverseOffIndex = reverseIndexes[reverseIndexes.length - 1];
    assert.ok(reverseOffIndex > deckMoves[deckMoves.length - 1].index,
      'the reversal-off marker must follow the Deck removals');
    assert.equal(messages.slice(reverseOffIndex + 1).some(message => message.type === OcgMessageType.DECK_TOP), false,
      'when reversal ends and the next physical top is facedown, no stale public identity is re-announced');
  } finally {
    duel.stop();
  }
});

test('ReverseInDeck reveals one face-up Deck-top without reversing the Deck; DRAW and shuffle end that disclosure', { timeout: 30000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const probeSpell = id('Dark Hole');
  const probeCode = codeFor(probeSpell);
  const scriptName = 'c' + probeCode + '.lua';
  assert.ok(bundle.scripts[scriptName], 'the test fixture must replace an existing, data-backed Spell script');
  bundle.scripts[scriptName] = fixtureSpell(`
  local topGroup=Duel.GetDecktopGroup(1-tp,1)
  local topCard=topGroup:GetFirst()
  if not topCard then return end
  topCard:ReverseInDeck()
  Duel.Draw(1-tp,1,REASON_EFFECT)
  Duel.ShuffleDeck(1-tp)
`);

  const blueEyes = id('Blue-Eyes White Dragon');
  const p1DeckIds = CARDS
    .filter(card => card.kind === 'monster' && card.mtype === 'normal')
    .flatMap(card => {
      try { return [{ id: card.id, code: codeFor(card.id) }]; }
      catch { return []; }
    })
    .slice(0, 20)
    .map(card => card.id);
  assert.equal(p1DeckIds.length, 20, 'the fixture needs twenty data-backed Normal Monsters');
  const p0DeckIds = Array(20).fill(blueEyes);
  const seed: [string, string, string, string] = ['2026112602', '62966332', '397', '401'];
  const random = seededRandom(Number(BigInt(seed[0]) & 0xffffffffn));
  shuffleCodes(p0DeckIds, codeFor, random);
  const expectedTopCode = shuffleCodes(p1DeckIds, codeFor, random).at(-1);

  const core = await createCore({ sync: true });
  const rejected: string[] = [];
  let probeSelected = false;
  const duel = new OcgDuel(
    [{ main: p0DeckIds, extra: [] }, { main: p1DeckIds, extra: [] }],
    ['You', 'CPU'],
    async prompt => answerSimplePrompt(prompt, actions => {
      if (!probeSelected) {
        const action = actions.find((item): item is Extract<Action, { a: 'act' }> => item.a === 'act' && item.card.def.name === 'Dark Hole');
        if (action) { probeSelected = true; return action; }
      }
      return SURRENDER;
    }),
    () => {}, 8000, 0, 0,
  );
  const messages = observeMessages(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);

  try {
    await duel.run(core, bundle, {
      hand: [probeSpell], monsters: [], traps: [], opponentMonsters: [], extra: [],
    }, 0, makeNetwork(seed));

    const deckTopIndex = messages.findIndex(message => message.type === OcgMessageType.DECK_TOP && message.player === 1);
    const deckTop = messages[deckTopIndex];
    const drawIndex = messages.findIndex((message, index) => index > deckTopIndex
      && message.type === OcgMessageType.DRAW && message.player === 1);
    const draw = messages[drawIndex];
    const shuffleIndex = messages.findIndex((message, index) => index > drawIndex
      && message.type === OcgMessageType.SHUFFLE_DECK && message.player === 1);

    assert.equal(rejected.length, 0, 'all Core prompts must accept their answers');
    assert.ok(probeSelected, 'the test Spell must be activated through the live Main Phase prompt');
    assert.ok(deckTopIndex >= 0, 'ReverseInDeck on the actual top card must publish DECK_TOP');
    assert.equal(deckTop.count, 0, 'the individually exposed card is the current top card');
    assert.equal(deckTop.code, expectedTopCode, 'DECK_TOP must identify the card selected from the actual shuffled Deck top');
    assert.equal(deckTop.position, OcgPosition.FACEUP_DEFENSE,
      'ReverseInDeck must publish the individually face-up physical position');
    assert.equal(messages.some(message => message.type === OcgMessageType.REVERSE_DECK), false,
      'a single ReverseInDeck card must not be confused with whole-Deck reversal');
    assert.ok(drawIndex > deckTopIndex, 'the exposed card must be drawn after its DECK_TOP announcement');
    assert.equal(draw.drawn.length, 1);
    assert.equal(draw.drawn[0].code, deckTop.code, 'DRAW must carry the same physical card that was just exposed');
    assert.ok(shuffleIndex > drawIndex, 'the test must shuffle after the exposed card leaves the Deck');
    assert.equal(messages.slice(drawIndex + 1).some(message => message.type === OcgMessageType.DECK_TOP && message.player === 1), false,
      'after the face-up top card is drawn, its old identity must not survive as the next Deck top');
    assert.equal(messages.slice(shuffleIndex + 1).some(message => message.type === OcgMessageType.DECK_TOP && message.player === 1), false,
      'shuffling the remaining facedown Deck must not re-announce the card that has left it');
  } finally {
    duel.stop();
  }
});
