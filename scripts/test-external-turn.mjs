import { chromium } from "playwright";

const endpoint = process.env.TURN_CONFIG_URL || "https://duelorigins.online/turn";
const response = await fetch(endpoint, { signal: AbortSignal.timeout(15_000) });
if (!response.ok) throw new Error(`TURN endpoint returned HTTP ${response.status}`);

const payload = await response.json();
const source = Array.isArray(payload) ? payload : (payload?.iceServers ?? payload?.servers ?? []);
const normalized = source.map((server) => ({
  urls: Array.isArray(server?.urls) ? server.urls : server?.urls ? [server.urls] : [],
  username: server?.username,
  credential: server?.credential,
}));
const turnServers = normalized.filter((server) =>
  server.urls.some((url) => /^turns?:/i.test(url)) &&
  typeof server.username === "string" && server.username.length > 0 &&
  typeof server.credential === "string" && server.credential.length > 0
);
if (turnServers.length === 0) {
  throw new Error("TURN endpoint returned no usable TURN URL with temporary credentials; secrets or deployment may be missing.");
}

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage();
  const result = await page.evaluate(async (iceServers) => {
    const config = { iceServers, iceTransportPolicy: "relay", bundlePolicy: "max-bundle" };
    const left = new RTCPeerConnection(config);
    const right = new RTCPeerConnection(config);
    const pendingForLeft = [];
    const pendingForRight = [];
    let leftRemoteReady = false;
    let rightRemoteReady = false;
    let candidateAddErrors = 0;

    left.onicecandidate = ({ candidate }) => {
      if (!candidate) return;
      if (rightRemoteReady) {
        void right.addIceCandidate(candidate).catch(() => { candidateAddErrors++; });
      } else pendingForRight.push(candidate);
    };
    right.onicecandidate = ({ candidate }) => {
      if (!candidate) return;
      if (leftRemoteReady) {
        void left.addIceCandidate(candidate).catch(() => { candidateAddErrors++; });
      } else pendingForLeft.push(candidate);
    };

    const leftChannel = left.createDataChannel("external-turn-smoke");
    let rightChannel;
    let resolveRightChannel;
    const rightChannelReady = new Promise((resolve) => { resolveRightChannel = resolve; });
    right.ondatachannel = (event) => {
      rightChannel = event.channel;
      resolveRightChannel(rightChannel);
    };

    const timeout = (label, ms = 45_000) => new Promise((_, reject) =>
      setTimeout(() => reject(new Error(label)), ms)
    );
    const waitOpen = new Promise((resolve, reject) => {
      leftChannel.addEventListener("open", resolve, { once: true });
      leftChannel.addEventListener("error", () => reject(new Error("TURN data channel error")), { once: true });
    });
    const offer = await left.createOffer();
    await left.setLocalDescription(offer);
    await right.setRemoteDescription(left.localDescription);
    rightRemoteReady = true;
    for (const candidate of pendingForRight.splice(0)) {
      try { await right.addIceCandidate(candidate); } catch { candidateAddErrors++; }
    }

    const answer = await right.createAnswer();
    await right.setLocalDescription(answer);
    await left.setRemoteDescription(right.localDescription);
    leftRemoteReady = true;
    for (const candidate of pendingForLeft.splice(0)) {
      try { await left.addIceCandidate(candidate); } catch { candidateAddErrors++; }
    }

    await Promise.race([
      Promise.all([waitOpen, rightChannelReady]),
      timeout("Timed out waiting for both TURN-only data channels")
    ]);

    const echoed = new Promise((resolve, reject) => {
      leftChannel.addEventListener("message", (event) => {
        if (event.data === "TURN_SMOKE_ACK") resolve();
      });
      setTimeout(() => reject(new Error("Timed out waiting for TURN data-channel echo")), 10_000);
    });
    rightChannel.addEventListener("message", (event) => {
      if (event.data === "TURN_SMOKE_PING") rightChannel.send("TURN_SMOKE_ACK");
    });
    leftChannel.send("TURN_SMOKE_PING");
    await echoed;

    const stats = await left.getStats();
    const transport = [...stats.values()].find((item) =>
      item.type === "transport" && item.selectedCandidatePairId
    );
    const pair = transport
      ? stats.get(transport.selectedCandidatePairId)
      : [...stats.values()].find((item) =>
          item.type === "candidate-pair" && item.state === "succeeded" && item.nominated
        );
    if (!pair) throw new Error("No selected ICE candidate pair was reported");
    const local = stats.get(pair.localCandidateId);
    const remote = stats.get(pair.remoteCandidateId);
    const summary = {
      connectionState: left.connectionState,
      dataChannelState: leftChannel.readyState,
      localCandidateType: local?.candidateType ?? "unknown",
      remoteCandidateType: remote?.candidateType ?? "unknown",
      candidatePairState: pair.state,
      protocol: pair.protocol ?? "unknown",
      candidateAddErrors,
      bytesSent: pair.bytesSent ?? 0,
      bytesReceived: pair.bytesReceived ?? 0,
    };
    left.close();
    right.close();
    return summary;
  }, turnServers);

  if (result.localCandidateType !== "relay" || result.remoteCandidateType !== "relay") {
    throw new Error("ICE did not select relay candidates at both ends; relay-only requirement was not satisfied.");
  }
  if (result.dataChannelState !== "open" || result.candidatePairState !== "succeeded") {
    throw new Error("TURN candidate pair was not usable for the data channel.");
  }
  process.stdout.write(JSON.stringify({
    result: "PASS",
    endpointStatus: response.status,
    usableTurnServerCount: turnServers.length,
    selectedCandidateTypes: [result.localCandidateType, result.remoteCandidateType],
    selectedProtocol: result.protocol,
    connectionState: result.connectionState,
    dataChannelState: result.dataChannelState,
    candidateAddErrors: result.candidateAddErrors,
    bytesSent: result.bytesSent,
    bytesReceived: result.bytesReceived,
    credentials: "redacted",
    candidateAddresses: "redacted",
  }, null, 2) + "\n");
} catch (error) {
  const message = String(error?.message ?? error).replace(/(username|credential)\s*[:=]\s*[^\s,;]+/gi, "$1=[redacted]");
  process.stderr.write(`External TURN smoke failed: ${message.slice(0, 240)}\n`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
