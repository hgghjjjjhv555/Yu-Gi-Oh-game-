import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore from 'ocgcore-wasm';
import type { Bundle } from '../../src/ocgcore/data';
import type { DuelNetwork } from '../../src/multiplayer/lockstep';
import type { UIEvent } from '../../src/engine/duel';
import { cardCatalog } from '../../src/ocgcore/data';
import { CARDS } from '../../src/ocgcore/catalog';

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const id = (name: string) => {
  const card = CARDS.find(candidate => candidate.name === name);
  assert.ok(card, 'The runtime catalog must contain ' + name + '.');
  return card.id;
};
const blueEyes = () => id('Blue-Eyes White Dragon');
const deck = (card = blueEyes()) => ({ main: Array(20).fill(card), extra: [] as string[] });
const seeded = (a: string, b: string, c: string, d: string): DuelNetwork => ({
  seed: [a, b, c, d],
  exchange: async (_message, _local, answer) => answer(),
});

const TRANSMISSION_GEAR_LUA = [
  '--Transmission Gear (Project Ignis CardScripts pinned runtime fixture)',
  'local s,id=GetID()',
  'function s.initial_effect(c)',
  '\tlocal e1=Effect.CreateEffect(c)',
  '\te1:SetType(EFFECT_TYPE_ACTIVATE)',
  '\te1:SetCode(EVENT_PRE_DAMAGE_CALCULATE)',
  '\te1:SetTarget(s.target)',
  '\te1:SetOperation(s.activate)',
  '\tc:RegisterEffect(e1)',
  'end',
  'function s.target(e,tp,eg,ep,ev,re,r,rp,chk)',
  '\tlocal a=Duel.GetAttacker()',
  '\tlocal d=Duel.GetAttackTarget()',
  '\tif chk==0 then',
  '\t\treturn d and a:GetControler()~=d:GetControler()',
  '\t\t\tand a:IsAbleToRemove(a:GetControler(),POS_FACEDOWN,REASON_RULE)',
  '\t\t\tand d:IsAbleToRemove(d:GetControler(),POS_FACEDOWN,REASON_RULE)',
  '\tend',
  'end',
  'function s.activate(e,tp,eg,ep,ev,re,r,rp)',
  '\tlocal a=Duel.GetAttacker()',
  '\tlocal d=Duel.GetAttackTarget()',
  '\tif not a:IsRelateToBattle() or not d:IsRelateToBattle() then return end',
  '\tif a:IsControler(1-tp) then a,d=d,a end',
  '\tlocal res=Duel.RockPaperScissors()',
  '\tif res==tp then',
  '\t\tDuel.Remove(d,POS_FACEDOWN,REASON_RULE)',
  '\telse',
  '\t\tDuel.Remove(a,POS_FACEDOWN,REASON_RULE)',
  '\tend',
  'end',
].join('\n');

test('HAND_RES from live Transmission Gear reaches the duel UI with both Core choices', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const fixtureId = id('Earthshaker');
  assert.ok(bundle.scripts['c60866277.lua'], 'the CDB-backed test card must have a script slot');
  bundle.scripts['c60866277.lua'] = TRANSMISSION_GEAR_LUA;
  let gearActivated = false;
  const rejected: string[] = [];
  const uiEvents: UIEvent[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') return prompt.actions.find(item => item.a === 'phase' && item.to === 'EP') ?? SURRENDER;
    if (prompt.t === 'chain') {
      const gear = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Earthshaker');
      if (gear && !gearActivated) { gearActivated = true; return gear; }
      return null;
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [id('Battle Ox')], opponentMonsters: [blueEyes()],
      traps: [fixtureId], extra: [],
    }, 0, seeded('20261216', '73', '79', '83'));
    const results = uiEvents.filter((event): event is Extract<UIEvent, { t: 'rpsResult' }> => event.t === 'rpsResult');
    assert.ok(gearActivated, 'the facedown Trap must activate during battle');
    assert.ok(results.length >= 1, 'each completed Core Rock/Paper/Scissors round must reach the UI event stream');
    for (const result of results) {
      assert.deepEqual(result.players, [0, 1], 'Core player indices must map to the two duel sides');
      assert.equal(result.choices.length, 2);
      assert.ok(result.choices.every(choice => Number.isInteger(choice) && choice >= 1 && choice <= 3),
        'both actual Core choices must be preserved');
    }
    assert.equal(duel.players.flatMap(player => player.banished).length, 1,
      'Transmission Gear must remove exactly one battling monster face-down');
    assert.deepEqual(rejected, [], 'OCGCore must accept the live Rock/Paper/Scissors response');
  } finally { duel.stop(); }
});

test('PLAYER_HINT add/remove messages preserve both player ranges and the 64-bit description', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const battleOx = id('Battle Ox');
  const battleOxCode = codeFor(battleOx);
  const description = 91001n;

  bundle.scripts['c' + battleOxCode + '.lua'] = [
    'local s,id=GetID()',
    'function s.initial_effect(c)',
    '  local e=Effect.CreateEffect(c)',
    '  e:SetType(EFFECT_TYPE_IGNITION)',
    '  e:SetRange(LOCATION_MZONE)',
    '  e:SetCountLimit(1)',
    '  e:SetOperation(s.add_player_hint)',
    '  c:RegisterEffect(e)',
    'end',
    'function s.add_player_hint(e,tp,eg,ep,ev,re,r,rp)',
    '  local hint=Effect.CreateEffect(e:GetHandler())',
    '  hint:SetType(EFFECT_TYPE_FIELD)',
    '  hint:SetCode(EFFECT_CANNOT_SPECIAL_SUMMON)',
    '  hint:SetProperty(EFFECT_FLAG_FIELD_ONLY+EFFECT_FLAG_PLAYER_TARGET+EFFECT_FLAG_CLIENT_HINT)',
    '  hint:SetDescription(91001)',
    '  hint:SetTargetRange(1,1)',
    '  hint:SetReset(RESET_CHAIN)',
    '  Duel.RegisterEffect(hint,tp)',
    'end',
  ].join('\n');

  let activated = false;
  const rejected: string[] = [];
  const uiEvents: UIEvent[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Battle Ox');
      if (action) { activated = true; return action; }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => { uiEvents.push(event); }, 8000, 0, 0);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [battleOx], traps: [], opponentMonsters: [], opponentTraps: [], extra: [],
    }, 0, seeded('20261216', '353', '359', '367'));

    const hints = uiEvents.filter((event): event is Extract<UIEvent, { t: 'playerHint' }> => event.t === 'playerHint');
    assert.ok(activated, 'the Battle Ox ignition effect must register a real field player-hint effect');
    assert.equal(hints.length, 4, 'both target players must receive one ADD and one REMOVE UI event');
    assert.deepEqual(hints.map(event => ({
      player: event.player, descriptionId: event.descriptionId, active: event.active,
    })), [
      { player: 0, descriptionId: description, active: true },
      { player: 1, descriptionId: description, active: true },
      { player: 0, descriptionId: description, active: false },
      { player: 1, descriptionId: description, active: false },
    ], 'UI events must preserve target player, full 64-bit description and add/remove lifecycle');
    assert.deepEqual(rejected, [], 'OCGCore must accept the real PLAYER_HINT fixture and all responses');
  } finally {
    duel.stop();
  }
});
