import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  OcgLocation, OcgMessageType, OcgProcessResult, OcgQueryFlags,
  type OcgCoreSync, type OcgMessage, type OcgResponse,
} from 'ocgcore-wasm';
import { openDuel } from '../../src/ocgcore/session';
import { OcgDuel } from '../../src/ocgcore/duel';
import type { Bundle } from '../../src/ocgcore/data';

type Step = { status: OcgProcessResult; messages: OcgMessage[] };
type FakeOptions = {
  steps?: Step[];
  repeatStatus?: OcgProcessResult;
  loadScript?: (name: string) => boolean;
  onStart?: (error: (type: number, message: string) => void) => void;
  respondError?: Error;
  queryError?: Error;
  destroyError?: Error;
};

const fixtureBundle: Bundle = {
  cards: [{ id: '1', alias: '0', setcode: '0', type: '1', level: '1', attribute: '1', race: '1',
    atk: '0', def: '0', name: 'Test Card', desc: '' }],
  scripts: { 'constant.lua': '-- constants', 'utility.lua': '-- utility' },
};
const prompt = () => ({ type: OcgMessageType.SELECT_IDLECMD, player: 0 }) as OcgMessage;
const message = (type: OcgMessageType) => ({ type }) as OcgMessage;

function fakeCore(options: FakeOptions = {}) {
  let active: Step | undefined;
  let cursor = 0;
  let errorHandler: ((type: number, message: string) => void) | undefined;
  const state = { destroyCalls: 0, processCalls: 0, responseCalls: 0, queryCalls: 0, locationFlags: 0 };
  const core = {
    createDuel: (config: { errorHandler: (type: number, message: string) => void }) => {
      errorHandler = config.errorHandler;
      return 1;
    },
    loadScript: (_handle: number, name: string) => options.loadScript?.(name) ?? true,
    duelNewCard: () => undefined,
    startDuel: () => options.onStart?.(errorHandler!),
    duelProcess: () => {
      state.processCalls++;
      const step = options.steps?.[cursor++];
      if (step) { active = step; return step.status; }
      active = undefined;
      return options.repeatStatus ?? OcgProcessResult.END;
    },
    duelGetMessage: () => active?.messages ?? [],
    duelSetResponse: () => {
      state.responseCalls++;
      if (options.respondError) throw options.respondError;
    },
    duelQueryField: () => {
      state.queryCalls++;
      if (options.queryError) throw options.queryError;
      return { players: [{ deck_size: 0 }, { deck_size: 0 }] };
    },
    duelQuery: () => null,
    duelQueryLocation: (_handle: number, query: { flags: number }) => { state.locationFlags = query.flags; return []; },
    destroyDuel: () => {
      state.destroyCalls++;
      if (options.destroyError) throw options.destroyError;
    },
  } as unknown as OcgCoreSync;
  return { core, state };
}

const open = (options: FakeOptions = {}) => {
  const fake = fakeCore(options);
  const session = openDuel(fake.core, fixtureBundle, [[], []], [[], []], 8000, [1n, 2n, 3n, 4n]);
  return { ...fake, session };
};

test('close is idempotent and all native queries reject a closed handle', () => {
  const { session, state } = open();
  session.close();
  session.close();
  assert.equal(state.destroyCalls, 1);
  assert.throws(() => session.advance(), /closed/i);
  assert.throws(() => session.field(), /closed/i);
  assert.throws(() => session.cards(0, OcgLocation.DECK), /closed/i);
  assert.throws(() => session.moveReason({ controller: 0, location: OcgLocation.MZONE, sequence: 0 }, 1), /closed/i);
});

test('the response state machine blocks duplicate advances and preserves the prompt across RETRY', () => {
  const { session, state } = open({ steps: [
    { status: OcgProcessResult.WAITING, messages: [prompt()] },
    { status: OcgProcessResult.WAITING, messages: [message(OcgMessageType.RETRY)] },
    { status: OcgProcessResult.WAITING, messages: [prompt()] },
    { status: OcgProcessResult.END, messages: [message(OcgMessageType.WIN)] },
  ] });
  const first = session.advance();
  assert.equal(first.prompt?.type, OcgMessageType.SELECT_IDLECMD);
  assert.throws(() => session.advance(), /waiting for input/i);
  session.respond({} as OcgResponse);
  const retry = session.advance();
  assert.equal(retry.retry, true);
  assert.equal(retry.prompt, first.prompt);
  session.respond({} as OcgResponse);
  const second = session.advance();
  assert.equal(second.prompt?.type, OcgMessageType.SELECT_IDLECMD);
  session.respond({} as OcgResponse);
  const ended = session.advance();
  assert.equal(ended.ended, true);
  assert.throws(() => session.advance(), /ended/i);
  assert.throws(() => session.respond({} as OcgResponse), /pending/i);
  // Read-only inspection remains available after END until the owner closes the handle.
  assert.deepEqual(session.field(), { players: [{ deck_size: 0 }, { deck_size: 0 }] });
  session.close();
  assert.equal(state.destroyCalls, 1);
  assert.equal(state.responseCalls, 3);
});

test('an invalid WAITING state aborts and destroys the native duel', () => {
  const { session, state } = open({ steps: [{ status: OcgProcessResult.WAITING, messages: [] }] });
  assert.throws(() => session.advance(), /without a player prompt/i);
  assert.equal(state.destroyCalls, 1);
  assert.throws(() => session.field(), /closed/i);
});

test('the process step limit aborts and releases the native handle', () => {
  const { session, state } = open({ repeatStatus: 999 as OcgProcessResult });
  assert.throws(() => session.advance(), /step limit/i);
  assert.equal(state.processCalls, 10000);
  assert.equal(state.destroyCalls, 1);
});

test('a response failure closes the uncertain native session', () => {
  const failure = new Error('response bridge failed');
  const { session, state } = open({
    steps: [{ status: OcgProcessResult.WAITING, messages: [prompt()] }], respondError: failure,
  });
  session.advance();
  assert.throws(() => session.respond({} as OcgResponse), /response bridge failed/i);
  assert.equal(state.destroyCalls, 1);
  assert.throws(() => session.advance(), /closed/i);
});

test('query failures abort and release the native session', () => {
  const { session, state } = open({ queryError: new Error('query bridge failed') });
  assert.throws(() => session.field(), /query bridge failed/i);
  assert.equal(state.destroyCalls, 1);
});

test('initialization failure destroys the native handle exactly once', () => {
  const fake = fakeCore({ loadScript: name => name !== 'constant.lua' });
  assert.throws(() => openDuel(fake.core, fixtureBundle, [[], []], [[], []], 8000, [1n, 2n, 3n, 4n]), /Cannot load constant.lua/);
  assert.equal(fake.state.destroyCalls, 1);
});

test('initialization reports both the original and cleanup failures', () => {
  const fake = fakeCore({ loadScript: () => false, destroyError: new Error('destroy failed') });
  assert.throws(() => openDuel(fake.core, fixtureBundle, [[], []], [[], []], 8000, [1n, 2n, 3n, 4n]), /Cannot load constant.lua.*destroy failed/);
  assert.equal(fake.state.destroyCalls, 1);
});

test('an OCGCore startup callback error is surfaced and releases the handle', () => {
  const fake = fakeCore({ onStart: report => report(1, 'startup callback failed') });
  assert.throws(() => openDuel(fake.core, fixtureBundle, [[], []], [[], []], 8000, [1n, 2n, 3n, 4n]), /startup callback failed/);
  assert.equal(fake.state.destroyCalls, 1);
});

test('an OcgDuel adapter instance cannot start a second native session', async () => {
  const duel = Object.create(OcgDuel.prototype) as OcgDuel;
  Object.defineProperty(duel, 'stopped', { configurable: true, writable: true, value: false });
  Object.defineProperty(duel, 'runStarted', { configurable: true, writable: true, value: true });
  await assert.rejects(duel.run({} as OcgCoreSync, fixtureBundle), /already been started/i);
});


test('location snapshots request counter metadata for authoritative UI reconciliation', () => {
  const { session, state } = open();
  session.cards(0, OcgLocation.MZONE);
  assert.equal((state.locationFlags & OcgQueryFlags.COUNTERS) !== 0, true);
  assert.equal((state.locationFlags & OcgQueryFlags.EQUIP_CARD) !== 0, true);
  assert.equal((state.locationFlags & OcgQueryFlags.TARGET_CARD) !== 0, true);
  session.close();
});
