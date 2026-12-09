// Web-All — WebRTC demo
// A self-contained two-peer WebRTC connection running entirely on this page.
// No external signaling server is required: the two RTCPeerConnections exchange
// descriptions directly through message passing.

(function initWebRTC() {
  const log = (msg, type = "info") => {
    const el = document.getElementById("webrtc-log");
    if (!el) return;
    const line = document.createElement("div");
    line.className = type;
    line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    el.appendChild(line);
    el.scrollTop = el.scrollHeight;
  };

  const status = (ok) => {
    const el = document.getElementById("webrtc-status");
    if (!el) return;
    el.className = `status ${ok ? "ok" : "err"}`;
    el.querySelector(".dot");
    const txt = el.querySelector(".status-text") || el;
    txt.textContent = ok ? "WebRTC ready" : "WebRTC unavailable";
  };

  const localVideo = document.getElementById("webrtc-local");
  const remoteVideo = document.getElementById("webrtc-remote");
  const btnConnect = document.getElementById("webrtc-connect");
  const btnClose = document.getElementById("webrtc-close");
  const btnSend = document.getElementById("webrtc-send");
  const msgInput = document.getElementById("webrtc-msg");

  if (!window.RTCPeerConnection) {
    log("RTCPeerConnection not supported in this browser", "err");
    status(false);
    if (btnConnect) btnConnect.disabled = true;
    return;
  }

  status(true);
  log("WebRTC supported. Click Connect to start the local peer pair.", "info");

  let pc1, pc2;
  let channel1, channel2;

  const configuration = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

  // Create a media stream from a silent canvas (no camera/mic permissions needed)
  async function createLocalStream() {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext("2d");
    let hue = 0;
    function draw() {
      ctx.fillStyle = `hsl(${hue}, 70%, 50%)`;
      ctx.fillRect(0, 0, 640, 360);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 40px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("LOCAL STREAM", 320, 180);
      hue = (hue + 2) % 360;
      requestAnimationFrame(draw);
    }
    draw();
    const stream = canvas.captureStream(30);
    const track = stream.getVideoTracks()[0];
    log("Local video track created from canvas");
    return stream;
  }

  async function connect() {
    if (pc1) return;
    log("Creating peer connections...");

    pc1 = new RTCPeerConnection(configuration);
    pc2 = new RTCPeerConnection(configuration);

    // ICE candidate exchange (simulated signaling)
    pc1.onicecandidate = (e) => {
      if (e.candidate) pc2.addIceCandidate(e.candidate).catch((err) => log("pc2 addIceCandidate error: " + err, "err"));
    };
    pc2.onicecandidate = (e) => {
      if (e.candidate) pc1.addIceCandidate(e.candidate).catch((err) => log("pc1 addIceCandidate error: " + err, "err"));
    };

    // Track events
    pc1.ontrack = (e) => {
      log("PC1 received remote track");
      if (remoteVideo) remoteVideo.srcObject = e.streams[0];
    };
    pc2.ontrack = (e) => {
      log("PC2 received remote track");
      if (localVideo) localVideo.srcObject = e.streams[0];
    };

    // Data channels
    channel1 = pc1.createDataChannel("chat");
    pc2.ondatachannel = (e) => {
      channel2 = e.channel;
      setupDataChannel(channel2, "PC2");
    };

    setupDataChannel(channel1, "PC1");

    const stream = await createLocalStream();
    stream.getTracks().forEach((track) => pc1.addTrack(track, stream));
    log("Local stream added to PC1");

    const offer = await pc1.createOffer();
    await pc1.setLocalDescription(offer);
    await pc2.setRemoteDescription(offer);

    const answer = await pc2.createAnswer();
    await pc2.setLocalDescription(answer);
    await pc1.setRemoteDescription(answer);

    log("WebRTC connection established (local pair)");
    if (btnConnect) btnConnect.disabled = true;
    if (btnClose) btnClose.disabled = false;
    if (btnSend) btnSend.disabled = false;
    status(true);
  }

  function setupDataChannel(channel, peer) {
    if (!channel) return;
    channel.onopen = () => log(`${peer} data channel opened`);
    channel.onclose = () => log(`${peer} data channel closed`);
    channel.onmessage = (e) => log(`${peer} message: ${e.data}`);
    channel.onerror = (err) => log(`${peer} data channel error: ${err}`, "err");
  }

  function close() {
    try {
      if (channel1) channel1.close();
      if (channel2) channel2.close();
    } catch (e) {}
    try {
      if (pc1) pc1.close();
      if (pc2) pc2.close();
    } catch (e) {}
    pc1 = pc2 = channel1 = channel2 = null;
    if (localVideo) localVideo.srcObject = null;
    if (remoteVideo) remoteVideo.srcObject = null;
    log("Connection closed");
    if (btnConnect) btnConnect.disabled = false;
    if (btnClose) btnClose.disabled = true;
    if (btnSend) btnSend.disabled = true;
  }

  function send() {
    const text = msgInput && msgInput.value.trim();
    if (!text) return;
    if (channel1 && channel1.readyState === "open") {
      channel1.send(text);
      log("Sent: " + text);
      msgInput.value = "";
    } else {
      log("Data channel not open", "err");
    }
  }

  if (btnConnect) btnConnect.addEventListener("click", connect);
  if (btnClose) btnClose.addEventListener("click", close);
  if (btnSend) btnSend.addEventListener("click", send);
  if (msgInput) {
    msgInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") send();
    });
  }
  if (btnClose) btnClose.disabled = true;
  if (btnSend) btnSend.disabled = true;
})();
