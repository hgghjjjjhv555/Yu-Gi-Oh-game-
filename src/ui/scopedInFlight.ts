/**
 * Share concurrent work only inside the owner that can receive its result.
 * A card texture belongs to one Phaser TextureManager; two scenes may ask for
 * the same card at once, but completing one request must not satisfy the other.
 */
export class ScopedInFlight<Scope extends object, Key, Value> {
  private readonly scopes = new WeakMap<Scope, Map<Key, Promise<Value>>>();

  run(scope: Scope, key: Key, create: () => Promise<Value> | Value): Promise<Value> {
    let entries = this.scopes.get(scope);
    if (!entries) {
      entries = new Map<Key, Promise<Value>>();
      this.scopes.set(scope, entries);
    }

    const current = entries.get(key);
    if (current) return current;

    const promise = Promise.resolve().then(create);
    entries.set(key, promise);
    const clear = () => {
      if (entries!.get(key) === promise) entries!.delete(key);
      if (entries!.size === 0) this.scopes.delete(scope);
    };
    // Handle both paths without creating an unobserved rejected `finally` promise.
    void promise.then(clear, clear);
    return promise;
  }
}
