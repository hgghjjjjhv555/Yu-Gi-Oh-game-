import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { access, mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const url = 'http://127.0.0.1:4180/';
const appOrigin = new URL(url).origin;
const reports = resolve(root, 'reports');
const networkPolicy = ['deny-external-http', 'deny-external-network'].includes(process.env.APP_NETWORK_POLICY ?? '')
  ? 'deny-external-network'
  : 'observe-only';
const offlineOnly = process.env.APP_EXPECT_OFFLINE_ONLY === 'true';
if (offlineOnly && networkPolicy !== 'deny-external-network') {
  throw new Error('Offline-only app acceptance requires APP_NETWORK_POLICY=deny-external-network.');
}
const serverMode = process.env.APP_SERVER_MODE ?? 'dev';
if (serverMode !== 'dev' && serverMode !== 'preview') {
  throw new Error(`Unsupported APP_SERVER_MODE: ${serverMode}. Use dev or preview.`);
}
if (serverMode === 'preview' && networkPolicy !== 'deny-external-network') {
  throw new Error('Production preview acceptance must run with APP_NETWORK_POLICY=deny-external-network.');
}
const reportStem = offlineOnly
  ? 'app-routes-offline-only-production'
  : serverMode === 'preview'
    ? 'app-routes-production-offline'
    : networkPolicy === 'deny-external-network'
      ? 'app-routes-network-denied'
      : 'app-routes-browser-e2e';
const screenshotPath = resolve(reports, reportStem + '.png');
const reportPath = resolve(reports, reportStem + '.json');
const vite = resolve(root, 'node_modules/vite/bin/vite.js');

async function waitForServer(server, output) {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite exited early:\n' + output());
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* Vite is still starting. */ }
    await delay(1000);
  }
  throw new Error('Vite did not become ready:\n' + output());
}

async function run() {
  await mkdir(reports, { recursive: true });
  if (serverMode === 'preview') {
    try {
      await access(resolve(root, 'dist/index.html'));
    } catch (cause) {
      throw new Error('Production dist is missing. Run npm run build:offline before APP_SERVER_MODE=preview.', { cause });
    }
  }
  let serverOutput = '';
  const serverArgs = serverMode === 'preview'
    ? ['preview', '--host', '127.0.0.1', '--port', '4180', '--strictPort']
    : ['--host', '127.0.0.1', '--port', '4180', '--strictPort'];
  const server = spawn(process.execPath, [vite, ...serverArgs], {
    cwd: root,
    env: { ...process.env, CI: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });
  server.stderr.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });

  let browser;
  let page;
  const pageErrors = [];
  const consoleErrors = [];
  const accountRequests = [];
  const analyticsRequests = [];
  const multiplayerApiRequests = [];
  const externalRequests = [];
  const blockedExternalRequests = [];
  const externalResponses = [];
  const externalWebSockets = [];
  const blockedExternalWebSockets = [];
  const sameOriginServiceRequests = [];
  const localFontRequests = [];
  const cardImageRequests = [];
  const localFontResponses = [];
  const localFontFailures = [];
  const localFontConsoleErrors = [];
  const localHologramResponses = [];
  const sameOriginServerErrors = [];
  const seededAccountResponses = [];
  let requestCaptureMode = 'boot-title';
  let requestCaptureScope = 'local';
  const report = {
    title: offlineOnly
      ? 'Offline-only production dist with HTTP(S) and WebSocket access denied'
      : serverMode === 'preview'
        ? 'Built production dist routes and Solo duel with off-origin HTTP(S) blocked'
      : networkPolicy === 'deny-external-network'
        ? 'App routes, Settings and Solo duel with off-origin HTTP(S) blocked'
        : 'P0 app route, browser history, Settings persistence and Phaser Duel acceptance',
    status: 'running',
    serverMode,
    networkPolicy,
    offlineOnly,
    server: serverMode === 'preview' ? 'Vite production preview (dist)' : 'Vite development server',
    browserTestHooks: serverMode === 'preview',
    browser: 'Chromium',
    playwright: '1.65.1',
    viewport: { width: 1440, height: 900 },
    scenarios: [],
    limitations: [
      serverMode === 'preview'
        ? 'This serves the built dist directory through Vite preview; it exercises bundled production assets, not Vite development transforms.'
        : 'This runs the actual Vite development application and real screen modules; it does not mock the router or settings storage.',
      serverMode === 'preview'
        ? 'This CI-only production build sets VITE_BROWSER_E2E=true so the browser test can inspect the real Phaser instance and dispatch registered in-game controls; normal builds omit the window.__game test hook.'
        : 'Development mode exposes the Phaser instance to the existing browser regression helpers.',
      'Multiplayer, Discord and account routes are intentionally disabled; the test verifies their entry points and requests stay absent.',
      'Phaser menu callbacks are driven through pointerdown/pointerup on the actual interactive Phaser button containers. This validates their registered handlers but does not replace physical mouse/touch hit-testing on a device.',
      'Chromium desktop/mobile emulation is not Android WebView or physical-device acceptance.',
      'The YouTube IFrame API is stubbed in this route test; callback guards are tested with unavailable video metadata, not real streaming playback.',
      networkPolicy === 'observe-only'
        ? 'Network recording is observational: off-origin HTTP(S) and WebSocket connections are recorded but not blocked.'
        : 'Network-denial mode aborts off-origin HTTP(S) requests and intercepts off-origin WebSockets before connecting. Same-endpoint local WebSockets remain available for the development server.',
    ],
  };
  const check = (name, condition, details = undefined) => {
    const result = { name, status: condition ? 'PASS' : 'FAIL' };
    if (details !== undefined) result.details = details;
    report.scenarios.push(result);
    if (!condition) throw new Error('App routes browser assertion failed: ' + name + (details ? ' — ' + JSON.stringify(details) : ''));
  };
  const waitScreen = async screen => {
    await page.waitForFunction(expected => {
      if (document.body.dataset.screen === expected) return true;
      const startup = document.getElementById('startup-status');
      return !!startup && !startup.hidden && startup.textContent.includes('The game could not start');
    }, screen, { timeout: offlineOnly ? 300000 : 30000 });
    const state = await page.evaluate(() => ({
      screen: document.body.dataset.screen ?? null,
      startupError: (() => {
        const element = document.getElementById('startup-status');
        return element && !element.hidden ? element.textContent : null;
      })(),
    }));
    if (state.screen !== screen) throw new Error(`Application failed to reach ${screen}: ${state.startupError ?? 'unknown startup error'}`);
  };
  const openSettings = async () => {
    await page.locator('[data-settings]').click();
    const dialog = page.locator('dialog[open]').last();
    await dialog.locator('[data-body]').waitFor({ state: 'visible' });
    return dialog;
  };
  const closeDialog = async dialog => {
    await dialog.locator('[data-close]').click();
    await page.waitForFunction(() => !document.querySelector('dialog[open]'));
  };
  const waitForDuel = () => page.waitForFunction(() => {
    const game = window.__game;
    if (!game || !game.scene?.isActive?.('Duel')) return false;
    try {
      const scene = game.scene.getScene('Duel');
      return !!scene?.duel && !!scene.sys?.isActive?.();
    } catch { return false; }
  }, null, { timeout: 120000 });
  const clickDuelButton = async label => page.evaluate(expected => {
    const game = window.__game;
    const scene = game?.scene?.getScene?.('Duel');
    const layer = scene?.overlay;
    const button = layer?.list?.find(item => Array.isArray(item.list)
      && item.list.some(child => child?.text === expected));
    if (!button) throw new Error(`Could not find the live Phaser menu button: ${expected}`);
    const pointer = { id: 917, x: button.x, y: button.y, wasTouch: false, wasCanceled: false };
    button.emit('pointerdown', pointer);
    button.emit('pointerup', pointer);
  }, label);
  const openDuelMenu = async () => {
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => {
      const scene = window.__game?.scene?.getScene?.('Duel');
      return !!scene?.overlay;
    }, null, { timeout: 10000 });
  };

  try {
    await waitForServer(server, () => serverOutput);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      locale: 'en-US',
      reducedMotion: 'reduce',
    });
    if (networkPolicy === 'deny-external-network') {
      await context.route(targetUrl => {
        const requestUrl = targetUrl instanceof URL ? targetUrl : new URL(String(targetUrl));
        return (requestUrl.protocol === 'http:' || requestUrl.protocol === 'https:')
          && requestUrl.origin !== appOrigin;
      }, async route => {
        blockedExternalRequests.push({
          mode: requestCaptureMode,
          scope: requestCaptureScope,
          method: route.request().method(),
          url: route.request().url(),
          resourceType: route.request().resourceType(),
        });
        await route.abort('internetdisconnected');
      });
      const appSocketUrl = new URL(url);
      const expectedSocketProtocol = appSocketUrl.protocol === 'https:' ? 'wss:' : 'ws:';
      const expectedSocketPort = appSocketUrl.port || (appSocketUrl.protocol === 'https:' ? '443' : '80');
      await context.routeWebSocket(targetUrl => {
        const socketUrl = targetUrl instanceof URL ? targetUrl : new URL(String(targetUrl));
        const socketPort = socketUrl.port || (socketUrl.protocol === 'wss:' ? '443' : '80');
        const isLocalAppSocket = socketUrl.protocol === expectedSocketProtocol
          && socketUrl.hostname === appSocketUrl.hostname
          && socketPort === expectedSocketPort;
        return !isLocalAppSocket;
      }, async socket => {
        blockedExternalWebSockets.push({
          mode: requestCaptureMode,
          scope: requestCaptureScope,
          url: socket.url(),
        });
        await socket.close({ code: 1001, reason: 'Off-origin WebSockets are disabled by the offline test policy.' });
      });
    }
    await context.addInitScript(() => {
      window.__offlinePolicyE2E = [];
      document.addEventListener('securitypolicyviolation', event => {
        window.__offlinePolicyE2E.push({ directive: event.effectiveDirective, blockedURI: event.blockedURI, disposition: event.disposition });
      });
      // Initialize only once; a later reload must prove that the chosen preferences survive.
      if (sessionStorage.getItem('__appRoutesE2EInitialized') !== '1') {
        localStorage.clear();
        localStorage.setItem('arcana-duel.chain', 'auto');
        localStorage.setItem('arcana-duel.fast', '0');
        localStorage.setItem('arcana-duel.reduced-effects', '0');
        localStorage.setItem('arcana-duel.volume', '0.62');
        localStorage.setItem('arcana-duel.muted', '0');
        sessionStorage.setItem('__appRoutesE2EInitialized', '1');
      }
      // The route gate does not validate YouTube streaming. Supply a deterministic IFrame
      // API stub and exercise callbacks whose getVideoData() metadata is temporarily absent.
      window.__musicE2E = { playerCreated: false, onError: false, onStateChange: false };
      window.YT = {
        Player: class {
          constructor(_element, options) {
            window.__musicE2E.playerCreated = true;
            const events = options.events;
            setTimeout(() => {
              events.onReady();
              window.__musicE2E.onError = true;
              events.onError({ target: { getVideoData: () => undefined } });
              window.__musicE2E.onStateChange = true;
              events.onStateChange({ data: 0, target: { getVideoData: () => undefined } });
            }, 0);
          }
          loadVideoById() {}
          cueVideoById() {}
          playVideo() {}
          pauseVideo() {}
          mute() {}
          unMute() {}
          setVolume() {}
        },
      };
    });
    page = await context.newPage();
    page.setDefaultTimeout(offlineOnly ? 120000 : 30000);
    page.on('response', response => {
      const responseUrl = new URL(response.url());
      if (responseUrl.origin !== appOrigin || response.status() < 500) return;
      sameOriginServerErrors.push({
        url: response.url(),
        status: response.status(),
        resourceType: response.request().resourceType(),
        offlineCache: response.headers()['x-offline-cache'] ?? null,
        offlineResource: response.headers()['x-offline-resource'] ?? null,
      });
    });
    // Simulate a valid account that was loaded in Multiplayer and remains in module memory after returning to Solo.
    await page.route('**/api/me', async route => {
      seededAccountResponses.push({ method: route.request().method(), url: route.request().url() });
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          id: '12345678901234567',
          name: 'Offline regression account',
          avatar: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
          team: null,
          wins: 0,
          losses: 0,
          draws: 0,
        }),
      });
    });
    page.on('request', request => {
      const requestUrl = new URL(request.url());
      if (requestUrl.origin === appOrigin && requestUrl.pathname.startsWith('/fonts/')) localFontRequests.push({ path: requestUrl.pathname, resourceType: request.resourceType() });
      if (requestUrl.origin === appOrigin && /^\/cards\/(?:full|cropped)\//.test(requestUrl.pathname)) cardImageRequests.push({ path: requestUrl.pathname, resourceType: request.resourceType() });
      let frameUrl = null;
      try { frameUrl = request.frame()?.url() ?? null; } catch { /* Worker/service-worker requests have no page frame. */ }
      const entry = {
        mode: requestCaptureMode,
        scope: requestCaptureScope,
        method: request.method(),
        url: request.url(),
        resourceType: request.resourceType(),
        frameUrl,
      };
      if (requestUrl.origin !== appOrigin) externalRequests.push(entry);
      if (requestUrl.hostname === 'www.googletagmanager.com' || requestUrl.hostname === 'www.google-analytics.com') analyticsRequests.push(entry);
      if (requestUrl.origin === appOrigin && (
        requestUrl.pathname.startsWith('/api/') || requestUrl.pathname.startsWith('/auth/')
      )) {
        (requestCaptureScope === 'local' ? accountRequests : multiplayerApiRequests).push({
          method: request.method(),
          path: requestUrl.pathname,
        });
      }
      if (requestUrl.origin === appOrigin && (
        requestUrl.pathname === '/turn' || requestUrl.pathname.startsWith('/relay')
      )) sameOriginServiceRequests.push(entry);
    });
    page.on('websocket', socket => externalWebSockets.push({
      mode: requestCaptureMode,
      scope: requestCaptureScope,
      url: socket.url(),
    }));
    page.on('response', response => {
      if (new URL(response.url()).origin !== appOrigin) {
        externalResponses.push({
          mode: requestCaptureMode,
          scope: requestCaptureScope,
          url: response.url(),
          status: response.status(),
          resourceType: response.request().resourceType(),
        });
      }
      if (new URL(response.url()).pathname.startsWith('/fonts/')) {
        const headers = response.headers();
        localFontResponses.push({
          url: response.url(),
          status: response.status(),
          contentType: headers['content-type'] ?? null,
          contentLength: headers['content-length'] ?? null,
        });
      }
      const responseUrl = new URL(response.url());
      if (responseUrl.origin === appOrigin && responseUrl.pathname === '/ui/hologram-overlay.svg') {
        localHologramResponses.push({
          url: response.url(),
          status: response.status(),
          contentType: response.headers()['content-type'] ?? null,
        });
      }
    });
    page.on('requestfailed', request => {
      if (new URL(request.url()).pathname.startsWith('/fonts/')) {
        localFontFailures.push({ url: request.url(), failure: request.failure()?.errorText ?? 'unknown' });
      }
    });
    page.on('console', message => {
      if (message.type() === 'error') consoleErrors.push({ text: message.text(), location: message.location() });
      if (message.type() === 'error' && /font|OTS|ttf|cairo|tektur/i.test(message.text())) {
        localFontConsoleErrors.push(message.text());
      }
    });
    page.on('pageerror', error => pageErrors.push({
      name: error.name,
      message: error.message,
      stack: error.stack ?? null,
      url: page.url(),
    }));
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await waitScreen('Title');
    if (networkPolicy === 'deny-external-network') {
      requestCaptureMode = 'network-policy-probe';
      requestCaptureScope = 'diagnostic';
      const networkPolicyHttpProbeUrl = 'https://offline-http-probe.invalid/should-be-intercepted';
      const httpProbe = await page.evaluate(async targetUrl => {
        try {
          const response = await fetch(targetUrl, { mode: 'cors', cache: 'no-store' });
          return { status: 'response', httpStatus: response.status, statusText: response.statusText };
        } catch (error) {
          return { status: 'rejected', errorName: error instanceof Error ? error.name : 'Error' };
        }
      }, networkPolicyHttpProbeUrl);
      const interceptedHttpProbe = blockedExternalRequests.some(item =>
        item.mode === 'network-policy-probe' && item.url === networkPolicyHttpProbeUrl);
      const cspBlockedHttpProbe = offlineOnly && await page.evaluate(host =>
        window.__offlinePolicyE2E.some(item => item.directive === 'connect-src' && item.blockedURI.includes(host)),
      new URL(networkPolicyHttpProbeUrl).hostname);
      const serviceWorkerBlockedHttpProbe = httpProbe.status === 'response'
        && httpProbe.httpStatus === 504
        && httpProbe.statusText === 'Offline-only external request blocked';
      check('Off-origin HTTP(S) probe is blocked before external network access',
        (interceptedHttpProbe && httpProbe.status === 'rejected')
          || (cspBlockedHttpProbe && httpProbe.status === 'rejected')
          || serviceWorkerBlockedHttpProbe,
        { interceptedHttpProbe, cspBlockedHttpProbe, serviceWorkerBlockedHttpProbe, httpProbe });
      const probe = await page.evaluate(() => new Promise(resolve => {
        const socket = new WebSocket('wss://offline-websocket-probe.invalid/should-be-intercepted');
        const timer = setTimeout(() => resolve({ status: 'timeout', readyState: socket.readyState }), 5000);
        socket.addEventListener('close', event => {
          clearTimeout(timer);
          resolve({ status: 'closed', code: event.code });
        }, { once: true });
        socket.addEventListener('error', () => {
          clearTimeout(timer);
          resolve({ status: 'error' });
        }, { once: true });
      }));
      const interceptedProbe = blockedExternalWebSockets.some(item =>
        item.mode === 'network-policy-probe' && item.url === 'wss://offline-websocket-probe.invalid/should-be-intercepted');
      const cspBlockedProbe = offlineOnly && await page.evaluate(() =>
        window.__offlinePolicyE2E.some(item => item.directive === 'connect-src'
          && item.blockedURI.includes('offline-websocket-probe.invalid')));
      check('Off-origin WebSocket probe is blocked before network access',
        (interceptedProbe && probe.status === 'closed') || (cspBlockedProbe && probe.status === 'error'),
        { interceptedProbe, cspBlockedProbe, probe });
      requestCaptureMode = 'boot-title';
      requestCaptureScope = 'local';
    }
    check('Application boots to Title without the startup error panel',
      await page.locator('#startup-status').evaluate(element => element.hidden));
    if (offlineOnly) {
      check('Local-only Title omits Multiplayer, About, What\'s New and all community links',
        await page.locator('button[data-go="Multiplayer"], [data-about], [data-news], a[href^="https://"]').count() === 0);
      check('Local-only Title keeps Settings, Solo, Deck Builder and Replays',
        await page.locator('[data-settings]').count() === 1
          && await page.locator('button[data-go="Setup"]').count() === 1
          && await page.locator('button[data-go="DeckEditor"]').count() === 1
          && await page.locator('button[data-go="Watch"]').count() === 1);
      check('Local-only build does not mount streamed music controls',
        await page.locator('.music-btn').count() === 0);
      if (serverMode === 'preview') {
        const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
        check('Local-only production build enforces same-origin Content Security Policy',
          !!csp && csp.includes("connect-src 'self'") && csp.includes("img-src 'self'") && csp.includes("object-src 'none'"), csp);
      }
    }
    check('Boot and Title do not call online account or authentication APIs',
      accountRequests.length === 0, accountRequests);
    const fontReport = await page.evaluate(async () => {
      const assets = await Promise.all([
        '/fonts/tektur-variable.ttf',
        '/fonts/cairo-variable.ttf',
      ].map(async path => {
        try {
          const response = await fetch(path, { cache: 'no-store' });
          const bytes = await response.arrayBuffer();
          return {
            path,
            status: response.status,
            contentType: response.headers.get('content-type'),
            bytes: bytes.byteLength,
          };
        } catch (error) {
          return { path, error: error instanceof Error ? error.message : String(error) };
        }
      }));
      const load = async (family, font, sample) => {
        try {
          const faces = await document.fonts.load(font, sample);
          return { family, count: faces.length, statuses: faces.map(face => face.status) };
        } catch (error) {
          return { family, error: error instanceof Error ? error.message : String(error) };
        }
      };
      const faces = await Promise.all([
        load('Tektur', '400 16px Tektur', 'YGO Duel'),
        load('Cairo', '400 16px Cairo', 'مرحبا'),
      ]);
      return { assets, faces };
    });
    const fontLoadsPassed = fontReport.assets.every(asset => asset.status === 200 && asset.bytes > 0)
      && fontReport.faces.every(face => face.count > 0 && face.status ? face.status === 'loaded' : face.statuses?.every(status => status === 'loaded'));
    check('Local Tektur and Cairo font files load for Latin and Arabic text', fontLoadsPassed,
      { ...fontReport, requestResponses: localFontResponses, requestFailures: localFontFailures, consoleErrors: localFontConsoleErrors });
    check('Local font requests use same-origin /fonts assets',
      localFontRequests.some(item => item.path === '/fonts/tektur-variable.ttf')
        && localFontRequests.some(item => item.path === '/fonts/cairo-variable.ttf'),
      localFontRequests);
    check('Boot and local navigation make no Google Analytics or Google Fonts requests',
      externalRequests.every(item => !/(?:googletagmanager\.com|google-analytics\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i.test(item.url)),
      externalRequests.filter(item => /(?:googletagmanager\.com|google-analytics\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)/i.test(item.url)));
    check('Boot and local navigation do not load Google Tag Manager or send Google Analytics',
      analyticsRequests.length === 0, analyticsRequests);

    // Title ↔ Setup through the actual in-app header Back control.
    requestCaptureMode = 'setup';
    await page.locator('button[data-go="Setup"]').click();
    await waitScreen('Setup');
    check('Title → Setup renders the real Duel Setup screen', await page.locator('[data-back]').isVisible());
    await page.locator('[data-back]').click();
    await waitScreen('Title');
    requestCaptureMode = 'title-after-setup';
    check('Setup Back returns to Title', true);
    if (!offlineOnly) {
      check('Local boot and navigation do not create a YouTube player automatically',
        !(await page.evaluate(() => window.__musicE2E?.playerCreated)));
      await page.locator('.music-btn').click();
      await page.locator('.music-sheet [data-toggle]').click();
      await page.waitForFunction(() => window.__musicE2E?.playerCreated
        && window.__musicE2E?.onError && window.__musicE2E?.onStateChange);
      check('An explicit Play action creates the YouTube player',
        await page.evaluate(() => window.__musicE2E?.playerCreated === true));
      check('YouTube callbacks tolerate temporarily unavailable video metadata',
        pageErrors.length === 0);
    } else {
      check('Offline-only build never creates a YouTube player',
        !(await page.evaluate(() => window.__musicE2E?.playerCreated)));
    }

    // Browser Back/Forward must restore the route whose state is already in history.
    requestCaptureMode = 'setup-history';
    await page.locator('button[data-go="Setup"]').click();
    await waitScreen('Setup');
    await page.evaluate(() => history.back());
    await waitScreen('Title');
    await page.evaluate(() => history.forward());
    await waitScreen('Setup');
    check('Browser Back and Forward restore Title and Setup without NavigationError',
      await page.locator('[data-back]').isVisible());
    await page.locator('[data-back]').click();
    await waitScreen('Title');
    requestCaptureMode = 'title-after-history';

    // Watch route and its own Back handler; do not start a replay.
    requestCaptureMode = 'watch-selector';
    await page.locator('button[data-go="Watch"]').click();
    await waitScreen('Watch');
    check('Title → Watch renders the replay selector without starting a duel',
      await page.getByRole('button', { name: /Watch Duel/i }).isVisible());
    await page.locator('[data-back]').click();
    await waitScreen('Title');
    requestCaptureMode = 'title-after-watch';

    if (offlineOnly) {
      requestCaptureMode = 'offline-direct-lobby';
      await page.goto(`${url}#lobby`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await waitScreen('Title');
      check('Offline-only build redirects a direct #lobby deep link to Title',
        await page.locator('button[data-go="Multiplayer"]').count() === 0
          && await page.locator('.mp-root').count() === 0);
      requestCaptureMode = 'offline-direct-duel';
      await page.goto(`${url}#duel=offline-probe`, { waitUntil: 'domcontentloaded', timeout: 45000 });
      await waitScreen('Title');
      check('Offline-only build redirects a direct duel invitation deep link to Title',
        await page.locator('button[data-go="Multiplayer"]').count() === 0
          && await page.locator('.mp-root').count() === 0);
      check('Offline-only deep links make no account or multiplayer API requests',
        seededAccountResponses.length === 0 && multiplayerApiRequests.length === 0,
        { seededAccountResponses, multiplayerApiRequests });
      requestCaptureMode = 'title-after-offline-link';
      requestCaptureScope = 'local';
    }

    // DeckEditor routing is checked from Title and Setup; CRUD and responsive layout remain in the existing test.
    requestCaptureMode = 'deck-editor-from-title';
    await page.locator('button[data-go="DeckEditor"]').click();
    await waitScreen('DeckEditor');
    check('Title → DeckEditor exposes its save and Back actions',
      await page.locator('[data-act="save"]').isVisible() && await page.locator('[data-act="back"]').isVisible());
    check('Deck Editor does not call online account or authentication APIs', accountRequests.length === 0, accountRequests);
    await page.locator('[data-act="back"]').click();
    await waitScreen('Title');
    requestCaptureMode = 'setup-edit-entry';
    await page.locator('button[data-go="Setup"]').click();
    await waitScreen('Setup');
    check('Setup exposes exactly four selectable CPU difficulty levels',
      await page.locator('[data-difficulty]').count() === 4);
    await page.locator('[data-difficulty="hard"]').click();
    check('CPU difficulty selection updates the radio state and persists locally',
      await page.locator('[data-difficulty="hard"]').getAttribute('aria-checked') === 'true'
        && await page.evaluate(() => localStorage.getItem('arcana-duel.cpu-level') === 'hard'));
    await page.locator('[data-edit]').click();
    requestCaptureMode = 'deck-editor-from-setup';
    await waitScreen('DeckEditor');
    await page.locator('[data-act="back"]').click();
    await waitScreen('Setup');
    requestCaptureMode = 'setup-after-edit';
    check('Setup → Edit Deck → Back restores Setup as the caller', true);
    check('Selected CPU difficulty survives navigation to Deck Editor and back',
      await page.locator('[data-difficulty="hard"]').getAttribute('aria-checked') === 'true');
    await page.locator('[data-back]').click();
    await waitScreen('Title');
    requestCaptureMode = 'title-after-edit';

    // Debug is deliberately hidden until the documented keyboard shortcut enables it.
    requestCaptureMode = 'debug-screen';
    check('Debug route is hidden before Alt+Shift+D', await page.locator('button[data-go="Debug"]').evaluate(button => button.hidden));
    await page.keyboard.press('Alt+Shift+D');
    await page.waitForFunction(() => !document.querySelector('button[data-go="Debug"]')?.hidden);
    await page.locator('button[data-go="Debug"]').click();
    await waitScreen('Debug');
    check('Alt+Shift+D enables Title → Debug and the Debug screen renders',
      await page.locator('[data-start]').isVisible());
    await page.locator('[data-back]').click();
    await waitScreen('Title');
    requestCaptureMode = 'settings-before-reload';

    // Settings: mutate the three remaining preferences, volume and mute, then reload and verify restoration.
    let settings = await openSettings();
    let rows = settings.locator(':scope [data-body] > .grid.gap-2 > button');
    check('Settings shows only the three supported saved preferences', await rows.count() === 3);
    await rows.nth(0).click();
    await rows.nth(1).click();
    await rows.nth(2).click();
    const storedPrefs = await page.evaluate(() => ({
      chain: localStorage.getItem('arcana-duel.chain'),
      fast: localStorage.getItem('arcana-duel.fast'),
      reduced: localStorage.getItem('arcana-duel.reduced-effects'),
    }));
    check('Chain, Speed and Effects controls write their production storage keys',
      storedPrefs.chain === 'always' && storedPrefs.fast === '1' && storedPrefs.reduced === '1', storedPrefs);
    const volume = settings.locator('input.volume');
    await volume.evaluate(input => {
      input.value = '37';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await settings.locator('button[data-mute]').click();
    const storedAudio = await page.evaluate(() => ({
      volume: localStorage.getItem('arcana-duel.volume'),
      muted: localStorage.getItem('arcana-duel.muted'),
    }));
    check('Volume slider and Mute persist to their production storage keys',
      Number(storedAudio.volume) === 0.37 && storedAudio.muted === '1', storedAudio);
    await closeDialog(settings);
    requestCaptureMode = 'boot-after-reload';
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 45000 });
    await waitScreen('Title');
    requestCaptureMode = 'settings-after-reload';
    settings = await openSettings();
    rows = settings.locator(':scope [data-body] > .grid.gap-2 > button');
    const restoredRows = await rows.allTextContents();
    const restoredVolume = await settings.locator('input.volume').inputValue();
    const restoredMute = await settings.locator('button[data-mute]').textContent();
    check('Full reload restores the three remaining Settings preferences',
      restoredRows.length === 3 && /Always/i.test(restoredRows[0]) && /Fast/i.test(restoredRows[1]) && /Reduced/i.test(restoredRows[2]), restoredRows);
    check('Full reload restores volume 37 and the muted state',
      restoredVolume === '37' && /Unmute/i.test(restoredMute ?? ''), { volume: restoredVolume, mute: restoredMute });
    await closeDialog(settings);

    // Exercise the local hologram asset path under the user's enabled preference.
    await page.evaluate(() => localStorage.setItem('arcana-duel.holograms', '1'));
    // Start a real Phaser duel, pause with Escape, resume, quit, then enter a second duel.
    requestCaptureMode = 'solo-setup-first';
    await page.locator('button[data-go="Setup"]').click();
    await waitScreen('Setup');
    await page.locator('[data-difficulty="expert"]').click();
    check('Player can choose Expert CPU difficulty before a duel',
      await page.locator('[data-difficulty="expert"]').getAttribute('aria-checked') === 'true');
    await page.getByRole('button', { name: /Begin Duel/i }).click();
    requestCaptureMode = 'solo-duel-first';
    await page.waitForFunction(() => !!window.__game, null, { timeout: 15000 });
    check('Browser E2E can inspect the live Phaser instance', true);
    await waitForDuel();
    check('Setup → Begin Duel creates an active Phaser DuelScene and OCG duel', true);
    check('Duel receives the selected Expert level',
      await page.evaluate(() => window.__game?.scene?.getScene?.('Duel')?.init0?.level === 'expert'));
    const handResUi = await page.evaluate(async () => {
      const scene = window.__game?.scene?.getScene?.('Duel');
      if (!scene?.onDuelEvent) throw new Error('Active DuelScene feedback handler is unavailable.');
      const pending = scene.onDuelEvent({ t: 'rpsResult', players: [0, 1], choices: [1, 3] });
      const banner = scene.children.list.filter(item => typeof item?.text === 'string').map(item => item.text).join('\\n');
      await pending;
      return {
        showsOutcome: /YOU WIN|YOU LOSE|DRAW/.test(banner),
        showsChoices: /ROCK/i.test(banner) && /SCISSORS/i.test(banner),
        localSide: scene.me,
        banner,
      };
    });
    check('HAND_RES result reaches the DuelScene and visibly reports both players’ choices and outcome',
      handResUi.showsOutcome && handResUi.showsChoices, handResUi);
    const playerHintUi = await page.evaluate(async () => {
      const scene = window.__game?.scene?.getScene?.('Duel');
      if (!scene?.onDuelEvent || !scene?.children?.list) throw new Error('Active DuelScene feedback handler is unavailable.');
      const id = 9_007_199_254_741_117n;
      await scene.onDuelEvent({ t: 'playerHint', player: scene.me, descriptionId: id, text: 'Cannot Special Summon', active: true });
      const overlay = scene.children.list.find(item => item.name === 'player-hint-overlay');
      const body = overlay?.list?.find(item => item.name === 'player-hint-text');
      const added = !!overlay?.active && !!body?.text?.includes('Cannot Special Summon');
      await scene.onDuelEvent({ t: 'playerHint', player: scene.me, descriptionId: id, active: false });
      const removed = !scene.children.list.some(item => item.name === 'player-hint-overlay');
      await scene.onDuelEvent({ t: 'playerHint', player: scene.me, descriptionId: id + 2n, active: true });
      const fallbackOverlay = scene.children.list.find(item => item.name === 'player-hint-overlay');
      const fallbackBody = fallbackOverlay?.list?.find(item => item.name === 'player-hint-text');
      const fallbackVisible = !!fallbackBody?.text?.includes('An effect hint is active.');
      const countBeforeOpponent = scene.playerHints.size;
      await scene.onDuelEvent({ t: 'playerHint', player: 1 - scene.me, descriptionId: id + 2n, active: true });
      const opponentWasHidden = scene.playerHints.size === countBeforeOpponent;
      return { added, removed, fallbackVisible, opponentWasHidden, hintId: id.toString() };
    });
    check('PLAYER_HINT renders persistently, removes by full 64-bit ID without requiring REMOVE text, and isolates the opponent seat',
      playerHintUi.added && playerHintUi.removed && playerHintUi.fallbackVisible && playerHintUi.opponentWasHidden,
      playerHintUi);
    await page.evaluate(async () => {
      const scene = window.__game?.scene?.getScene?.('Duel');
      if (scene) await scene.onDuelEvent({ t: 'playerHint', player: scene.me, descriptionId: 9_007_199_254_741_119n, active: false });
    });
    check('Starting a local Solo duel does not call online account or authentication APIs', accountRequests.length === 0, accountRequests);
    const hologramAsset = await page.evaluate(async () => {
      const image = new Image();
      image.src = '/ui/hologram-overlay.svg';
      await image.decode();
      return { width: image.naturalWidth, height: image.naturalHeight, complete: image.complete };
    });
    check('Local hologram overlay SVG is served and decodes in the real browser',
      hologramAsset.complete && hologramAsset.width === 512 && hologramAsset.height === 512
        && localHologramResponses.some(item => item.status === 200 && /image\/svg\+xml/i.test(item.contentType ?? '')),
      { hologramAsset, responses: localHologramResponses });
    const soloDuelExternalRequests = externalRequests.filter(item =>
      item.scope === 'local' && item.mode === 'solo-duel-first');
    check('Solo duel with Holograms enabled makes no off-origin HTTP(S) requests',
      soloDuelExternalRequests.length === 0, soloDuelExternalRequests);
    const localSoloExternalSockets = externalWebSockets.filter(item => {
      if (item.scope !== 'local') return false;
      const socketUrl = new URL(item.url);
      const appUrl = new URL(url);
      return !(socketUrl.hostname === appUrl.hostname && socketUrl.port === appUrl.port);
    });
    check('Local Solo does not open any external WebSocket connections',
      localSoloExternalSockets.length === 0, localSoloExternalSockets);
    const localSoloServiceRequests = sameOriginServiceRequests.filter(item => item.scope === 'local');
    check('Local Solo does not call TURN or relay service endpoints',
      localSoloServiceRequests.length === 0, localSoloServiceRequests);
    await openDuelMenu();
    await clickDuelButton('Resume');
    await page.waitForFunction(() => !window.__game?.scene?.getScene?.('Duel')?.overlay);
    check('Escape opens the duel menu and Resume closes it', true);
    await openDuelMenu();
    await clickDuelButton('Quit to Home');
    await waitScreen('Title');
    requestCaptureMode = 'title-after-solo-first';
    check('Quit to Home shuts down the first duel and returns to Title',
      await page.locator('#app canvas').count() === 0);

    requestCaptureMode = 'solo-setup-second';
    await page.locator('button[data-go="Setup"]').click();
    await waitScreen('Setup');
    await page.getByRole('button', { name: /Begin Duel/i }).click();
    requestCaptureMode = 'solo-duel-second';
    await waitForDuel();
    check('A second duel can be entered after the first duel was quit',
      await page.locator('#app canvas').count() === 1);
    await openDuelMenu();
    await clickDuelButton('Quit to Home');
    await waitScreen('Title');
    requestCaptureMode = 'title-after-solo-second';
    check('Second duel also quits cleanly to Title', await page.locator('#app canvas').count() === 0);

    if (offlineOnly && serverMode === 'preview') {
      const offlineCacheInfo = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration();
        const cacheName = (await caches.keys()).find(name => name.startsWith('ygo-duel-offline-'));
        const cache = cacheName ? await caches.open(cacheName) : null;
        const requests = cache ? await cache.keys() : [];
        const paths = requests.map(request => new URL(request.url).pathname);
        return {
          controlled: !!navigator.serviceWorker.controller,
          active: !!registration?.active,
          cacheName: cacheName ?? null,
          cachedFiles: requests.length,
          rootCached: paths.includes('/'),
          indexCached: paths.includes('/index.html'),
          csp: document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') ?? null,
        };
      });
      check('Offline-only service worker controls the page and has a complete app-shell cache',
        offlineCacheInfo.controlled && offlineCacheInfo.active && !!offlineCacheInfo.cacheName
          && offlineCacheInfo.cachedFiles >= 2 && offlineCacheInfo.rootCached && offlineCacheInfo.indexCached,
        offlineCacheInfo);
      report.offlineRuntime = offlineCacheInfo;
      requestCaptureMode = 'offline-cache-miss-probe';
      const offlineCacheMiss = await page.evaluate(async () => {
        const path = '/__offline_only_cache_miss_probe__.txt';
        const response = await fetch(path, { cache: 'no-store' });
        return {
          path,
          status: response.status,
          cacheStatus: response.headers.get('x-offline-cache'),
          resource: response.headers.get('x-offline-resource'),
        };
      });
      check('Offline-only same-origin cache misses fail locally without a network fallback',
        offlineCacheMiss.status === 504
          && offlineCacheMiss.cacheStatus === 'miss'
          && offlineCacheMiss.resource === offlineCacheMiss.path,
        offlineCacheMiss);
      report.offlineCacheMiss = offlineCacheMiss;
      requestCaptureMode = 'offline-cold-reload';
      await context.setOffline(true);
      await page.reload({ waitUntil: 'domcontentloaded', timeout: 90000 });
      await waitScreen('Title');
      check('Offline-only production app cold-reloads from cache with network disabled',
        await page.locator('button[data-go="Setup"]').isVisible());
      const cachedFont = await page.evaluate(async () => {
        const response = await fetch('/fonts/cairo-variable.ttf', { cache: 'no-store' });
        return { status: response.status, bytes: (await response.arrayBuffer()).byteLength };
      });
      check('Offline-only production app serves its Arabic font after cold reload without network',
        cachedFont.status === 200 && cachedFont.bytes > 0, cachedFont);
      requestCaptureMode = 'offline-cold-solo-duel';
      await page.locator('button[data-go="Setup"]').click();
      await waitScreen('Setup');
      await page.getByRole('button', { name: /Begin Duel/i }).click();
      await waitForDuel();
      check('Offline-only production app starts a real OCGCore Solo duel after cold offline reload',
        await page.evaluate(() => !!window.__game?.scene?.getScene?.('Duel')?.duel));
      await openDuelMenu();
      await clickDuelButton('Quit to Home');
      await waitScreen('Title');
      check('Offline-only Solo duel can quit cleanly while network remains disabled',
        await page.locator('#app canvas').count() === 0);
      await context.setOffline(false);
      requestCaptureMode = 'title-after-offline-cold-start';
    }
    check('Boot, Deck Editor and repeated local Solo duels remain account-API-free', accountRequests.length === 0, accountRequests);

    // Local routes must remain cross-origin silent. Permit only the explicitly user-initiated
    // YouTube IFrame script (the test stub normally means it is not requested at all).
    const unexpectedLocalExternalRequests = externalRequests.filter(item => {
      if (item.scope !== 'local') return false;
      const requestUrl = new URL(item.url);
      const explicitYouTubePlay = item.mode === 'title-after-setup'
        && requestUrl.hostname === 'www.youtube.com'
        && requestUrl.pathname === '/iframe_api'
        && item.method === 'GET'
        && item.resourceType === 'script';
      return !explicitYouTubePlay;
    });
    check('Boot, Title, Watch, Setup, Deck Editor, Settings and Solo have no unsolicited off-origin HTTP(S) requests',
      unexpectedLocalExternalRequests.length === 0, unexpectedLocalExternalRequests);
    const unexpectedLocalExternalSockets = externalWebSockets.filter(item => {
      if (item.scope !== 'local') return false;
      const socketUrl = new URL(item.url);
      const appUrl = new URL(url);
      return !(socketUrl.hostname === appUrl.hostname && socketUrl.port === appUrl.port);
    });
    check('Local app contexts do not open off-origin WebSockets',
      unexpectedLocalExternalSockets.length === 0, unexpectedLocalExternalSockets);
    const unexpectedLocalServiceRequests = sameOriginServiceRequests.filter(item => item.scope === 'local');
    check('Local app contexts do not call TURN or relay endpoints',
      unexpectedLocalServiceRequests.length === 0, unexpectedLocalServiceRequests);

    if (networkPolicy === 'deny-external-network') {
      const localExternalRequests = externalRequests.filter(item => item.scope === 'local');
      const localBlockedExternalRequests = blockedExternalRequests.filter(item => item.scope === 'local');
      const unexpectedExternalResponses = externalResponses.filter(item =>
        !(item.scope === 'diagnostic' && item.url === 'https://offline-http-probe.invalid/should-be-intercepted' && item.status === 504));
      check(offlineOnly
        ? 'Offline-only local journeys make no off-origin HTTP(S) attempts'
        : 'Network-denial diagnostic intercepted every off-origin HTTP(S) attempt',
        offlineOnly
          ? localExternalRequests.length === 0 && localBlockedExternalRequests.length === 0
          : externalRequests.length > 0 && blockedExternalRequests.length === externalRequests.length,
        {
          localAttempts: localExternalRequests.length,
          localBlocked: localBlockedExternalRequests.length,
          allDiagnosticAttempts: externalRequests.length,
          blocked: blockedExternalRequests.length,
        });
      check('Network-denial diagnostic received no unexpected off-origin HTTP(S) responses',
        unexpectedExternalResponses.length === 0, unexpectedExternalResponses);
    }
    const noNavigationError = await page.evaluate(() => document.body.dataset.screen !== 'NavigationError');
    check('Final route state is not NavigationError', noNavigationError);
    check('No uncaught browser page errors', pageErrors.length === 0, pageErrors);
    report.pageErrors = pageErrors;
    report.consoleErrors = consoleErrors;
    report.accountRequests = accountRequests;
    report.analyticsRequests = analyticsRequests;
    report.multiplayerApiRequests = multiplayerApiRequests;
    report.externalRequests = externalRequests;
    report.blockedExternalRequests = blockedExternalRequests;
    report.externalResponses = externalResponses;
    report.externalWebSockets = externalWebSockets;
    report.blockedExternalWebSockets = blockedExternalWebSockets;
    report.localHologramResponses = localHologramResponses;
    report.seededAccountResponses = seededAccountResponses;
    report.cspViolations = page ? await page.evaluate(() => window.__offlinePolicyE2E ?? []).catch(() => []) : [];
    report.sameOriginServerErrors = sameOriginServerErrors;
    const externalByMode = {};
    const externalByModeHostType = {};
    for (const item of externalRequests) {
      const host = new URL(item.url).hostname;
      externalByMode[item.mode] = (externalByMode[item.mode] ?? 0) + 1;
      const key = `${item.mode} | ${host} | ${item.resourceType}`;
      externalByModeHostType[key] = (externalByModeHostType[key] ?? 0) + 1;
    }
    report.externalRequestSummary = {
      total: externalRequests.length,
      byMode: externalByMode,
      byModeHostAndResourceType: externalByModeHostType,
      distinctHosts: [...new Set(externalRequests.map(item => new URL(item.url).hostname))].sort(),
    };
    report.networkCapture = {
      policy: networkPolicy,
      requestsBlocked: networkPolicy === 'deny-external-network',
      blockedProtocolScope: 'off-origin HTTP(S) and WebSocket',
      websocketConnectionsBlocked: networkPolicy === 'deny-external-network',
      blockedExternalRequestCount: blockedExternalRequests.length,
      blockedExternalWebSocketCount: blockedExternalWebSockets.length,
      perScreenModes: true,
    };
    report.sameOriginServiceRequests = sameOriginServiceRequests;
    report.sameOriginServerErrors = sameOriginServerErrors;
    report.localFontRequests = localFontRequests;
    report.localFontResponses = localFontResponses;
    report.localFontFailures = localFontFailures;
    report.cardImageRequests = cardImageRequests;
    report.localFontConsoleErrors = localFontConsoleErrors;
    report.localHologramResponses = localHologramResponses;
    report.seededAccountResponses = seededAccountResponses;
    report.cspViolations = page ? await page.evaluate(() => window.__offlinePolicyE2E ?? []).catch(() => []) : [];
    check('Missing card artwork never generates full-face or Field Mat image requests', cardImageRequests.length === 0, cardImageRequests);
    report.cardImageRequests = cardImageRequests;
    report.status = 'passed';
    report.screenshot = `reports/${reportStem}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.status = 'failed';
    report.error = error instanceof Error ? error.stack ?? error.message : String(error);
    report.pageErrors = pageErrors;
    report.consoleErrors = consoleErrors;
    report.accountRequests = accountRequests;
    report.analyticsRequests = analyticsRequests;
    report.multiplayerApiRequests = multiplayerApiRequests;
    report.externalRequests = externalRequests;
    report.blockedExternalRequests = blockedExternalRequests;
    report.externalResponses = externalResponses;
    report.externalWebSockets = externalWebSockets;
    report.blockedExternalWebSockets = blockedExternalWebSockets;
    report.localHologramResponses = localHologramResponses;
    report.seededAccountResponses = seededAccountResponses;
    report.cspViolations = page ? await page.evaluate(() => window.__offlinePolicyE2E ?? []).catch(() => []) : [];
    report.sameOriginServerErrors = sameOriginServerErrors;
    const externalByMode = {};
    const externalByModeHostType = {};
    for (const item of externalRequests) {
      const host = new URL(item.url).hostname;
      externalByMode[item.mode] = (externalByMode[item.mode] ?? 0) + 1;
      const key = `${item.mode} | ${host} | ${item.resourceType}`;
      externalByModeHostType[key] = (externalByModeHostType[key] ?? 0) + 1;
    }
    report.externalRequestSummary = {
      total: externalRequests.length,
      byMode: externalByMode,
      byModeHostAndResourceType: externalByModeHostType,
      distinctHosts: [...new Set(externalRequests.map(item => new URL(item.url).hostname))].sort(),
    };
    report.networkCapture = {
      policy: networkPolicy,
      requestsBlocked: networkPolicy === 'deny-external-network',
      blockedProtocolScope: 'off-origin HTTP(S) and WebSocket',
      websocketConnectionsBlocked: networkPolicy === 'deny-external-network',
      blockedExternalRequestCount: blockedExternalRequests.length,
      blockedExternalWebSocketCount: blockedExternalWebSockets.length,
      perScreenModes: true,
    };
    report.sameOriginServiceRequests = sameOriginServiceRequests;
    report.sameOriginServerErrors = sameOriginServerErrors;
    if (page) {
      report.offlineRuntimeDiagnostics = await page.evaluate(async () => {
        const registrations = await navigator.serviceWorker.getRegistrations();
        const names = await caches.keys();
        const cacheDetails = await Promise.all(names.map(async name => {
          const cache = await caches.open(name);
          const keys = await cache.keys();
          return { name, count: keys.length, urls: keys.map(request => new URL(request.url).pathname).slice(0, 24) };
        }));
        return {
          controller: navigator.serviceWorker.controller?.scriptURL ?? null,
          registrations: registrations.map(item => ({
            scope: item.scope,
            active: item.active?.state ?? null,
            installing: item.installing?.state ?? null,
            waiting: item.waiting?.state ?? null,
          })),
          cacheDetails,
        };
      }).catch(error => ({ error: String(error) }));
    }
    try { if (page) await page.screenshot({ path: screenshotPath, fullPage: true, timeout: 10000 }); } catch { /* Preserve the original failure. */ }
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.error(report.error);
    throw error;
  } finally {
    await browser?.close().catch(() => undefined);
    if (server.exitCode === null) server.kill('SIGTERM');
  }
}

run().catch(() => { process.exitCode = 1; });
