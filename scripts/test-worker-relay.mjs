import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { finalizeEvent, generateSecretKey, verifyEvent } from 'nostr-tools/pure';

const root = process.cwd();
const origin = 'http://127.0.0.1:8788';
const relayUrl = origin + '/relay';
const reportPath = resolve(root, 'reports/worker-relay-integration.json');
const appUrl = 'http://127.0.0.1:4179/tests/browser/trystero-peer.html';
const privateAppUrl = 'http://127.0.0.1:4179/tests/browser/private-room-peer.html';
const vite = resolve(root, 'node_modules/vite/bin/vite.js');
const wrangler = resolve(root, 'node_modules/wrangler/bin/wrangler.js');

function createSocket() {
  if (typeof WebSocket !== 'function') throw new Error('Node 24 WebSocket is unavailable.');
  const socket = new WebSocket(relayUrl);
  const messages = [];
  const waiters = [];

  socket.addEventListener('message', event => {
    let message;
    try { message = JSON.parse(String(event.data)); }
    catch { return; }
    const index = waiters.findIndex(waiter => waiter.predicate(message));
    if (index >= 0) {
      const [waiter] = waiters.splice(index, 1);
      clearTimeout(waiter.timer);
      waiter.resolve(message);
    } else messages.push(message);
  });

  const opened = new Promise((resolveOpen, rejectOpen) => {
    socket.addEventListener('open', resolveOpen, { once: true });
    socket.addEventListener('error', () => rejectOpen(new Error('Local Worker WebSocket connection failed.')), { once: true });
  });

  return {
    socket,
    opened,
    send(message) {
      if (socket.readyState !== WebSocket.OPEN) throw new Error('Cannot send on a non-open relay socket.');
      socket.send(JSON.stringify(message));
    },
    next(predicate, timeoutMs = 5000) {
      const index = messages.findIndex(predicate);
      if (index >= 0) return Promise.resolve(messages.splice(index, 1)[0]);
      return new Promise((resolveMessage, rejectMessage) => {
        const waiter = {
          predicate,
          resolve: resolveMessage,
          timer: setTimeout(() => {
            const position = waiters.indexOf(waiter);
            if (position >= 0) waiters.splice(position, 1);
            rejectMessage(new Error('Timed out waiting for a local relay message.'));
          }, timeoutMs),
        };
        waiters.push(waiter);
      });
    },
    has(predicate) { return messages.some(predicate); },
    close() { if (socket.readyState < WebSocket.CLOSING) socket.close(1000, 'test complete'); },
  };
}

async function waitForRelay(server, output) {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error('Wrangler exited before the local relay became ready:\n' + output());
    try {
      const response = await fetch(relayUrl);
      if (response.ok) {
        const info = await response.json();
        assert.ok(info.supported_nips?.includes(1), 'the local Worker exposes NIP-01 relay information');
        return;
      }
    } catch { /* The local Worker is still starting. */ }
    await delay(1000);
  }
  throw new Error('The local Worker relay did not become ready:\n' + output());
}

async function waitForVite(server, output) {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite exited before the Trystero fixture became ready:\\n' + output());
    try {
      const response = await fetch(appUrl);
      if (response.ok) return;
    } catch { /* Vite is still starting. */ }
    await delay(1000);
  }
  throw new Error('The Trystero browser fixture did not become ready:\\n' + output());
}

async function instrumentRtc(context) {
  await context.addInitScript(() => {
    const NativePeerConnection = window.RTCPeerConnection;
    if (typeof NativePeerConnection !== 'function') return;
    const records = [];
    Object.defineProperty(window, '__rtcTelemetry', { value: records, configurable: false });
    window.RTCPeerConnection = class InstrumentedPeerConnection extends NativePeerConnection {
      constructor(...args) {
        super(...args);
        const record = { peerConnection: this, ice: [], connection: [], gathering: [] };
        const capture = (key, value) => {
          if (!record[key].includes(value)) record[key].push(value);
        };
        const update = () => {
          capture('ice', this.iceConnectionState);
          capture('connection', this.connectionState);
          capture('gathering', this.iceGatheringState);
        };
        update();
        this.addEventListener('iceconnectionstatechange', update);
        this.addEventListener('connectionstatechange', update);
        this.addEventListener('icegatheringstatechange', update);
        records.push(record);
      }
    };
    window.__readRtcTelemetry = async () => Promise.all(records.map(async record => {
      let selectedPairs = [];
      try {
        const stats = await record.peerConnection.getStats();
        selectedPairs = [...stats.values()]
          .filter(item => item.type === 'candidate-pair' && item.state === 'succeeded'
            && (item.selected === true || item.nominated === true))
          .map(item => {
            const local = stats.get(item.localCandidateId);
            const remote = stats.get(item.remoteCandidateId);
            return {
              localCandidateType: local?.candidateType ?? null,
              remoteCandidateType: remote?.candidateType ?? null,
              state: item.state,
              selected: item.selected === true,
            };
          });
      } catch { /* A peer may already be closed while the report is collected. */ }
      return {
        ice: [...record.ice],
        connection: [...record.connection],
        gathering: [...record.gathering],
        currentIceConnectionState: record.peerConnection.iceConnectionState,
        currentConnectionState: record.peerConnection.connectionState,
        signalingState: record.peerConnection.signalingState,
        selectedPairs,
      };
    }));
  });
}

async function run() {
  await mkdir(resolve(root, 'reports'), { recursive: true });
  let output = '';
  const server = spawn(process.execPath, [
    wrangler, 'dev', '--config', 'wrangler.relay-test.jsonc', '--local',
    '--ip', '127.0.0.1', '--port', '8788', '--log-level', 'info',
    '--persist-to', resolve(root, '.wrangler/relay-integration-state'),
  ], {
    cwd: root,
    env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { output = (output + chunk.toString()).slice(-16000); });
  server.stderr.on('data', chunk => { output = (output + chunk.toString()).slice(-16000); });

  const sockets = [];
  let viteServer;
  let turnGuardServer;
  let turnGuardOutput = '';
  let viteOutput = '';
  let browser;
  const contexts = [];
  const report = {
    title: 'Local Worker Relay + Trystero WebRTC + PrivateRoom/Lockstep integration',
    status: 'running',
    endpoint: relayUrl,
    runtime: 'Wrangler local workerd + real Durable Object + Node WebSocket + Trystero + Chromium WebRTC + PrivateRoom/Lockstep clients',
    checks: [],
    boundaries: [
      'Uses isolated local Wrangler configurations with a local Durable Object and local relay rate-limit binding; a separate TURN guard worker uses fake non-valid placeholder credentials and deliberately omits TURN_RATE_LIMITER to prove fail-closed behavior before any provider call.',
      'No production D1, production Durable Object namespace, production TURN credentials, public relay, or external signaling service is used.',
      'This proves the Worker relay WebSocket route, ephemeral NIP-01 fan-out, local /turn fallback and fail-closed guard, Trystero signaling, local browser WebRTC data channels, a complete real OCGCore WASM duel, a real mid-duel peer departure abort, and injected fatal peer-error callback handling.',
      'Both Trystero peers use only the local relay and an empty ICE-server list; this does not prove public-Internet NAT traversal, TURN service, or production Cloudflare deployment. The OCGCore duel uses the pinned real WASM engine and duel.json.gz; it is not a mocked engine.',
    ],
  };

  const check = (name, condition, detail) => {
    report.checks.push({ name, passed: !!condition, ...(detail ? { detail } : {}) });
    assert.ok(condition, name + (detail ? ': ' + detail : ''));
  };

  try {
    await waitForRelay(server, () => output);

    const turnFallback = await fetch(origin + '/turn', { cache: 'no-store' });
    const turnFallbackBody = await turnFallback.json();
    check('Local Worker /turn without configured credentials returns an empty no-store ICE list',
      turnFallback.status === 200
        && Array.isArray(turnFallbackBody)
        && turnFallbackBody.length === 0
        && turnFallback.headers.get('cache-control') === 'no-store');

    const turnMethod = await fetch(origin + '/turn', { method: 'POST' });
    check('Local Worker /turn rejects non-GET methods and advertises Allow: GET',
      turnMethod.status === 405 && turnMethod.headers.get('allow') === 'GET'
        && turnMethod.headers.get('cache-control') === 'no-store');

    turnGuardServer = spawn(process.execPath, [
      wrangler, 'dev', '--config', 'wrangler.turn-guard-test.jsonc', '--local',
      '--ip', '127.0.0.1', '--port', '8789', '--log-level', 'info',
      '--persist-to', resolve(root, '.wrangler/turn-guard-integration-state'),
    ], {
      cwd: root,
      env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    turnGuardServer.stdout.on('data', chunk => { turnGuardOutput = (turnGuardOutput + chunk.toString()).slice(-8000); });
    turnGuardServer.stderr.on('data', chunk => { turnGuardOutput = (turnGuardOutput + chunk.toString()).slice(-8000); });
    let turnGuardResponse;
    for (let attempt = 0; attempt < 30; attempt++) {
      if (turnGuardServer.exitCode !== null) throw new Error('TURN guard Worker exited early:\n' + turnGuardOutput);
      try {
        const response = await fetch('http://127.0.0.1:8789/turn', { cache: 'no-store' });
        if (response.status === 503) { turnGuardResponse = response; break; }
      } catch { /* Wrangler is starting. */ }
      await delay(500);
    }
    if (!turnGuardResponse) throw new Error('TURN guard Worker did not reach its fail-closed response:\n' + turnGuardOutput);
    const turnGuardBody = await turnGuardResponse.json();
    check('Worker fails closed before provider access when TURN credentials exist but the rate-limit binding is absent',
      turnGuardBody?.error === 'TURN rate limiting is unavailable'
        && turnGuardResponse.headers.get('cache-control') === 'no-store');

    const publisher = createSocket();
    const subscriber = createSocket();
    const unrelated = createSocket();
    sockets.push(publisher, subscriber, unrelated);
    await Promise.all(sockets.map(client => client.opened));

    subscriber.send(['REQ', 'game-events', { '#t': ['duelorigins-relay-integration'] }]);
    unrelated.send(['REQ', 'other-events', { '#t': ['duelorigins-other-topic'] }]);
    await Promise.all([
      subscriber.next(message => message[0] === 'EOSE' && message[1] === 'game-events'),
      unrelated.next(message => message[0] === 'EOSE' && message[1] === 'other-events'),
    ]);
    check('Two real WebSocket clients establish independent NIP-01 subscriptions', true);

    const secret = generateSecretKey();
    const event = finalizeEvent({
      kind: 20001,
      created_at: Math.floor(Date.now() / 1000),
      tags: [['t', 'duelorigins-relay-integration']],
      content: 'local signed relay integration probe',
    }, secret);
    check('Publisher creates a valid signed ephemeral Nostr event', verifyEvent(event));

    publisher.send(['EVENT', event]);
    const [ack, forwarded] = await Promise.all([
      publisher.next(message => message[0] === 'OK' && message[1] === event.id),
      subscriber.next(message => message[0] === 'EVENT' && message[1] === 'game-events' && message[2]?.id === event.id),
    ]);
    check('Worker acknowledges the signed ephemeral event', ack[2] === true, ack[3] ?? '');
    check('Durable Object fans the event out to the matching live subscription',
      forwarded[2]?.id === event.id && forwarded[2]?.sig === event.sig);
    await delay(100);
    check('A non-matching subscription does not receive the event',
      !unrelated.has(message => message[0] === 'EVENT' && message[2]?.id === event.id));

    const rejectedEvent = { ...event, kind: 1, content: 'non-ephemeral event must be rejected' };
    publisher.send(['EVENT', rejectedEvent]);
    const rejected = await publisher.next(message => message[0] === 'OK' && message[1] === rejectedEvent.id);
    check('Worker rejects non-ephemeral events instead of broadcasting them', rejected[2] === false);


    viteServer = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', '4179', '--strictPort'], {
      cwd: root,
      env: { ...process.env, CI: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    viteServer.stdout.on('data', chunk => { viteOutput = (viteOutput + chunk.toString()).slice(-12000); });
    viteServer.stderr.on('data', chunk => { viteOutput = (viteOutput + chunk.toString()).slice(-12000); });
    await waitForVite(viteServer, () => viteOutput);

    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-features=WebRtcHideLocalIpsWithMdns'],
    });
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();
    await Promise.all([instrumentRtc(contextA), instrumentRtc(contextB)]);
    contexts.push(contextA, contextB);
    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();
    pageA.setDefaultTimeout(30000);
    pageB.setDefaultTimeout(30000);
    const websocketUrls = [];
    pageA.on('websocket', socket => websocketUrls.push(socket.url()));
    pageB.on('websocket', socket => websocketUrls.push(socket.url()));
    const pageErrors = [];
    pageA.on('pageerror', error => pageErrors.push('A: ' + error.message));
    pageB.on('pageerror', error => pageErrors.push('B: ' + error.message));

    await Promise.all([
      pageA.goto(appUrl, { waitUntil: 'domcontentloaded' }),
      pageB.goto(appUrl, { waitUntil: 'domcontentloaded' }),
    ]);
    await Promise.all([
      pageA.waitForFunction(() => !!window.__relayTest, null, { timeout: 15000 }),
      pageB.waitForFunction(() => !!window.__relayTest, null, { timeout: 15000 }),
    ]);
    await Promise.all([
      pageA.waitForFunction(() => window.__relayTest.peers.length === 1, null, { timeout: 30000 }),
      pageB.waitForFunction(() => window.__relayTest.peers.length === 1, null, { timeout: 30000 }),
    ]);
    check('Two real Trystero browser peers discover each other through the local Worker relay',
      true, 'peer counts=' + await pageA.evaluate(() => window.__relayTest.peers.length) + '/' + await pageB.evaluate(() => window.__relayTest.peers.length));

    await pageA.evaluate(() => window.__sendProbe({ id: 'probe-a-to-b', value: 'real-data-channel' }));
    await pageB.waitForFunction(() => window.__relayTest.messages.some(item => item.value?.id === 'probe-a-to-b'),
      null, { timeout: 30000 });
    const receivedByB = await pageB.evaluate(() => window.__relayTest.messages.find(item => item.value?.id === 'probe-a-to-b'));
    check('Trystero delivers application data from peer A to peer B over its WebRTC data channel',
      receivedByB?.value?.value === 'real-data-channel');

    await pageB.evaluate(() => window.__sendProbe({ id: 'probe-b-to-a', value: 'reverse-channel' }));
    await pageA.waitForFunction(() => window.__relayTest.messages.some(item => item.value?.id === 'probe-b-to-a'),
      null, { timeout: 30000 });
    const receivedByA = await pageA.evaluate(() => window.__relayTest.messages.find(item => item.value?.id === 'probe-b-to-a'));
    check('Trystero delivers application data in the reverse direction over the same peer session',
      receivedByA?.value?.value === 'reverse-channel');

    await pageB.evaluate(() => window.__leaveProbe());
    await pageA.waitForFunction(() => window.__relayTest.left.length === 1, null, { timeout: 15000 });
    check('Peer departure is observed by the remaining Trystero client',
      await pageA.evaluate(() => window.__relayTest.left.length === 1));
    const relaySockets = websocketUrls.filter(url => url === 'ws://127.0.0.1:8788/relay');
    const allowedLocalSockets = websocketUrls.every(url =>
      url === 'ws://127.0.0.1:8788/relay' || url.startsWith('ws://127.0.0.1:4179/'));
    check('Trystero signaling uses only the isolated local relay (Vite HMR is separately allowed)',
      relaySockets.length >= 2 && allowedLocalSockets, websocketUrls.join(', '));
    const trysteroErrors = await Promise.all([
      pageA.evaluate(() => window.__relayTest.errors),
      pageB.evaluate(() => window.__relayTest.errors),
    ]);
    check('Both Trystero peers report no internal transport errors',
      trysteroErrors.every(errors => errors.length === 0), JSON.stringify(trysteroErrors));
    check('Both Trystero browser peers complete without uncaught page errors', pageErrors.length === 0, pageErrors.join(' | '));

    const privateContextA = await browser.newContext();
    const privateContextB = await browser.newContext();
    await Promise.all([instrumentRtc(privateContextA), instrumentRtc(privateContextB)]);
    contexts.push(privateContextA, privateContextB);
    const privatePageA = await privateContextA.newPage();
    const privatePageB = await privateContextB.newPage();
    privatePageA.setDefaultTimeout(30000);
    privatePageB.setDefaultTimeout(30000);
    privatePageA.on('websocket', socket => websocketUrls.push(socket.url()));
    privatePageB.on('websocket', socket => websocketUrls.push(socket.url()));
    privatePageA.on('pageerror', error => pageErrors.push('PrivateRoom A: ' + error.message));
    privatePageB.on('pageerror', error => pageErrors.push('PrivateRoom B: ' + error.message));
    const roomCode = 'ABCDEFGH2345';
    await Promise.all([
      privatePageA.goto(privateAppUrl + '?host=1&code=' + roomCode, { waitUntil: 'domcontentloaded' }),
      privatePageB.goto(privateAppUrl + '?host=0&code=' + roomCode, { waitUntil: 'domcontentloaded' }),
    ]);
    await Promise.all([
      privatePageA.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
      privatePageB.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
    ]);
    await Promise.all([
      privatePageA.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
      privatePageB.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
    ]);
    check('Actual PrivateRoom clients complete the duel hello handshake over Trystero',
      await privatePageA.evaluate(() => window.__privateRoomState.opponent) &&
      await privatePageB.evaluate(() => window.__privateRoomState.opponent));

    await Promise.all([
      privatePageA.evaluate(() => window.__privateRoomSetReady()),
      privatePageB.evaluate(() => window.__privateRoomSetReady()),
    ]);
    await Promise.all([
      privatePageA.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
      privatePageB.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
    ]);
    check('Actual PrivateRoom clients complete the ready/start/ack handshake',
      await privatePageA.evaluate(() => window.__privateRoomState.started) &&
      await privatePageB.evaluate(() => window.__privateRoomState.started));

    await Promise.all([
      privatePageA.waitForFunction(() => window.__rtcTelemetry?.some(record => record.ice.includes('connected') || record.ice.includes('completed')), null, { timeout: 30000 }),
      privatePageB.waitForFunction(() => window.__rtcTelemetry?.some(record => record.ice.includes('connected') || record.ice.includes('completed')), null, { timeout: 30000 }),
    ]);
    const [hostRtc, guestRtc] = await Promise.all([
      privatePageA.evaluate(() => window.__readRtcTelemetry()),
      privatePageB.evaluate(() => window.__readRtcTelemetry()),
    ]);
    const hasConnectedIce = (records) => records.some(record => record.ice.includes('connected') || record.ice.includes('completed'));
    check('Both real PrivateRoom peers reach a connected/completed ICE state',
      hasConnectedIce(hostRtc) && hasConnectedIce(guestRtc),
      JSON.stringify({ host: hostRtc, guest: guestRtc }));
    report.ice = { host: hostRtc, guest: guestRtc, scope: 'local Worker relay, Chromium WebRTC, empty ICE server list; no public STUN/TURN claim' };

    const [hostYes, guestYes] = await Promise.all([
      privatePageA.evaluate(() => window.__privateRoomExchange({ local: true, yes: true, description: 101 })),
      privatePageB.evaluate(() => window.__privateRoomExchange({ local: false, yes: false, description: 101 })),
    ]);
    check('PrivateRoom + Lockstep carries host-local decision to guest remote peer',
      hostYes.yes === true && guestYes.yes === true, JSON.stringify({ hostYes, guestYes }));

    const [hostNo, guestNo] = await Promise.all([
      privatePageA.evaluate(() => window.__privateRoomExchange({ local: false, yes: true, description: 202 })),
      privatePageB.evaluate(() => window.__privateRoomExchange({ local: true, yes: false, description: 202 })),
    ]);
    check('PrivateRoom + Lockstep carries guest-local decision to host remote peer',
      hostNo.yes === false && guestNo.yes === false, JSON.stringify({ hostNo, guestNo }));

    const exchangeErrors = await Promise.all([
      privatePageA.evaluate(() => window.__privateRoomState.error),
      privatePageB.evaluate(() => window.__privateRoomState.error),
    ]);
    check('PrivateRoom handshake and Lockstep exchanges complete without application errors',
      exchangeErrors.every(error => !error), JSON.stringify(exchangeErrors));

    privatePageA.setDefaultTimeout(180000);
    privatePageB.setDefaultTimeout(180000);
    const [hostDuel, guestDuel] = await Promise.all([
      privatePageA.evaluate(() => window.__privateRoomRunOcgDuel()),
      privatePageB.evaluate(() => window.__privateRoomRunOcgDuel()),
    ]);
    check('Both real OCGCore WASM duels complete through PrivateRoom + Lockstep + WebRTC',
      hostDuel.done && guestDuel.done && hostDuel.turn > 0 && guestDuel.turn > 0,
      JSON.stringify({ host: { turn: hostDuel.turn, phase: hostDuel.phase }, guest: { turn: guestDuel.turn, phase: guestDuel.phase } }));

    check('Both peers apply the exact same ordered OCGCore decision packets',
      hostDuel.decisions.length > 0 && JSON.stringify(hostDuel.decisions) === JSON.stringify(guestDuel.decisions),
      JSON.stringify({ hostPackets: hostDuel.decisions.length, guestPackets: guestDuel.decisions.length }));

    check('Real OCGCore terminal WIN event and winner agree on both peers',
      hostDuel.endEvents.length === 1 && guestDuel.endEvents.length === 1
        && hostDuel.winner === guestDuel.winner
        && JSON.stringify(hostDuel.endEvents) === JSON.stringify(guestDuel.endEvents),
      JSON.stringify({ host: hostDuel.endEvents, guest: guestDuel.endEvents }));

    const hostState = new Map(hostDuel.players.map(player => [player.name, player]));
    const guestState = new Map(guestDuel.players.map(player => [player.name, player]));
    const samePublicState = ['Local Host', 'Local Guest'].every(name =>
      JSON.stringify(hostState.get(name)) === JSON.stringify(guestState.get(name)));
    const hostHandCount = hostState.get('Local Host')?.handCount;
    const guestHandCount = guestState.get('Local Guest')?.handCount;
    check('Real OCGCore LP, deck counts, hand counts, field, graveyard and banished state match by player identity',
      hostDuel.turn === guestDuel.turn
        && hostDuel.phase === guestDuel.phase
        && samePublicState
        && hostDuel.localHand.length === hostHandCount
        && guestDuel.localHand.length === guestHandCount,
      JSON.stringify({ host: hostDuel.players, guest: guestDuel.players }));

    check('Each OCGCore peer retains its own visible hand while the opponent hand remains hidden',
      hostDuel.opponentHandHidden && guestDuel.opponentHandHidden
        && hostDuel.localHand.length > 0 && guestDuel.localHand.length > 0,
      JSON.stringify({ hostOwnHand: hostDuel.localHand.length, guestOwnHand: guestDuel.localHand.length,
        hostHidesGuest: hostDuel.opponentHandHidden, guestHidesHost: guestDuel.opponentHandHidden }));

    check('Real OCGCore event projections remain in the same order on both peers',
      JSON.stringify(hostDuel.eventTypes) === JSON.stringify(guestDuel.eventTypes),
      JSON.stringify({ hostEvents: hostDuel.eventTypes.length, guestEvents: guestDuel.eventTypes.length }));

    await privatePageB.evaluate(() => window.__privateRoomDisconnectTransport());
    await privatePageA.waitForFunction(() => window.__privateRoomState.endCount === 1, null, { timeout: 15000 });
    const disconnectState = await privatePageA.evaluate(() => ({
      endCount: window.__privateRoomState.endCount,
      error: window.__privateRoomState.error,
    }));
    check('PrivateRoom fails closed and notifies its host when the real peer transport disappears',
      disconnectState.endCount === 1 && !!disconnectState.error, JSON.stringify(disconnectState));

    try {
      await privatePageB.waitForFunction(
        () => window.__rtcTelemetry?.some(
          record => record.peerConnection.connectionState === 'closed'
        ),
        null,
        { timeout: 10000 }
      );
    } catch (error) {
      const [hostAfterLeaveRtc, guestAfterLeaveRtc] = await Promise.all([
        privatePageA.evaluate(() => window.__readRtcTelemetry()),
        privatePageB.evaluate(() => window.__readRtcTelemetry()),
      ]);
      report.ice ??= {};
      report.ice.afterPeerLeave = {
        host: hostAfterLeaveRtc,
        guest: guestAfterLeaveRtc,
      };
      report.ice.afterPeerLeaveWaitError =
        error instanceof Error ? error.message : String(error);
      throw error;
    }
    const [hostAfterLeaveRtc, guestAfterLeaveRtc] = await Promise.all([
      privatePageA.evaluate(() => window.__readRtcTelemetry()),
      privatePageB.evaluate(() => window.__readRtcTelemetry()),
    ]);
    check('The departing peer closes its real RTCPeerConnection after leaving the room',
      guestAfterLeaveRtc.some(record => record.currentConnectionState === 'closed'),
      JSON.stringify(guestAfterLeaveRtc));
    report.ice.afterPeerLeave = { host: hostAfterLeaveRtc, guest: guestAfterLeaveRtc };

    const retiredRoomSeed = await privatePageA.evaluate(() => window.__privateRoomState.seed);
    // Recreate two independent rooms after the first room has been torn down.
    // Distinct participant names make accidental cross-room peer discovery observable.
    const freshRooms = [
      { code: 'ABCDEFGH2348', host: 'Fresh One Host', guest: 'Fresh One Guest', description: 303 },
      { code: 'ABCDEFGH2349', host: 'Fresh Two Host', guest: 'Fresh Two Guest', description: 404 },
    ];
    const freshPeers = [];
    for (const room of freshRooms) {
      const hostContext = await browser.newContext();
      const guestContext = await browser.newContext();
      await Promise.all([instrumentRtc(hostContext), instrumentRtc(guestContext)]);
      contexts.push(hostContext, guestContext);
      const hostPage = await hostContext.newPage();
      const guestPage = await guestContext.newPage();
      hostPage.setDefaultTimeout(30000);
      guestPage.setDefaultTimeout(30000);
      hostPage.on('websocket', socket => websocketUrls.push(socket.url()));
      guestPage.on('websocket', socket => websocketUrls.push(socket.url()));
      hostPage.on('pageerror', error => pageErrors.push(room.code + ' host: ' + error.message));
      guestPage.on('pageerror', error => pageErrors.push(room.code + ' guest: ' + error.message));
      await Promise.all([
        hostPage.goto(privateAppUrl + '?host=1&code=' + room.code + '&name=' + encodeURIComponent(room.host), { waitUntil: 'domcontentloaded' }),
        guestPage.goto(privateAppUrl + '?host=0&code=' + room.code + '&name=' + encodeURIComponent(room.guest), { waitUntil: 'domcontentloaded' }),
      ]);
      await Promise.all([
        hostPage.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
        guestPage.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
      ]);
      freshPeers.push({ ...room, hostPage, guestPage });
    }
    await Promise.all(freshPeers.flatMap(({ hostPage, guestPage }) => [
      hostPage.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
      guestPage.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
    ]));
    const freshIdentities = await Promise.all(freshPeers.map(async ({ code, host, guest, hostPage, guestPage }) => ({
      code,
      hostOpponent: await hostPage.evaluate(() => window.__privateRoomState.opponentName),
      guestOpponent: await guestPage.evaluate(() => window.__privateRoomState.opponentName),
      hostCode: await hostPage.evaluate(() => window.__privateRoomCode),
      guestCode: await guestPage.evaluate(() => window.__privateRoomCode),
      expectedHost: host,
      expectedGuest: guest,
    })));
    check('Fresh PrivateRoom instances use distinct room codes and cannot cross-connect their peers',
      freshIdentities.every(item => item.hostCode === item.code && item.guestCode === item.code
        && item.hostOpponent === item.expectedGuest && item.guestOpponent === item.expectedHost)
        && new Set(freshIdentities.map(item => item.code)).size === freshPeers.length,
      JSON.stringify(freshIdentities));
    await Promise.all(freshPeers.flatMap(({ hostPage, guestPage }) => [
      hostPage.evaluate(() => window.__privateRoomSetReady()),
      guestPage.evaluate(() => window.__privateRoomSetReady()),
    ]));
    await Promise.all(freshPeers.flatMap(({ hostPage, guestPage }) => [
      hostPage.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
      guestPage.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
    ]));
    const freshSeeds = await Promise.all(freshPeers.map(async ({ code, hostPage, guestPage }) => ({
      code,
      host: await hostPage.evaluate(() => window.__privateRoomState.seed),
      guest: await guestPage.evaluate(() => window.__privateRoomState.seed),
    })));
    const freshSeedKeys = freshSeeds.map(item => JSON.stringify(item.host));
    check('Each recreated room negotiates one shared seed internally, distinct from the retired room and other fresh rooms',
      freshSeeds.every(item => Array.isArray(item.host) && item.host.length === 4
        && JSON.stringify(item.host) === JSON.stringify(item.guest)
        && JSON.stringify(item.host) !== JSON.stringify(retiredRoomSeed))
        && new Set(freshSeedKeys).size === freshSeeds.length,
      JSON.stringify({ retiredRoomSeed, freshSeeds }));
    const freshExchanges = await Promise.all(freshPeers.map(async ({ description, hostPage, guestPage }) => {
      const [hostResult, guestResult] = await Promise.all([
        hostPage.evaluate(description => window.__privateRoomExchange({ local: true, yes: true, description }), description),
        guestPage.evaluate(description => window.__privateRoomExchange({ local: false, yes: false, description }), description),
      ]);
      return { description, hostResult, guestResult };
    }));
    check('Fresh rooms establish independent Lockstep sessions and exchange decisions without stale-room state',
      freshExchanges.every(item => item.hostResult.yes === true && item.guestResult.yes === true),
      JSON.stringify(freshExchanges));
    await Promise.all(freshPeers.flatMap(({ hostPage, guestPage }) => [
      hostPage.evaluate(() => window.__privateRoomLeave()),
      guestPage.evaluate(() => window.__privateRoomLeave()),
    ]));
    const interruptContextA = await browser.newContext();
    const interruptContextB = await browser.newContext();
    await Promise.all([instrumentRtc(interruptContextA), instrumentRtc(interruptContextB)]);
    contexts.push(interruptContextA, interruptContextB);
    const interruptPageA = await interruptContextA.newPage();
    const interruptPageB = await interruptContextB.newPage();
    interruptPageA.setDefaultTimeout(30000);
    interruptPageB.setDefaultTimeout(30000);
    interruptPageA.on('websocket', socket => websocketUrls.push(socket.url()));
    interruptPageB.on('websocket', socket => websocketUrls.push(socket.url()));
    interruptPageA.on('pageerror', error => pageErrors.push('Interrupt A: ' + error.message));
    interruptPageB.on('pageerror', error => pageErrors.push('Interrupt B: ' + error.message));
    const interruptRoomCode = 'ABCDEFGH2346';
    await Promise.all([
      interruptPageA.goto(privateAppUrl + '?host=1&code=' + interruptRoomCode, { waitUntil: 'domcontentloaded' }),
      interruptPageB.goto(privateAppUrl + '?host=0&code=' + interruptRoomCode, { waitUntil: 'domcontentloaded' }),
    ]);
    await Promise.all([
      interruptPageA.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
      interruptPageB.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
    ]);
    await Promise.all([
      interruptPageA.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
      interruptPageB.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
    ]);
    await Promise.all([
      interruptPageA.evaluate(() => window.__privateRoomSetReady()),
      interruptPageB.evaluate(() => window.__privateRoomSetReady()),
    ]);
    await Promise.all([
      interruptPageA.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
      interruptPageB.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
    ]);
    await Promise.all([
      interruptPageA.evaluate(() => window.__privateRoomStartOcgDuel()),
      interruptPageB.evaluate(() => window.__privateRoomStartOcgDuel()),
    ]);
    await Promise.all([
      interruptPageA.waitForFunction(() => window.__privateRoomState.decisionCount >= 20, null, { timeout: 60000 }),
      interruptPageB.waitForFunction(() => window.__privateRoomState.decisionCount >= 20, null, { timeout: 60000 }),
    ]);
    const progressBeforeDisconnect = await Promise.all([
      interruptPageA.evaluate(() => window.__privateRoomState.decisionCount),
      interruptPageB.evaluate(() => window.__privateRoomState.decisionCount),
    ]);
    check('Two independent OCGCore WASM instances are actively exchanging real Lockstep decisions before interruption',
      progressBeforeDisconnect.every(count => count >= 20), JSON.stringify(progressBeforeDisconnect));

    await interruptPageB.evaluate(() => window.__privateRoomDisconnectTransport());
    await interruptPageA.waitForFunction(() => window.__privateRoomState.endCount === 1
      && !!window.__privateRoomState.ocgDuelError, null, { timeout: 15000 });
    const interruptedHost = await interruptPageA.evaluate(() => ({
      endCount: window.__privateRoomState.endCount,
      error: window.__privateRoomState.error,
      duelError: window.__privateRoomState.ocgDuelError,
      decisions: window.__privateRoomState.decisionCount,
    }));
    const interruptedGuest = await interruptPageB.evaluate(() => ({
      endCount: window.__privateRoomState.endCount,
      error: window.__privateRoomState.error,
      duelError: window.__privateRoomState.ocgDuelError,
      decisions: window.__privateRoomState.decisionCount,
    }));
    check('A real WebRTC departure aborts the still-running host OCGCore exchange instead of hanging',
      interruptedHost.decisions >= 20 && interruptedHost.endCount === 1
        && /disconnect/i.test(interruptedHost.duelError),
      JSON.stringify({ host: interruptedHost, guest: interruptedGuest }));
    check('The host reports exactly one fail-closed end for a mid-duel peer departure',
      interruptedHost.endCount === 1 && /disconnect/i.test(interruptedHost.error),
      JSON.stringify(interruptedHost));

    const errorContextA = await browser.newContext();
    const errorContextB = await browser.newContext();
    await Promise.all([instrumentRtc(errorContextA), instrumentRtc(errorContextB)]);
    contexts.push(errorContextA, errorContextB);
    const errorPageA = await errorContextA.newPage();
    const errorPageB = await errorContextB.newPage();
    errorPageA.setDefaultTimeout(30000);
    errorPageB.setDefaultTimeout(30000);
    errorPageA.on('websocket', socket => websocketUrls.push(socket.url()));
    errorPageB.on('websocket', socket => websocketUrls.push(socket.url()));
    errorPageA.on('pageerror', error => pageErrors.push('Peer error A: ' + error.message));
    errorPageB.on('pageerror', error => pageErrors.push('Peer error B: ' + error.message));
    const errorRoomCode = 'ABCDEFGH2347';
    await Promise.all([
      errorPageA.goto(privateAppUrl + '?host=1&code=' + errorRoomCode, { waitUntil: 'domcontentloaded' }),
      errorPageB.goto(privateAppUrl + '?host=0&code=' + errorRoomCode, { waitUntil: 'domcontentloaded' }),
    ]);
    await Promise.all([
      errorPageA.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
      errorPageB.waitForFunction(() => !!window.__privateRoomState, null, { timeout: 15000 }),
    ]);
    await Promise.all([
      errorPageA.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
      errorPageB.waitForFunction(() => window.__privateRoomState.opponent, null, { timeout: 30000 }),
    ]);
    await Promise.all([
      errorPageA.evaluate(() => window.__privateRoomSetReady()),
      errorPageB.evaluate(() => window.__privateRoomSetReady()),
    ]);
    await Promise.all([
      errorPageA.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
      errorPageB.waitForFunction(() => window.__privateRoomState.started, null, { timeout: 30000 }),
    ]);
    await Promise.all([
      errorPageA.evaluate(() => window.__privateRoomStartOcgDuel()),
      errorPageB.evaluate(() => window.__privateRoomStartOcgDuel()),
    ]);
    await Promise.all([
      errorPageA.waitForFunction(() => window.__privateRoomState.decisionCount >= 20, null, { timeout: 60000 }),
      errorPageB.waitForFunction(() => window.__privateRoomState.decisionCount >= 20, null, { timeout: 60000 }),
    ]);
    const peerErrorProgress = await errorPageA.evaluate(() => window.__privateRoomState.decisionCount);
    await errorPageA.evaluate(() => window.__privateRoomInjectPeerErrorCallback());
    await errorPageA.waitForFunction(() => window.__privateRoomState.endCount === 1
      && !!window.__privateRoomState.ocgDuelError, null, { timeout: 15000 });
    const peerErrorState = await errorPageA.evaluate(() => ({
      endCount: window.__privateRoomState.endCount,
      error: window.__privateRoomState.error,
      duelError: window.__privateRoomState.ocgDuelError,
      decisions: window.__privateRoomState.decisionCount,
    }));
    check('An injected fatal peer-error callback during an active OCGCore duel aborts Lockstep and ends the room once',
      peerErrorProgress >= 20 && peerErrorState.endCount === 1
        && /blocking direct connections/i.test(peerErrorState.error)
        && /blocking direct connections/i.test(peerErrorState.duelError),
      JSON.stringify({ beforeErrorDecisions: peerErrorProgress, after: peerErrorState }));

    const finalRelaySockets = websocketUrls.filter(url => url === 'ws://127.0.0.1:8788/relay');
    const onlyLocalSockets = websocketUrls.every(url =>
      url === 'ws://127.0.0.1:8788/relay' || url.startsWith('ws://127.0.0.1:4179/'));
    check('All direct Trystero and PrivateRoom signaling stays on the isolated local relay',
      finalRelaySockets.length >= 4 && onlyLocalSockets, websocketUrls.join(', '));
    check('All Trystero and PrivateRoom browser pages finish without uncaught page errors',
      pageErrors.length === 0, pageErrors.join(' | '));

    report.status = 'passed';
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.status = 'failed';
    report.error = error instanceof Error ? error.stack ?? error.message : String(error);
    report.wranglerOutput = output;
    report.viteOutput = viteOutput;
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.error(report.error);
    console.error(output);
    throw error;
  } finally {
    for (const context of contexts) await context.close().catch(() => undefined);
    await browser?.close().catch(() => undefined);
    for (const client of sockets) client.close();
    if (viteServer && viteServer.exitCode === null) {
      viteServer.kill('SIGTERM');
      await Promise.race([
        new Promise(resolveExit => viteServer.once('exit', resolveExit)),
        delay(5000),
      ]);
      if (viteServer.exitCode === null) viteServer.kill('SIGKILL');
    }
    if (turnGuardServer && turnGuardServer.exitCode === null) {
      turnGuardServer.kill('SIGTERM');
      await Promise.race([
        new Promise(resolveExit => turnGuardServer.once('exit', resolveExit)),
        delay(5000),
      ]);
      if (turnGuardServer.exitCode === null) turnGuardServer.kill('SIGKILL');
    }
    if (server.exitCode === null) {
      server.kill('SIGTERM');
      await Promise.race([
        new Promise(resolveExit => server.once('exit', resolveExit)),
        delay(5000),
      ]);
      if (server.exitCode === null) server.kill('SIGKILL');
    }
  }
}

run().catch(() => { process.exitCode = 1; });
