import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { finalizeEvent, generateSecretKey, verifyEvent } from 'nostr-tools/pure';

const root = process.cwd();
const origin = 'http://127.0.0.1:8788';
const relayUrl = origin + '/relay';
const reportPath = resolve(root, 'reports/worker-relay-integration.json');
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
  const report = {
    title: 'Local Cloudflare Worker + Durable Object Nostr relay integration',
    status: 'running',
    endpoint: relayUrl,
    runtime: 'Wrangler local workerd + real Durable Object + real Node WebSocket clients',
    checks: [],
    boundaries: [
      'Uses an isolated wrangler.relay-test.jsonc configuration with a local Durable Object and local rate-limit binding.',
      'No production D1, production Durable Object namespace, production TURN credentials, public relay, or external signaling service is used.',
      'This proves the Worker relay WebSocket route and ephemeral NIP-01 fan-out locally; it does not prove Trystero peer negotiation, WebRTC ICE/TURN, or production Cloudflare deployment.',
    ],
  };

  const check = (name, condition, detail) => {
    report.checks.push({ name, passed: !!condition, ...(detail ? { detail } : {}) });
    assert.ok(condition, name + (detail ? ': ' + detail : ''));
  };

  try {
    await waitForRelay(server, () => output);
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

    report.status = 'passed';
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.status = 'failed';
    report.error = error instanceof Error ? error.stack ?? error.message : String(error);
    report.wranglerOutput = output;
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.error(report.error);
    console.error(output);
    throw error;
  } finally {
    for (const client of sockets) client.close();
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
