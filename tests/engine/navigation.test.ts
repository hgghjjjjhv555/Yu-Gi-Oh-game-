import assert from 'node:assert/strict';
import { test } from 'node:test';
import { APP_ROUTE_STATE_KEY, BackRequestGate, readAppRouteState, RouteStack, withAppRouteState } from '../../src/app/navigation';

test('route history state preserves unrelated state written by the host page', () => {
  const state = withAppRouteState({ host: { tab: 'game' }, position: 7 }, { id: 'route-4', screen: 'DeckEditor' });
  assert.deepEqual(state.host, { tab: 'game' });
  assert.equal(state.position, 7);
  assert.deepEqual(readAppRouteState(state), { id: 'route-4', screen: 'DeckEditor' });
  assert.equal(APP_ROUTE_STATE_KEY in state, true);
});

test('invalid or foreign history state is not mistaken for an app route', () => {
  for (const value of [null, {}, [], { __ygoDuelOriginsRoute: null },
    { __ygoDuelOriginsRoute: { id: '', screen: 'Title' } },
    { __ygoDuelOriginsRoute: { id: 'route-1', screen: '' } },
    { __ygoDuelOriginsRoute: { id: 1.5, screen: 'Title' } }]) {
    assert.equal(readAppRouteState(value), null);
  }
});

test('route stack supports push, replace, back, and forward restoration', () => {
  const routes = new RouteStack();
  routes.reset('route-1');
  assert.equal(routes.canGoBack(), false);
  routes.push('route-2');
  routes.push('route-3');
  assert.equal(routes.current(), 'route-3');
  assert.equal(routes.canGoBack(), true);
  routes.restore('route-2');
  assert.equal(routes.current(), 'route-2');
  assert.equal(routes.canGoBack(), true);
  routes.restore('route-3'); // browser Forward
  assert.equal(routes.current(), 'route-3');
  assert.deepEqual(routes.entries(), ['route-1', 'route-2', 'route-3']);
  routes.replace('route-4');
  assert.equal(routes.current(), 'route-4');
  assert.deepEqual(routes.entries(), ['route-1', 'route-2', 'route-4']);
  routes.restore('route-1');
  assert.equal(routes.current(), 'route-1');
  assert.equal(routes.canGoBack(), false);
});


test('repeated Back requests are coalesced until popstate settles the gate', () => {
  const gate = new BackRequestGate();
  assert.equal(gate.isPending(), false);
  assert.equal(gate.begin(), true);
  assert.equal(gate.begin(), false);
  assert.equal(gate.isPending(), true);
  gate.settle();
  assert.equal(gate.isPending(), false);
  assert.equal(gate.begin(), true);
});
