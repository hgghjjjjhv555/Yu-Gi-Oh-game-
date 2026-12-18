import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const role = process.env.ROLE;
const roomCode = process.env.ROOM_CODE;
const endpoint = process.env.TURN_CONFIG_URL || "https://duelorigins.online/turn";
if (!["host", "guest"].includes(role) || !/^[A-HJ-NP-Z2-9]{12}$/.test(roomCode || "")) {
  throw new Error("Missing or invalid peer role/room code.");
}

const protocolSource = readFileSync(new URL("../src/multiplayer/protocol.ts", import.meta.url), "utf8");
const appId = protocolSource.match(/export const APP_ID = '([^']+)'/)?.[1];
if (!appId) throw new Error("Could not read the app's pinned multiplayer APP_ID.");

const response = await fetch(endpoint, { signal: AbortSignal.timeout(15_000) });
if (!response.ok) throw new Error(`TURN endpoint returned HTTP ${response.status}`);
const payload = await response.json();
const rawServers = Array.isArray(payload) ? payload : (payload?.iceServers ?? payload?.servers ?? []);
const turnConfig = rawServers.map((server) => {
  const urls = Array.isArray(server?.urls) ? server.urls : server?.urls ? [server.urls] : [];
  return {
    urls: urls.filter((url) => /^turns?:/i.test(url) && !/:53(?:\\?|$)/.test(url)),
    username: server?.username,
    credential: server?.credential
  };
}).filter((server) => server.urls.length > 0 &&
  typeof server.username === "string" && server.username.length > 0 &&
  typeof server.credential === "string" && server.credential.length > 0);
if (turnConfig.length === 0) throw new Error("Deployed /turn endpoint returned no usable TURN credentials.");

const vite = spawn(process.execPath, [
  "node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", "4173", "--strictPort"
], { stdio: "ignore" });
let browser;
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    try {
      const check = await fetch("http://127.0.0.1:4173/tests/browser/external-turn-peer.html");
      if (check.ok) { ready = true; break; }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  if (!ready) throw new Error("Vite test page did not become ready.");

  browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
  const page = await browser.newPage();
  await page.addInitScript({ content:
    `window.__APP_ID__ = ${JSON.stringify(appId)}; window.__TURN_ICE_SERVERS__ = ${JSON.stringify(turnConfig)};`
  });
  await page.goto(
    `http://127.0.0.1:4173/tests/browser/external-turn-peer.html?role=${role}&code=${roomCode}`,
    { waitUntil: "domcontentloaded" }
  );
  await page.waitForFunction(() => window.__TURN_PEER_RESULT__?.status, null, { timeout: 170_000 });
  const result = await page.evaluate(() => window.__TURN_PEER_RESULT__);
  if (result?.status !== "PASS" || result?.relayOnly !== true || result?.echoComplete !== true) {
    throw new Error(`Peer result was not successful: ${result?.reason ?? "missing result"}; errors=${(result?.errorCodes ?? []).join(",")}`);
  }
  await new Promise((resolve) => setTimeout(resolve, 1500));
  process.stdout.write(JSON.stringify({
    result: "PASS",
    role,
    peerConnected: true,
    relayOnly: true,
    echoComplete: true,
    turnServerObjectCount: turnConfig.length,
    relaySet: "same own-plus-five-public selection as app",
    roomCode: "redacted",
    credentials: "redacted",
    candidateAddresses: "redacted",
    errorCodes: result.errorCodes
  }, null, 2) + "\n");
} catch (error) {
  process.stderr.write(`Cross-runner TURN peer failed (${role}): ${String(error?.message ?? error).slice(0, 220)}. Credentials and candidate addresses were not logged.\n`);
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  vite.kill("SIGTERM");
}
