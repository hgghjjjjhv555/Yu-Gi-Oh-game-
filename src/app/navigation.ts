/** Pure helpers for the app's same-document navigation history. */
export const APP_ROUTE_STATE_KEY = '__ygoDuelOriginsRoute';

export interface AppRouteState {
  id: string;
  screen: string;
}

export function withAppRouteState(state: unknown, route: AppRouteState): Record<string, unknown> {
  const base = state && typeof state === 'object' && !Array.isArray(state)
    ? state as Record<string, unknown>
    : {};
  return { ...base, [APP_ROUTE_STATE_KEY]: route };
}

export function readAppRouteState(state: unknown): AppRouteState | null {
  if (!state || typeof state !== 'object' || Array.isArray(state)) return null;
  const route = (state as Record<string, unknown>)[APP_ROUTE_STATE_KEY];
  if (!route || typeof route !== 'object' || Array.isArray(route)) return null;
  const { id, screen } = route as Record<string, unknown>;
  if (typeof id !== 'string' || !id.trim() || typeof screen !== 'string' || !screen) return null;
  return { id, screen };
}

/** In-memory ordering of entries owned by this app; browser history remains the source of back/forward events. */
export class RouteStack {
  private ids: string[] = [];

  reset(id: string): void { this.ids = [id]; }

  push(id: string): void { this.ids.push(id); }

  replace(id: string): void {
    if (this.ids.length) this.ids[this.ids.length - 1] = id;
    else this.ids = [id];
  }

  /** Restore a browser entry, trimming entries above it; forward navigation appends it again. */
  restore(id: string): void {
    const index = this.ids.lastIndexOf(id);
    if (index >= 0) this.ids = this.ids.slice(0, index + 1);
    else this.ids.push(id);
  }

  current(): string | undefined { return this.ids[this.ids.length - 1]; }
  entries(): readonly string[] { return this.ids; }
  canGoBack(): boolean { return this.ids.length > 1; }
}

/** Coalesces repeated Back taps until the browser confirms one popstate transition. */
export class BackRequestGate {
  private pending = false;

  begin(): boolean {
    if (this.pending) return false;
    this.pending = true;
    return true;
  }

  settle(): void { this.pending = false; }
  isPending(): boolean { return this.pending; }
}
