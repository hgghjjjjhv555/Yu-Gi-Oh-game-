import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const root = process.cwd();
const appUrl = 'http://127.0.0.1:4179/';
const proxyOrigin = 'http://127.0.0.1:4180';
const reportPath = resolve(root, 'reports/card-image-browser-e2e.json');
const vite = resolve(root, 'node_modules/vite/bin/vite.js');
const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);

async function waitForServer(server, output) {
  for (let attempt = 0; attempt < 90; attempt++) {
    if (server.exitCode !== null) throw new Error('Vite exited early:\n' + output());
    try {
      if ((await fetch(appUrl)).ok) return;
    } catch { /* Vite is starting. */ }
    await delay(1000);
  }
  throw new Error('Vite did not become ready:\n' + output());
}

async function run() {
  await mkdir(resolve(root, 'reports'), { recursive: true });
  let serverOutput = '';
  const server = spawn(process.execPath, [vite, '--host', '127.0.0.1', '--port', '4179', '--strictPort'], {
    cwd: root,
    env: { ...process.env, CI: '1', VITE_CARD_IMAGE_BASE: proxyOrigin + '/cards/' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });
  server.stderr.on('data', chunk => { serverOutput = (serverOutput + chunk.toString()).slice(-12000); });

  let browser;
  let page;
  const proxy = createServer(async (request, response) => {
    const code = new URL(request.url ?? '/', proxyOrigin).pathname.split('/').pop()?.replace(/\.jpg$/, '');
    response.setHeader('cache-control', 'no-store');
    if (code === '89631140') {
      response.writeHead(200, { 'content-type': 'image/png' });
      response.end(png);
    } else if (code === '89631141') {
      response.writeHead(404, { 'access-control-allow-origin': appUrl.slice(0, -1) });
      response.end('not found');
    } else if (code === '89631142') {
      await delay(8500);
      response.destroy();
    } else {
      if (code === '89631143' || code === '89631146') await delay(450);
      response.writeHead(200, {
        'content-type': 'image/png',
        'access-control-allow-origin': appUrl.slice(0, -1),
      });
      response.end(png);
    }
  });
  await new Promise((resolve, reject) => {
    proxy.once('error', reject);
    proxy.listen(4180, '127.0.0.1', resolve);
  });
  const routedRequests = [];

  const report = {
    title: 'Real Phaser card-image loader browser regression',
    status: 'running',
    browser: 'Chromium',
    proxy: 'Real local cross-origin HTTP server at 127.0.0.1:4180',
    scenarios: [],
    routedRequests,
    limitations: [
      'Exercises the production setCardTexture/loadCard path and the real Phaser TextureManager in the running Vite application.',
      'The controlled proxy responses verify browser CORS and image-loader semantics only; they do not establish external wsrv.nl availability, reliability, content correctness, or licensing.',
      'The image bytes are a deterministic valid PNG fixture, not a production card artwork sample.',
    ],
  };

  try {
    await waitForServer(server, () => serverOutput);
    browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await context.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem('arcana-duel.reduced-effects', '1');
    });
    page = await context.newPage();
    page.setDefaultTimeout(45000);

    page.on('request', request => {
      if (request.url().startsWith(proxyOrigin + '/cards/')) {
        const requestUrl = new URL(request.url());
        const code = requestUrl.pathname.split('/').pop()?.replace(/\.jpg$/, '');
        routedRequests.push({ url: request.url(), pathname: requestUrl.pathname, code });
      }
    });

    await page.goto(appUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForFunction(() => document.body.dataset.screen === 'Title', null, { timeout: 60000 });
    await page.locator('button[data-go="Setup"]').click();
    await page.getByRole('button', { name: /Begin Duel/i }).click();
    await page.waitForFunction(() => {
      const game = window.__game;
      if (!game || !game.scene?.isActive?.('Duel')) return false;
      try {
        const scene = game.scene.getScene('Duel');
        return !!scene.duel?.players?.[0]?.deck?.length && !!scene.duel?.players?.[1]?.deck?.length;
      } catch { return false; }
    }, null, { timeout: 120000 });

    report.scenarios = await page.evaluate(async () => {
      const [{ setCardTexture }, { cardKey, BACK }] = await Promise.all([
        import('/src/ui/cardLoader.ts'),
        import('/src/ui/cardArt.ts'),
      ]);
      const scene = window.__game.scene.getScene('Duel');
      const checks = [];
      const check = (name, passed, detail) => {
        checks.push({ name, passed: !!passed, ...(detail ? { detail } : {}) });
        if (!passed) throw new Error('Card image browser assertion failed: ' + name + (detail ? ' (' + detail + ')' : ''));
      };
      const waitUntil = async (predicate, timeoutMs = 10000) => {
        const end = performance.now() + timeoutMs;
        while (performance.now() < end) {
          if (predicate()) return true;
          await new Promise(resolve => setTimeout(resolve, 25));
        }
        return predicate();
      };
      const textureReady = async id => {
        const key = cardKey(id);
        const ready = await waitUntil(() => scene.textures.exists(key));
        if (ready) {
          const source = scene.textures.get(key).getSourceImage();
          return source?.width === 300 && source?.height === 438;
        }
        return false;
      };
      const addImage = id => {
        const image = scene.add.image(0, 0, BACK);
        setCardTexture(image, id);
        return image;
      };

      const successId = 'ocg_89631139';
      const successImage = addImage(successId);
      check('CORS success: real loader adds a decoded 300×438 texture to Phaser', await textureReady(successId));
      check('CORS success: card GameObject switches from card-back to its face texture',
        successImage.texture.key === cardKey(successId), successImage.texture.key);

      const corsId = 'ocg_89631140';
      const corsImage = addImage(corsId);
      check('CORS rejection: missing Access-Control-Allow-Origin does not create a texture',
        await waitUntil(() => corsImage.getData('cardId') === null) && !scene.textures.exists(cardKey(corsId)), `cardId=${String(corsImage.getData('cardId'))}; texture=${scene.textures.exists(cardKey(corsId))}`);

      const httpId = 'ocg_89631141';
      const httpImage = addImage(httpId);
      check('HTTP 404: failed response settles without creating a texture',
        await waitUntil(() => httpImage.getData('cardId') === null) && !scene.textures.exists(cardKey(httpId)));

      const timeoutId = 'ocg_89631142';
      const timeoutImage = addImage(timeoutId);
      check('Loader timeout: stalled image request settles at the configured 8-second bound',
        await waitUntil(() => timeoutImage.getData('cardId') === null, 9000) && !scene.textures.exists(cardKey(timeoutId)));

      const firstId = 'ocg_89631143';
      const secondId = 'ocg_89631145';
      const reassignedImage = scene.add.image(0, 0, BACK);
      setCardTexture(reassignedImage, firstId);
      setCardTexture(reassignedImage, secondId);
      check('Reassignment: latest card texture wins while the earlier request completes',
        await textureReady(secondId));
      await new Promise(resolve => setTimeout(resolve, 600));
      check('Reassignment: late completion for the old card cannot replace the current face',
        reassignedImage.getData('cardId') === secondId && reassignedImage.texture.key === cardKey(secondId));

      const destroyedId = 'ocg_89631146';
      const destroyedImage = addImage(destroyedId);
      destroyedImage.destroy();
      const destroyedState = { active: destroyedImage.active, texture: destroyedImage.texture?.key ?? null };
      await new Promise(resolve => setTimeout(resolve, 700));
      check('Destroy pending image: Phaser destroys the GameObject before the request resolves',
        !destroyedImage.active && !destroyedImage.scene, `active=${destroyedImage.active}; scene=${String(destroyedImage.scene)}`);
      check('Destroy pending image: late completion does not mutate the destroyed GameObject',
        destroyedImage.active === destroyedState.active && (destroyedImage.texture?.key ?? null) === destroyedState.texture);

      for (const image of [successImage, corsImage, httpImage, timeoutImage, reassignedImage]) image.destroy();
      return checks;
    });

    report.status = 'passed';
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.log(JSON.stringify(report, null, 2));
  } catch (error) {
    report.status = 'failed';
    report.error = error instanceof Error ? error.stack ?? error.message : String(error);
    await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n');
    console.error(report.error);
    throw error;
  } finally {
    await browser?.close().catch(() => undefined);
    await new Promise(resolve => proxy.close(resolve));
    if (server.exitCode === null) server.kill('SIGTERM');
  }
}

run().catch(() => { process.exitCode = 1; });
