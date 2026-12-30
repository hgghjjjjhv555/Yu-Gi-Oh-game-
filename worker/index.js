// Local-first release: the deployed edge worker serves static application files only.
// Multiplayer, TURN, Discord OAuth, account APIs, webhooks and scheduled reporting are disabled.
const DISABLED_PATHS = ['/relay', '/turn', '/auth', '/api'];
const noStore = { 'Cache-Control': 'no-store' };

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const disabled = DISABLED_PATHS.some(path => url.pathname === path || url.pathname.startsWith(path + '/'));
    if (disabled) {
      return Response.json({ error: 'This service is disabled in the local-only build.' }, {
        status: 404,
        headers: noStore,
      });
    }
    return env.ASSETS.fetch(request);
  },
};
