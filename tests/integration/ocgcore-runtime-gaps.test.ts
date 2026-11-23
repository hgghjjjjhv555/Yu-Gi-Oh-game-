import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { test } from 'node:test';
import createCore, { OcgLocation, OcgMessageType, OcgResponseType } from 'ocgcore-wasm';
import type { Bundle } from '../../src/ocgcore/data';
import { cardCatalog } from '../../src/ocgcore/data';
import { decision } from '../../src/ocgcore/choices';
import { openDuel } from '../../src/ocgcore/session';
import { CARDS } from '../../src/ocgcore/catalog';

const readBundle = (): Bundle => JSON.parse(gunzipSync(readFileSync('assets/ocgcore/duel.json.gz')).toString('utf8'));
const id = (name: string) => {
  const card = CARDS.find(candidate => candidate.name === name);
  assert.ok(card, 'The runtime catalog must contain ' + name + '.');
  return card.id;
};
const blueEyes = () => id('Blue-Eyes White Dragon');
const deck = (card = blueEyes()) => ({ main: Array(20).fill(card), extra: [] as string[] });
const seeded = (a: string, b: string, c: string, d: string) => ({
  seed: [a, b, c, d],
  exchange: async (_message: unknown, _local: boolean, answer: () => Promise<unknown>) => answer(),
});

function observe(duel: object) {
  const trace: { timeline: string[]; prompts: any[]; answers: { prompt: string; response: any }[] } = {
    timeline: [], prompts: [], answers: [],
  };
  const internals = duel as any;
  const originalUpdate = internals.update.bind(duel);
  internals.update = async (message: any) => {
    const name = OcgMessageType[message.type] ?? String(message.type);
    trace.timeline.push('message:' + name);
    return originalUpdate(message);
  };
  const originalAnswer = internals.answer.bind(duel);
  internals.answer = async (message: any) => {
    const name = OcgMessageType[message.type] ?? String(message.type);
    trace.prompts.push(message);
    trace.timeline.push('prompt:' + name);
    const response = await originalAnswer(message);
    trace.answers.push({ prompt: name, response });
    return response;
  };
  return trace;
}

function attachProjectionAudit(duel: object) {
  const internal = duel as any;
  const pendingMoveUids = new Map<number, { controller: number; location: number; sequence: number }>();
  const stats = { snapshots: 0, uidMoveChecks: 0, equipRelationsSeen: 0, targetRelationsSeen: 0 };
  const originalUpdate = internal.update.bind(duel);
  internal.update = async (message: any) => {
    const name = OcgMessageType[message.type] ?? String(message.type);
    if (name === 'MOVE' && message.from && message.to
      && [OcgLocation.MZONE, OcgLocation.SZONE, OcgLocation.GRAVE, OcgLocation.REMOVED].includes(message.to.location)) {
      const moved = internal.lookup(message.from);
      if (moved) pendingMoveUids.set(moved.uid, {
        controller: message.to.controller, location: message.to.location, sequence: message.to.sequence,
      });
    } else if (name === 'REMOVE_CARDS') {
      for (const location of message.cards ?? []) {
        const removed = internal.lookup(location);
        if (removed) pendingMoveUids.delete(removed.uid);
      }
    } else if (['SWAP', 'SHUFFLE_SET_CARD', 'SHUFFLE_HAND', 'SHUFFLE_EXTRA'].includes(name)) {
      pendingMoveUids.clear();
    }
    return originalUpdate(message);
  };

  const originalSync = internal.sync.bind(duel);
  internal.sync = () => {
    originalSync();
    const session = internal.session;
    if (!session) return;
    stats.snapshots++;
    for (const [uid, location] of pendingMoveUids) {
      const projected = internal.lookup(location);
      assert.equal(projected?.uid, uid,
        'Card UID ' + uid + ' must survive MOVE to ' + location.controller + ':' + location.location + ':' + location.sequence);
      stats.uidMoveChecks++;
    }
    pendingMoveUids.clear();

    for (const controller of [0, 1]) {
      for (const location of [OcgLocation.MZONE, OcgLocation.SZONE]) {
        const rows = session.cards(controller, location);
        for (let sequence = 0; sequence < rows.length; sequence++) {
          const row = rows[sequence];
          if (!row) continue;
          const card = internal.lookup({ controller, location, sequence });
          assert.ok(card, 'Projected card is missing at ' + controller + ':' + location + ':' + sequence);
          const equip = row.equipCard
            ? internal.lookup({ controller: row.equipCard.controller, location: row.equipCard.location, sequence: row.equipCard.sequence })
            : undefined;
          assert.equal(card.equipTo, equip && equip !== card ? equip.uid : undefined,
            'Equip UID relation diverged at ' + controller + ':' + location + ':' + sequence);
          if (equip) stats.equipRelationsSeen++;

          const targets = [...new Set((row.targetCards ?? [])
            .map((target: any) => internal.lookup({ controller: target.controller, location: target.location, sequence: target.sequence })?.uid)
            .filter((uid: number | undefined) => uid !== undefined && uid !== card.uid))].sort((a: number, b: number) => a - b);
          const projectedTargets = [...(card.targetedCards ?? [])].sort((a: number, b: number) => a - b);
          assert.deepEqual(projectedTargets, targets,
            'Target UID relations diverged at ' + controller + ':' + location + ':' + sequence);
          if (targets.length) stats.targetRelationsSeen++;
        }
      }
    }
  };
  return stats;
}

test('ANNOUNCE_ATTRIB is emitted by the real Earthshaker Lua script and accepted for both players', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  assert.match(bundle.scripts['c60866277.lua'] ?? '', /Duel\.AnnounceAttribute/,
    'the pinned Earthshaker Lua script must be present in the runtime bundle');
  const earthshaker = id('Earthshaker');
  let activated = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Earthshaker');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') {
      if (prompt.options.at(-1) === 'Confirm') return prompt.options.length - 1;
      const next = prompt.options.findIndex(option => !option.startsWith('✓ '));
      assert.ok(next >= 0, 'the attribute picker must expose an unselected legal attribute');
      return next;
    }
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(prompt.min, 1));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [blueEyes()], opponentMonsters: [id('Battle Ox')],
      traps: [earthshaker], extra: [],
    }, 0, seeded('20261124', '61', '67', '71') as any);
    const prompts = trace.prompts.filter(message => message.type === OcgMessageType.ANNOUNCE_ATTRIB);
    assert.ok(activated, 'Earthshaker must be activated through the duel UI adapter');
    assert.equal(prompts.length, 2, 'both players must be asked for attributes; saw ' + prompts.length);
    assert.deepEqual(prompts.map(message => message.count), [2, 1]);
    assert.deepEqual(prompts.map(message => message.available), [17, 17],
      'the live OCGCore attribute mask must contain both LIGHT and EARTH');
    assert.equal(duel.players.flatMap(player => player.m.filter(Boolean)).length, 1,
      'Earthshaker must destroy the monsters matching the opponent-announced attribute');
    assert.deepEqual(rejected, [], 'the real OCGCore runtime must accept both ANNOUNCE_ATTRIB answers');
  } finally { duel.stop(); }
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

test('ROCK_PAPER_SCISSORS is reached through Transmission Gear Lua inside the live WASM Damage Step', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const fixtureId = id('Earthshaker');
  assert.ok(bundle.scripts['c60866277.lua'], 'the CDB-backed test card must have a script slot');
  bundle.scripts['c60866277.lua'] = TRANSMISSION_GEAR_LUA;
  let gearActivated = false;
  const rejected: string[] = [];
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
  }, () => {}, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [id('Battle Ox')], opponentMonsters: [blueEyes()],
      traps: [fixtureId], extra: [],
    }, 0, seeded('20261124', '73', '79', '83') as any);
    const rpsPrompts = trace.prompts.filter(message => message.type === OcgMessageType.ROCK_PAPER_SCISSORS);
    const damageStepStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const rpsPrompt = trace.timeline.indexOf('prompt:ROCK_PAPER_SCISSORS');
    assert.ok(gearActivated, 'the facedown Trap must activate during battle');
    assert.ok(damageStepStart >= 0, 'the real core must enter the Damage Step');
    assert.ok(rpsPrompts.length >= 1, 'the Lua Duel.RockPaperScissors call must produce a core prompt');
    assert.ok(rpsPrompt > damageStepStart, 'the RPS prompt must occur after Damage Step start');
    assert.equal(duel.players.flatMap(player => player.banished).length, 1,
      'Transmission Gear must remove exactly one battling monster face-down');
    assert.deepEqual(rejected, [], 'OCGCore must accept the live Rock/Paper/Scissors response');
  } finally { duel.stop(); }
});

test('the pinned OCGCore orders simultaneous Sangan and Witch triggers with forced SELECT_CHAIN rather than SORT_CHAIN', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const raigeki = id('Raigeki');
  let activated = false;
  const rejected: string[] = [];
  const triggerOrder: { card: string; link: number }[] = [];
  const duel = new OcgDuel([deck(id('Mystic Tomato')), deck(id('Mystic Tomato'))], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Raigeki');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return true;
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate' && ['Sangan', 'Witch of the Black Forest'].includes(event.card.def.name)) {
      triggerOrder.push({ card: event.card.def.name, link: event.link });
    }
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [raigeki], monsters: [],
      opponentMonsters: [id('Sangan'), id('Witch of the Black Forest')],
      traps: [], extra: [],
    }, 0, seeded('20261124', '89', '97', '101') as any);
    const legacySortPrompts = trace.prompts.filter(message => message.type === OcgMessageType.SORT_CHAIN);
    const simultaneousPrompt = trace.prompts.find(message => message.type === OcgMessageType.SELECT_CHAIN
      && message.forced && message.selects.length === 2);
    assert.ok(activated, 'Raigeki must resolve through the real duel runtime');
    assert.equal(legacySortPrompts.length, 0,
      'the pinned OCGCore must not be reported as emitting legacy SORT_CHAIN when it uses SELECT_CHAIN');
    assert.ok(simultaneousPrompt, 'the real core must expose both simultaneous triggers in one forced SELECT_CHAIN prompt');
    assert.deepEqual(simultaneousPrompt.selects.map((card: any) => card.code).sort((a: number, b: number) => a - b),
      [26202165, 78010363], 'the live SELECT_CHAIN prompt must contain Sangan and Witch');
    assert.equal(triggerOrder.length, 2, 'both simultaneous triggers must activate as real chain links');
    assert.deepEqual(triggerOrder.map(item => item.card).sort(), ['Sangan', 'Witch of the Black Forest'].sort());
    assert.deepEqual(triggerOrder.map(item => item.link).sort((a, b) => a - b), [1, 2]);
    assert.equal(trace.timeline.filter(item => item === 'message:CHAINING').length, 3,
      'Raigeki plus both simultaneous trigger effects must become actual chain links');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Sangan'));
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Witch of the Black Forest'));
    assert.deepEqual(rejected, [], 'the live OCGCore core must accept both forced SELECT_CHAIN trigger activations');
  } finally { duel.stop(); }
});

test('three-link chain pays discard and LP costs, negates the middle activation, and resolves in reverse order', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const potOfGreed = id('Pot of Greed');
  const sevenTools = id('Seven Tools of the Bandit');
  const magicJammer = id('Magic Jammer');
  let activated = false;
  const activationLinks: { card: string; link: number }[] = [];
  const resolutions: { card: string; link: number; negated: boolean }[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (!activated) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Pot of Greed');
        if (action) { activated = true; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') {
      return prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Seven Tools of the Bandit') ?? null;
    }
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'activate') activationLinks.push({ card: event.card.def.name, link: event.link });
    if (event.t === 'resolve') resolutions.push({ card: event.card.def.name, link: event.link, negated: event.negated });
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [potOfGreed], monsters: [], opponentMonsters: [], opponentHand: [blueEyes()],
      traps: [sevenTools], opponentTraps: [magicJammer], extra: [],
    }, 0, seeded('20261124', '103', '107', '109') as any);
    assert.ok(activated);
    assert.deepEqual(activationLinks, [
      { card: 'Pot of Greed', link: 1 },
      { card: 'Magic Jammer', link: 2 },
      { card: 'Seven Tools of the Bandit', link: 3 },
    ], 'all three chain links must form in activation order; prompts=' + trace.prompts.map(m => OcgMessageType[m.type]).join(','));
    assert.deepEqual(resolutions.map(link => [link.card, link.link]), [
      ['Seven Tools of the Bandit', 3], ['Magic Jammer', 2], ['Pot of Greed', 1],
    ]);
    assert.equal(resolutions.find(link => link.card === 'Magic Jammer')?.negated, true);
    assert.equal(duel.players[0].lp, 7000, 'Seven Tools must pay its 1000 LP activation cost');
    assert.equal(duel.players[1].hand.length, 0, 'Magic Jammer must discard the one fixture card from the opponent hand as its activation cost');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Magic Jammer'));
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Seven Tools of the Bandit'));
    assert.equal(duel.players[0].hand.length, 3, 'the one initial turn draw plus Pot of Greed must produce three cards after resolution');
    assert.deepEqual(rejected, [], 'OCGCore must accept the three-link chain and both activation costs');
  } finally { duel.stop(); }
});

test('equip/target UIDs stay synchronized through activation and destruction after every core transition batch', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const pendant = id('Black Pendant');
  const mst = id('Mystical Space Typhoon');
  let stage = 0;
  let blueEyesUid: number | undefined;
  const wire: string[] = [];
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      blueEyesUid ??= duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon')?.uid;
      if (stage === 0) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Black Pendant');
        if (action) { stage = 1; return action; }
      }
      if (stage === 1) {
        const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Mystical Space Typhoon');
        if (action) { stage = 2; return action; }
      }
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'select') {
      const wanted = stage === 1 ? 'Blue-Eyes White Dragon' : 'Black Pendant';
      const target = prompt.cards.find(card => card.def.name === wanted);
      assert.ok(target, 'the effect must present ' + wanted + ' as its target');
      return [target];
    }
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const audit = attachProjectionAudit(duel);
  const internal = duel as any;
  const originalUpdate = internal.update.bind(duel);
  internal.update = async (message: any) => {
    wire.push(OcgMessageType[message.type] ?? String(message.type));
    return originalUpdate(message);
  };
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      hand: [pendant, mst], monsters: [blueEyes()], opponentMonsters: [],
      traps: [], extra: [],
    }, 0, seeded('20261124', '113', '127', '131') as any);
    assert.equal(stage, 2, 'both Equip Spell activation and MST destruction must resolve');
    const monster = duel.players[0].m.find(card => card?.def.name === 'Blue-Eyes White Dragon');
    assert.ok(monster);
    assert.equal(monster.uid, blueEyesUid, 'the equipped monster must keep its UID after the Equip Spell leaves');
    assert.equal(monster.targetedCards, undefined, 'the monster must not retain a reverse target relation after its Equip leaves');
    assert.equal(duel.players[0].gy.some(card => card.def.name === 'Black Pendant'), true);
    assert.ok(wire.includes('BECOME_TARGET') && wire.includes('EQUIP') && wire.includes('MOVE'),
      'the core must send temporary target, Equip and move transitions; saw ' + wire.join(', '));
    assert.ok(audit.snapshots >= 4, 'expected multiple authoritative projection snapshots; got ' + audit.snapshots);
    assert.ok(audit.uidMoveChecks > 0, 'at least one public-zone MOVE must preserve the original Card UID');
    assert.ok(audit.equipRelationsSeen > 0, 'the audit must observe a live Equip UID relation');
    assert.ok(audit.snapshots >= 4, 'every transition snapshot must reconcile the Equip target by UID');
    assert.deepEqual(rejected, [], 'all live target/equip responses must be accepted');
  } finally { duel.stop(); }
});


test('Honest chains as a Quick Effect in the real Damage Step and its battle calculation resolves correctly', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const honest = id('Honest');
  let attacked = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      const attack = prompt.actions.find(item => item.a === 'attack'
        && item.card.def.name === 'Blue-Eyes White Dragon'
        && item.target?.def.name === 'Shining Angel');
      if (attack) { attacked = true; return attack; }
      const battlePhase = prompt.actions.find(item => item.a === 'phase' && item.to === 'BP');
      if (battlePhase) return battlePhase;
      return SURRENDER;
    }
    if (prompt.t === 'chain') return null;
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'select') return prompt.cards.slice(0, Math.max(1, prompt.min));
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    if (prompt.t === 'yesno') return true;
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, readBundle(), {
      // first=1 maps core player 1 to the human; put the human attacker in the opponent* fixture arrays.
      hand: [honest], monsters: [id('Shining Angel')],
      opponentMonsters: [blueEyes()], opponentHand: [],
      traps: [], extra: [],
    }, 1, seeded('20261124', '137', '139', '149') as any);
    const damageStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const selectChainMessages = trace.prompts.filter(message => message.type === OcgMessageType.SELECT_CHAIN);
    const chainPromptTimelineIndexes = trace.timeline
      .map((entry, index) => entry === 'prompt:SELECT_CHAIN' ? index : -1).filter(index => index >= 0);
    const honestPromptIndex = selectChainMessages.findIndex((message, index) =>
      message.selects.some((selection: any) => selection.code === 37742478)
      && (chainPromptTimelineIndexes[index] ?? -1) > damageStart);
    const honestPromptTimelineIndex = honestPromptIndex < 0 ? -1 : chainPromptTimelineIndexes[honestPromptIndex];
    const honestChainIndex = honestPromptTimelineIndex < 0
      ? -1 : trace.timeline.indexOf('message:CHAINING', honestPromptTimelineIndex + 1);
    assert.ok(attacked, 'the human Blue-Eyes must attack the opponent Shining Angel');
    assert.ok(damageStart >= 0, 'the core must enter a real Damage Step');
    assert.ok(honestPromptIndex >= 0, 'a post-DAMAGE_STEP_START SELECT_CHAIN prompt must offer Honest');
    assert.ok(honestChainIndex > honestPromptTimelineIndex,
      'the core must form a chain link after the Damage Step Honest prompt; timeline=' + trace.timeline.join(','));
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Honest'),
      'the opponent Honest must be sent from hand to the Graveyard as its activation cost');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Shining Angel'),
      'the LIGHT monster must survive the boosted damage calculation');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Blue-Eyes White Dragon'),
      'the attacking Blue-Eyes must be destroyed by the boosted battle');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Quick Effect during Damage Step');
  } finally { duel.stop(); }
});;


test('four-link counter-trap chain pays discard and LP costs, negates two activations, and resolves in reverse order', { timeout: 20000 }, async () => {
  const bundle = readBundle();
  const { codeFor } = cardCatalog(bundle);
  const pot = id('Pot of Greed');
  const jammer = id('Magic Jammer');
  const seven = id('Seven Tools of the Bandit');
  const solemn = id('Solemn Judgment');
  const filler = codeFor(blueEyes());
  const core = await createCore({ sync: true });
  const session = openDuel(core, bundle, [Array(20).fill(filler), Array(20).fill(filler)], [[], []], 8000,
    [BigInt('20261124'), 151n, 157n, 163n], {
      hand: [pot], monsters: [], traps: [seven], opponentMonsters: [],
      opponentHand: [blueEyes()], opponentTraps: [jammer, solemn], extra: [], codeFor,
    });
  const messages: any[] = [];
  const prompts: { player: number; type: string; selected: string }[] = [];
  let jammerActivated = false;
  let sevenActivated = false;
  let solemnActivated = false;
  const nameForCode = (code: number) => CARDS.find(card => codeFor(card.id) === code)?.name ?? String(code);
  const chooseNamed = (choices: ReturnType<typeof decision>['choices'], name: string) =>
    choices.find(choice => choice.label.includes(name));

  try {
    let chainEnded = false;
    for (let guard = 0; guard < 80 && !chainEnded; guard++) {
      const next = session.advance();
      messages.push(...next.messages);
      if (next.ended) break;
      chainEnded = next.messages.some(message => message.type === OcgMessageType.CHAIN_END);
      if (chainEnded) break;
      const prompt = next.prompt;
      assert.ok(prompt, 'the live core must either end or provide its next prompt');
      const mapped = decision(prompt, nameForCode, session.describe);
      let response: any;
      let selected = '';

      if (prompt.type === OcgMessageType.SELECT_IDLECMD) {
        const action = chooseNamed(mapped.choices, 'Pot of Greed');
        assert.ok(action, 'player 0 must receive a legal Pot of Greed activation');
        response = action.response;
        selected = action.label;
      } else if (prompt.type === OcgMessageType.SELECT_CHAIN) {
        const wanted = prompt.player === 0 ? 'Seven Tools of the Bandit'
          : !jammerActivated ? 'Magic Jammer' : 'Solemn Judgment';
        const action = chooseNamed(mapped.choices, wanted);
        if (action) {
          response = action.response;
          selected = action.label;
          if (wanted === 'Magic Jammer') jammerActivated = true;
          if (wanted === 'Seven Tools of the Bandit') sevenActivated = true;
          if (wanted === 'Solemn Judgment') solemnActivated = true;
        } else {
          const pass = mapped.choices.find(choice => choice.label === 'Pass');
          assert.ok(pass && !prompt.forced, 'only an optional chain window may be passed; wanted ' + wanted);
          response = pass.response;
          selected = pass.label;
        }
      } else if (mapped.selection) {
        const preferred = mapped.selection.labels.findIndex(label => label.includes('Blue-Eyes White Dragon'));
        const count = Math.max(prompt.min ?? 1, 1);
        const indices = preferred >= 0 ? [preferred] : Array.from({ length: count }, (_value, index) => index);
        assert.ok(mapped.selection.valid(indices), 'the scripted response must satisfy the live selection constraints');
        response = mapped.selection.response(indices);
        selected = indices.map(index => mapped.selection!.labels[index]).join(', ');
      } else {
        const choice = mapped.choices.find(item => item.label === 'Yes') ?? mapped.choices[0];
        assert.ok(choice, 'the runtime prompt must have a supported legal response: ' + OcgMessageType[prompt.type]);
        response = choice.response;
        selected = choice.label;
      }
      prompts.push({ player: prompt.player, type: OcgMessageType[prompt.type] ?? String(prompt.type), selected });
      session.respond(response);
    }

    const chaining = messages.filter(message => message.type === OcgMessageType.CHAINING);
    const solved = messages.filter(message => message.type === OcgMessageType.CHAIN_SOLVED);
    const negated = messages.filter(message => message.type === OcgMessageType.CHAIN_NEGATED);
    const costs = messages.filter(message => message.type === OcgMessageType.PAY_LPCOST);
    const discardedBlueEyes = messages.some(message => message.type === OcgMessageType.MOVE
      && message.card === codeFor(blueEyes()) && message.to?.location === OcgLocation.GRAVE);
    assert.ok(chainEnded, 'the four-link chain must reach CHAIN_END; prompts=' + JSON.stringify(prompts));
    assert.deepEqual(chaining.map(message => nameForCode(message.code)), [
      'Pot of Greed', 'Magic Jammer', 'Seven Tools of the Bandit', 'Solemn Judgment',
    ]);
    assert.deepEqual(solved.map(message => message.chain_size), [4, 3, 2, 1],
      'all four links must finish in reverse activation order');
    assert.deepEqual(negated.map(message => message.chain_size).sort((a: number, b: number) => a - b), [1, 3],
      'Solemn Judgment must negate Seven Tools, then Magic Jammer must negate Pot of Greed');
    assert.deepEqual(costs.map(message => message.amount).sort((a: number, b: number) => a - b), [1000, 4000],
      'Seven Tools must pay 1000 LP and Solemn Judgment must pay half of 8000 LP');
    assert.ok(discardedBlueEyes, 'Magic Jammer must pay its discard cost by moving Blue-Eyes from hand to Graveyard');
    assert.ok(jammerActivated && sevenActivated && solemnActivated, 'all three counter-trap response choices must be exercised');
    assert.deepEqual(prompts.filter(prompt => prompt.type === 'SELECT_CARD').map(prompt => prompt.player), [1],
      'the discard selection must be requested from Magic Jammer controller');
    assert.deepEqual(messages.filter(message => message.type === OcgMessageType.CHAIN_END).length, 1);
  } finally {
    session.close();
  }
});



test('Rush Recklessly boosts the attacker during a real Damage Step and changes the battle result', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const rush = id('Rush Recklessly');
  const { codeFor } = cardCatalog(bundle);
  const rushCode = codeFor(rush);
  const rushLua = bundle.scripts[`c${rushCode}.lua`];
  assert.ok(rushLua, 'the pinned production bundle must include Rush Recklessly Lua');
  assert.ok(rushLua.includes('TIMING_DAMAGE_STEP'), 'Rush Recklessly must advertise Damage Step timing');

  const attacker = id('Battle Ox');
  const defender = id('Gene-Warped Warwolf');
  let attackSelected = false;
  let rushActivated = false;
  let attackerSelected = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      if (rushActivated) return SURRENDER;
      const attack = prompt.actions.find(action => action.a === 'attack'
        && action.card.def.name === 'Battle Ox'
        && action.target?.def.name === 'Gene-Warped Warwolf');
      if (attack) {
        attackSelected = true;
        return attack;
      }
      const battlePhase = prompt.actions.find(action => action.a === 'phase' && action.to === 'BP');
      if (battlePhase) return battlePhase;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      if (!trace.timeline.includes('message:DAMAGE_STEP_START')) return null;
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Rush Recklessly');
      if (action) {
        rushActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Battle Ox');
      if (target) {
        attackerSelected = true;
        return [target];
      }
      return prompt.cards.slice(0, Math.max(prompt.min, 1));
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, () => {}, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [defender], opponentMonsters: [attacker], opponentHand: [rush],
      traps: [], opponentTraps: [], extra: [],
    }, 1, seeded('20261124', '181', '191', '193') as any);

    const damageStepStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const selectChainMessages = trace.prompts.filter(message => message.type === OcgMessageType.SELECT_CHAIN);
    const chainPromptTimelineIndexes = trace.timeline
      .map((entry, index) => entry === 'prompt:SELECT_CHAIN' ? index : -1).filter(index => index >= 0);
    const rushPromptIndex = selectChainMessages.findIndex((message, index) =>
      message.selects.some((selection: any) => selection.code === rushCode)
      && (chainPromptTimelineIndexes[index] ?? -1) > damageStepStart);
    assert.ok(attackSelected, 'Battle Ox must attack Gene-Warped Warwolf');
    assert.ok(damageStepStart >= 0, 'the real OCGCore must enter Damage Step');
    assert.ok(rushPromptIndex >= 0, 'the post-DAMAGE_STEP_START chain window must offer Rush Recklessly');
    assert.ok(rushActivated, 'Rush Recklessly must be activated in the Damage Step');
    assert.ok(attackerSelected, 'Rush Recklessly must target the attacking Battle Ox');
    assert.ok(duel.players[0].m.some(card => card?.def.name === 'Battle Ox'),
      'Battle Ox must survive after its ATK increases from 1700 to 2400');
    assert.ok(duel.players[1].gy.some(card => card.def.name === 'Gene-Warped Warwolf'),
      'the 2000 ATK defender must be destroyed by the boosted attacker');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Rush Recklessly'),
      'the activated Quick-Play Spell must leave the field for the Graveyard');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Damage Step activation and target response');
  } finally { duel.stop(); }
});

test('Shrink uses the pinned Project Ignis Damage Step script to reverse a live battle', { timeout: 20000 }, async () => {
  const { OcgDuel, SURRENDER } = await import('../../src/ocgcore/duel');
  const bundle = readBundle();
  const shrink = id('Shrink');
  const { codeFor } = cardCatalog(bundle);
  const shrinkCode = codeFor(shrink);
  const shrinkLua = bundle.scripts[`c${shrinkCode}.lua`];
  assert.ok(shrinkLua, 'the pinned production bundle must include Shrink Lua');
  assert.ok(shrinkLua.includes('SetHintTiming(TIMING_DAMAGE_STEP)'), 'Shrink must advertise Damage Step timing');
  assert.ok(shrinkLua.includes('EFFECT_FLAG_DAMAGE_STEP'), 'Shrink must carry the Damage Step activation flag');
  assert.ok(shrinkLua.includes('aux.StatChangeDamageStepCondition'), 'Shrink must use the pinned Damage Step condition');
  assert.ok(shrinkLua.includes('EFFECT_SET_BASE_ATTACK'), 'Shrink must apply a base ATK change');

  const attacker = blueEyes();
  const defender = id('Gene-Warped Warwolf');
  let attackSelected = false;
  const humanMainActions: string[] = [];
  let attackEventObserved = false;
  let shrinkActivated = false;
  let attackerSelected = false;
  const rejected: string[] = [];
  const duel = new OcgDuel([deck(), deck()], ['You', 'CPU'], async prompt => {
    if (prompt.t === 'main') {
      humanMainActions.push(`${prompt.phase}: ${prompt.actions.map(action =>
        action.a === 'attack' ? `attack:${action.card.def.name}->${action.target?.def.name ?? 'direct'}`
          : action.a === 'phase' ? `phase:${action.to}` : action.a).join(',')}`);
      if (shrinkActivated) return SURRENDER;
      const attack = prompt.actions.find(action => action.a === 'attack'
        && action.card.def.name === 'Blue-Eyes White Dragon'
        && action.target?.def.name === 'Gene-Warped Warwolf');
      if (attack) {
        attackSelected = true;
        return attack;
      }
      const battlePhase = prompt.actions.find(action => action.a === 'phase' && action.to === 'BP');
      if (battlePhase) return battlePhase;
      return prompt.actions.find(action => action.a === 'phase' && action.to === 'EP') ?? SURRENDER;
    }
    if (prompt.t === 'chain') {
      if (!trace.timeline.includes('message:DAMAGE_STEP_START')) return null;
      const action = prompt.actions.find(item => item.a === 'act' && item.card.def.name === 'Shrink');
      if (action) {
        shrinkActivated = true;
        return action;
      }
      return null;
    }
    if (prompt.t === 'select') {
      const target = prompt.cards.find(card => card.def.name === 'Blue-Eyes White Dragon');
      if (target) {
        attackerSelected = true;
        return [target];
      }
      return prompt.cards.slice(0, Math.max(prompt.min, 1));
    }
    if (prompt.t === 'option') return 0;
    if (prompt.t === 'yesno') return true;
    if (prompt.t === 'zones') return prompt.zones.slice(0, prompt.count).map((_zone, index) => index);
    throw new Error('Unexpected prompt ' + prompt.t);
  }, event => {
    if (event.t === 'attack' && event.attacker.def.name === 'Blue-Eyes White Dragon'
      && event.target?.def.name === 'Gene-Warped Warwolf') attackEventObserved = true;
  }, 8000, 0, 0);
  const trace = observe(duel);
  duel.onRejected = info => rejected.push(info.prompt + '#' + info.attempt);
  const core = await createCore({ sync: true });
  try {
    await duel.run(core, bundle, {
      hand: [], monsters: [defender], opponentMonsters: [attacker], opponentHand: [shrink],
      traps: [], opponentTraps: [], extra: [],
    }, 1, seeded('20261124', '167', '173', '179') as any);

    const damageStepStart = trace.timeline.indexOf('message:DAMAGE_STEP_START');
    const selectChainMessages = trace.prompts.filter(message => message.type === OcgMessageType.SELECT_CHAIN);
    const chainPromptTimelineIndexes = trace.timeline
      .map((entry, index) => entry === 'prompt:SELECT_CHAIN' ? index : -1).filter(index => index >= 0);
    const shrinkPromptIndex = selectChainMessages.findIndex((message, index) =>
      message.selects.some((selection: any) => selection.code === shrinkCode)
      && (chainPromptTimelineIndexes[index] ?? -1) > damageStepStart);
    const boardState = duel.players.map(player =>
      `${player.name}/side${player.side} monsters=[${player.m.filter(Boolean).map(card => card!.def.name).join(',')}], spells=[${player.s.filter(Boolean).map(card => card!.def.name).join(',')}]`).join(' | ');
    const corePromptState = trace.prompts.map(message =>
      `${OcgMessageType[message.type] ?? message.type}:P${message.player}`).join(',');
    assert.ok(attackSelected, 'the human must select the legal Blue-Eyes White Dragon attack on Gene-Warped Warwolf; main actions='
      + humanMainActions.join(' || ') + '; board=' + boardState + '; core prompts=' + corePromptState + '; timeline=' + trace.timeline.join(','));
    assert.ok(damageStepStart >= 0, 'the real OCGCore must enter the Damage Step');
    assert.ok(shrinkPromptIndex >= 0, 'the post-DAMAGE_STEP_START SELECT_CHAIN must offer the real Shrink card');
    assert.ok(shrinkActivated, 'the human attacker must activate the Set Quick-Play Spell');
    assert.ok(attackerSelected, 'Shrink must target the attacking Blue-Eyes White Dragon');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Blue-Eyes White Dragon'),
      'Blue-Eyes reduced to half original ATK must lose the battle and go to the Graveyard');
    assert.ok(duel.players[1].m.some(card => card?.def.name === 'Gene-Warped Warwolf'),
      'Gene-Warped Warwolf must survive after Shrink reverses the battle outcome');
    assert.ok(duel.players[0].gy.some(card => card.def.name === 'Shrink'),
      'the activated Quick-Play Spell must leave the field for the Graveyard');
    assert.deepEqual(rejected, [], 'OCGCore must accept the Damage Step activation and target response');
  } finally { duel.stop(); }
});
