/**
 * Apply the peer-capacity check before allocating a per-peer presence rate-limit entry.
 * An unknown peer rejected at MAX_PEERS must not grow the rate map indefinitely.
 */
export function allowPresence(
  peer: string,
  peers: ReadonlyMap<string, unknown>,
  rate: Map<string, number>,
  now: number,
  maxPeers: number,
  interval: number,
): boolean {
  if (!peers.has(peer) && peers.size >= maxPeers) return false;
  const key = `${peer}:presence`;
  if (now - (rate.get(key) ?? 0) < interval) return false;
  rate.set(key, now);
  return true;
}
