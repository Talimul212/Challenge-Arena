import { toast } from "react-toastify";
import { publicRequest } from "../requestMethod";
import { getErrorMessage } from "./errorMessage";
import { onRealtime } from "./realtime";

// Audio and video calls between two students of a private chat.
// The phones talk to each other directly (WebRTC). The server only passes
// the connection data, so a call works even when the live connection does
// not: the phones ask the server about the call every second or two.
//
// One call at a time, for the whole app. The call screen (CallLayer) shows
// this state; the chat's call buttons use startCall.

const IDLE = { phase: "idle" };
let state = IDLE;
const listeners = new Set();
const setState = (change) => {
  state = change === IDLE ? IDLE : { ...state, ...change };
  listeners.forEach((listener) => listener());
};
export const subscribeCall = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getCallState = () => state;

const api = {
  servers: () => publicRequest.get("/calls/ice").then((r) => r.data.data),
  start: (body) => publicRequest.post("/calls", body).then((r) => r.data.data),
  read: (id) => publicRequest.get(`/calls/${id}`).then((r) => r.data.data),
  answer: (id, answer) =>
    publicRequest
      .post(`/calls/${id}/answer`, { answer })
      .then((r) => r.data.data),
  ice: (id, candidates) =>
    publicRequest.post(`/calls/${id}/ice`, { candidates }),
  decline: (id) => publicRequest.post(`/calls/${id}/decline`),
  end: (id, reason) => publicRequest.post(`/calls/${id}/end`, { reason }),
};

// ---- the parts of the call now
let pc = null;
let local = null;
let callId = null;
let offerSdp = null;
let isSdpSent = false;
let hasRemote = false;
let usedIce = 0;
let iceQueue = [];
let iceTimer = null;
let pollTimer = null;
let connectTimer = null;
let dropTimer = null;
const declined = new Set(); // calls this phone said no to

const STUN = [
  {
    urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"],
  },
];
let servers = { list: null, until: 0 };
const iceServers = async () => {
  if (servers.list && servers.until > Date.now()) return servers.list;
  try {
    const data = await api.servers();
    servers = { list: data.iceServers, until: Date.now() + 6 * 3600 * 1000 };
    return data.iceServers;
  } catch {
    return STUN;
  }
};

// ---- sounds: a soft tone while calling, a ring for an incoming call
let audio = null;
let toneTimer = null;
const playTone = (notes, volume) => {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    let at = audio.currentTime;
    notes.forEach(([frequency, seconds]) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(volume, at + 0.03);
      gain.gain.linearRampToValueAtTime(0, at + seconds);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + seconds + 0.05);
      at += seconds + 0.08;
    });
  } catch {
    // No sound on this phone: the screen still shows the call.
  }
};
const startTone = (kind) => {
  stopTone();
  const once =
    kind === "ring"
      ? () => {
          playTone(
            [
              [880, 0.25],
              [660, 0.25],
              [880, 0.25],
              [660, 0.25],
            ],
            0.12,
          );
          navigator.vibrate?.([300, 150, 300]);
        }
      : () => playTone([[440, 1.1]], 0.05);
  once();
  toneTimer = setInterval(once, kind === "ring" ? 2200 : 3500);
};
const stopTone = () => {
  clearInterval(toneTimer);
  toneTimer = null;
  navigator.vibrate?.(0);
};

// ---- helpers
const mediaFor = (kind, facing = "user") =>
  navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true },
    video:
      kind === "video"
        ? {
            facingMode: facing,
            width: { ideal: 640 },
            height: { ideal: 480 },
          }
        : false,
  });

const canCall = () =>
  !!(window.RTCPeerConnection && navigator.mediaDevices?.getUserMedia);

// Waits until the phone knows its addresses (at most 2.5 seconds).
const gathered = (conn) =>
  new Promise((resolve) => {
    if (conn.iceGatheringState === "complete") return resolve();
    const done = () => {
      clearTimeout(timer);
      conn.removeEventListener("icegatheringstatechange", check);
      resolve();
    };
    const check = () => conn.iceGatheringState === "complete" && done();
    const timer = setTimeout(done, 2500);
    conn.addEventListener("icegatheringstatechange", check);
    return undefined;
  });

const sendIce = () => {
  clearTimeout(iceTimer);
  iceTimer = setTimeout(async () => {
    if (!callId || !isSdpSent || !iceQueue.length) return;
    const list = iceQueue.splice(0, 20);
    try {
      await api.ice(callId, list);
    } catch {
      // The call may still connect with the addresses it has.
    }
    if (iceQueue.length) sendIce();
  }, 300);
};

const addRemoteIce = (list = []) => {
  if (!pc || !hasRemote) return;
  list.slice(usedIce).forEach((text) => {
    try {
      pc.addIceCandidate(JSON.parse(text)).catch(() => {});
    } catch {
      // A broken candidate is skipped.
    }
  });
  usedIce = Math.max(usedIce, list.length);
};

const makeConnection = async () => {
  const conn = new RTCPeerConnection({ iceServers: await iceServers() });
  const remote = new MediaStream();
  setState({ remoteStream: remote });
  conn.ontrack = (event) => {
    event.streams[0]?.getTracks().forEach((track) => {
      if (!remote.getTracks().includes(track)) remote.addTrack(track);
    });
    if (!event.streams[0] && !remote.getTracks().includes(event.track)) {
      remote.addTrack(event.track);
    }
    setState({
      remoteStream: remote,
      hasRemoteVideo: remote.getVideoTracks().length > 0,
    });
  };
  conn.onicecandidate = (event) => {
    // Addresses found before the first message are inside it already.
    if (event.candidate && isSdpSent) {
      iceQueue.push(JSON.stringify(event.candidate.toJSON()));
      sendIce();
    }
  };
  conn.onconnectionstatechange = () => {
    const now = conn.connectionState;
    if (now === "connected") {
      clearTimeout(connectTimer);
      clearTimeout(dropTimer);
      stopTone();
      setState({
        phase: "active",
        note: "",
        startedAt: state.startedAt || Date.now(),
      });
      poll(2500);
    } else if (now === "disconnected") {
      setState({ note: "Reconnecting..." });
      clearTimeout(dropTimer);
      dropTimer = setTimeout(() => {
        if (pc === conn && conn.connectionState !== "connected") {
          hangUp("failed");
        }
      }, 10000);
    } else if (now === "failed") {
      hangUp("failed");
    }
  };
  local.getTracks().forEach((track) => conn.addTrack(track, local));
  return conn;
};

const NOTES = {
  declined: "Not answered",
  missed: "No answer",
  cancelled: "Call cancelled",
  busy: "Busy",
  ended: "Call ended",
  lost: "Call lost",
  failed: "Couldn't connect",
};

// Closes everything; the screen shows the note for a moment.
const finish = (note) => {
  clearInterval(pollTimer);
  clearTimeout(iceTimer);
  clearTimeout(connectTimer);
  clearTimeout(dropTimer);
  stopTone();
  pc?.close();
  local?.getTracks().forEach((track) => track.stop());
  pc = null;
  local = null;
  const ended = callId;
  callId = null;
  offerSdp = null;
  isSdpSent = false;
  hasRemote = false;
  usedIce = 0;
  iceQueue = [];
  if (!note) return setState(IDLE);
  setState({
    phase: "ended",
    note,
    localStream: null,
    remoteStream: null,
    hasRemoteVideo: false,
  });
  setTimeout(() => {
    if (state.phase === "ended" && state.endedCall === ended) setState(IDLE);
  }, 1800);
  setState({ endedCall: ended });
  return undefined;
};

// What the server says about the call.
const follow = async (view) => {
  if (!view || view._id !== callId) return;
  if (view.status === "ended") {
    const note =
      !view.isCaller && view.endReason === "cancelled"
        ? "Missed call"
        : NOTES[view.endReason] || "Call ended";
    finish(note);
    return;
  }
  if (view.isCaller && view.description && !hasRemote && pc) {
    hasRemote = true;
    stopTone();
    setState({ phase: "connecting", note: "Connecting..." });
    try {
      await pc.setRemoteDescription({ type: "answer", sdp: view.description });
    } catch {
      hangUp("failed");
      return;
    }
    waitToConnect();
  }
  addRemoteIce(view.ice);
};

const poll = (every) => {
  clearInterval(pollTimer);
  const id = callId;
  pollTimer = setInterval(async () => {
    if (callId !== id) return;
    try {
      await follow(await api.read(id));
    } catch (err) {
      if (err.response?.status === 404) finish("Call ended");
    }
  }, every);
};

const askNow = async () => {
  if (!callId) return;
  try {
    await follow(await api.read(callId));
  } catch {
    // The next check comes soon.
  }
};

// A call that answered but can't connect gives up after 25 seconds.
const waitToConnect = () => {
  clearTimeout(connectTimer);
  connectTimer = setTimeout(() => {
    if (pc && pc.connectionState !== "connected") hangUp("failed");
  }, 25000);
};

// Inside the Android app (a web view) the phone app itself must have the
// permission; a website can't ask for it there.
const isInApp = () => /; wv\)|appilix/i.test(navigator.userAgent || "");

const askForDevices = (kind) =>
  toast.error(
    isInApp()
      ? "This app can't use the camera or microphone yet. Please update the app, or open the website in Chrome to call."
      : kind === "video"
        ? "Please allow the camera and the microphone to call."
        : "Please allow the microphone to call.",
    { autoClose: 9000 },
  );

// ---- what the screens use

export const startCall = async ({ chatId, peer, kind }) => {
  if (state.phase !== "idle") {
    toast.info("You are already in a call");
    return;
  }
  if (!canCall()) {
    toast.error("Calls don't work in this browser. Please update it.");
    return;
  }
  setState({
    phase: "outgoing",
    kind,
    peer,
    chatId,
    note: "Calling...",
    muted: false,
    cameraOff: false,
    facing: "user",
    startedAt: null,
    hasRemoteVideo: false,
  });
  try {
    local = await mediaFor(kind);
  } catch {
    finish(null);
    askForDevices(kind);
    return;
  }
  if (state.phase !== "outgoing") return finish(null); // hung up while asking
  setState({ localStream: local });
  try {
    pc = await makeConnection();
    await pc.setLocalDescription(await pc.createOffer());
    await gathered(pc);
    if (state.phase !== "outgoing") return finish(null);
    const view = await api.start({
      chatId,
      kind,
      offer: pc.localDescription.sdp,
    });
    callId = view._id;
    isSdpSent = true;
    setState({ callId, note: "Ringing..." });
    startTone("back");
    poll(1000);
  } catch (err) {
    finish(null);
    toast.error(getErrorMessage(err));
  }
  return undefined;
};

// Someone calls this phone (from the live connection or the pulse check).
export const noticeCall = async (id) => {
  if (!id || id === callId || declined.has(id)) return;
  if (state.phase !== "idle" && state.phase !== "ended") return;
  let view;
  try {
    view = await api.read(id);
  } catch {
    return;
  }
  if (view.isCaller || view.status !== "ringing" || callId) return;
  if (state.phase !== "idle" && state.phase !== "ended") return;
  callId = id;
  offerSdp = view.description;
  setState({
    phase: "incoming",
    kind: view.kind,
    peer: view.other,
    chatId: view.chat,
    note: view.kind === "video" ? "Video call" : "Audio call",
    muted: false,
    cameraOff: false,
    facing: "user",
    startedAt: null,
    hasRemoteVideo: false,
    localStream: null,
    remoteStream: null,
  });
  startTone("ring");
  poll(1500);
};

export const acceptCall = async () => {
  if (state.phase !== "incoming" || !callId) return;
  const id = callId;
  stopTone();
  setState({ phase: "connecting", note: "Connecting..." });
  try {
    local = await mediaFor(state.kind);
  } catch {
    askForDevices(state.kind);
    declineCall();
    return;
  }
  if (callId !== id) return finish(null);
  setState({ localStream: local });
  try {
    pc = await makeConnection();
    await pc.setRemoteDescription({ type: "offer", sdp: offerSdp });
    hasRemote = true;
    await pc.setLocalDescription(await pc.createAnswer());
    await gathered(pc);
    if (callId !== id) return finish(null);
    const view = await api.answer(id, pc.localDescription.sdp);
    isSdpSent = true;
    sendIce();
    waitToConnect();
    poll(1000);
    follow(view);
  } catch (err) {
    toast.error(getErrorMessage(err));
    hangUp("failed");
  }
  return undefined;
};

export const declineCall = () => {
  const id = callId;
  if (!id) return finish(null);
  declined.add(id);
  api.decline(id).catch(() => {});
  return finish("Declined");
};

export const hangUp = (reason) => {
  const id = callId;
  if (id)
    api.end(id, reason === "failed" ? "failed" : undefined).catch(() => {});
  return finish(reason === "failed" ? NOTES.failed : id ? "Call ended" : null);
};

export const toggleMute = () => {
  const muted = !state.muted;
  local?.getAudioTracks().forEach((track) => {
    track.enabled = !muted;
  });
  setState({ muted });
};

export const toggleCamera = () => {
  const cameraOff = !state.cameraOff;
  local?.getVideoTracks().forEach((track) => {
    track.enabled = !cameraOff;
  });
  setState({ cameraOff });
};

// Front or back camera.
export const switchCamera = async () => {
  if (!local || !pc) return;
  const facing = state.facing === "user" ? "environment" : "user";
  try {
    const fresh = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: facing,
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    });
    const track = fresh.getVideoTracks()[0];
    const sender = pc.getSenders().find((item) => item.track?.kind === "video");
    await sender?.replaceTrack(track);
    local.getVideoTracks().forEach((old) => {
      old.stop();
      local.removeTrack(old);
    });
    track.enabled = !state.cameraOff;
    local.addTrack(track);
    local = new MediaStream(local.getTracks());
    setState({ facing, localStream: local });
  } catch {
    toast.error("This phone has no other camera");
  }
};

// The live connection says something changed: ask now, not in a second.
let isWatching = false;
export const watchCalls = () => {
  if (isWatching) return () => {};
  isWatching = true;
  const stop = onRealtime("call", (data) => {
    if (!data?._id) return;
    if (data.type === "ring" && data._id !== callId) noticeCall(data._id);
    else if (data._id === callId) askNow();
  });
  return () => {
    isWatching = false;
    stop();
  };
};
