const { Calls } = require("../Models/callModel");
const { Conversations } = require("../Models/chatModel");
const { httpError } = require("../middleware/errors");
const { checkId } = require("../Utils/validate");
const { send, rooms } = require("../config/realtime");
const { findChat, postMessage } = require("./chatController");

const RING_TIME = 45 * 1000; // then a call is missed
const LOST_TIME = 25 * 1000; // a phone that stops asking has left the call
const MAX_SDP = 40000;
const MAX_ICE = 60;
const same = (a, b) => String(a) === String(b);
const EVENT = "call";

// Free STUN servers find each phone's address. A TURN server relays calls
// that can't connect directly (some mobile networks): it works when the
// Cloudflare TURN key is set in the .env file (TURN_KEY_ID, TURN_KEY_TOKEN).
const STUN = [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }];
let turnCache = { servers: null, until: 0 };

const turnServers = async () => {
  const { TURN_KEY_ID, TURN_KEY_TOKEN } = process.env;
  if (!TURN_KEY_ID || !TURN_KEY_TOKEN) return [];
  if (turnCache.servers && turnCache.until > Date.now()) return turnCache.servers;
  try {
    const res = await fetch(
      `https://rtc.live.cloudflare.com/v1/turn/keys/${TURN_KEY_ID}/credentials/generate-ice-servers`,
      {
        method: "POST",
        headers: {
          authorization: `Bearer ${TURN_KEY_TOKEN}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ ttl: 24 * 60 * 60 }),
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) return [];
    const body = await res.json();
    const list = [].concat(body.iceServers || []);
    // Port 53 is often blocked and only slows the start of a call.
    const servers = list
      .map((server) => ({
        ...server,
        urls: [].concat(server.urls || []).filter((url) => !/:53(\?|$)/.test(url)),
      }))
      .filter((server) => server.urls.length);
    turnCache = { servers, until: Date.now() + 12 * 60 * 60 * 1000 };
    return servers;
  } catch {
    return [];
  }
};

module.exports.getIceServers = async (req, res) => {
  const turn = await turnServers();
  res.status(200).json({ status: true, data: { iceServers: [...STUN, ...turn], hasTurn: turn.length > 0 } });
};

const sideOf = (call, me) => (same(call.caller.id, me.id) ? "caller" : "callee");
const otherOf = (side) => (side === "caller" ? "callee" : "caller");

// What one phone sees: the other person, the other phone's connection data.
const view = (call, me) => {
  const mine = sideOf(call, me);
  const other = otherOf(mine);
  return {
    _id: call._id,
    chat: call.chat,
    kind: call.kind,
    status: call.status,
    endReason: call.endReason || null,
    isCaller: mine === "caller",
    other: {
      _id: call[other].id,
      name: call[other].name,
      gender: call[other].gender,
      photoURL: call[other].photoURL,
    },
    description: mine === "caller" ? call.answer || null : call.offer || null,
    ice: call[`${other}Ice`] || [],
    answeredAt: call.answeredAt || null,
    endedAt: call.endedAt || null,
    createdAt: call.createdAt,
  };
};

const timeOf = (ms) => {
  const seconds = Math.max(1, Math.round(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};

// The line the chat keeps about the call.
const logLine = (call) => {
  const icon = call.kind === "video" ? "🎥" : "📞";
  const name = call.kind === "video" ? "video call" : "audio call";
  if (call.answeredAt) {
    return `${icon} ${name[0].toUpperCase()}${name.slice(1)} · ${timeOf(
      new Date(call.endedAt) - new Date(call.answeredAt)
    )}`;
  }
  if (call.endReason === "declined") return `${icon} ${name[0].toUpperCase()}${name.slice(1)}, not answered`;
  return `${icon} Missed ${name}`;
};

const tellBoth = (call, type) => {
  const data = { type, _id: String(call._id), status: call.status, kind: call.kind };
  send([rooms.user(String(call.caller.id)), rooms.user(String(call.callee.id))], EVENT, data);
};

// Ends a call once (the first reason wins), writes the line in the chat and
// tells both phones.
const endCall = async (call, reason, by) => {
  const ended = await Calls.findOneAndUpdate(
    { _id: call._id, status: { $ne: "ended" } },
    { $set: { status: "ended", endReason: reason, endedBy: by || null, endedAt: new Date() } },
    { new: true }
  ).lean();
  if (!ended) return Calls.findById(call._id).lean();
  try {
    const chat = await Conversations.findById(ended.chat).populate("members", "_id").lean();
    if (chat) {
      const caller = { id: String(ended.caller.id), name: ended.caller.name, photoURL: ended.caller.photoURL, gender: ended.caller.gender };
      await postMessage(chat, caller, logLine(ended));
    }
  } catch {
    // The call is over even if its chat line could not be saved.
  }
  tellBoth(ended, "ended");
  return ended;
};

// A ringing call nobody answered is missed; an active call whose other phone
// stopped asking is lost.
const settle = async (call) => {
  if (call.status === "ringing" && Date.now() - new Date(call.createdAt) > RING_TIME) {
    return endCall(call, "missed", null);
  }
  if (call.status === "active") {
    const quiet = ["caller", "callee"].some(
      (side) => Date.now() - new Date(call[side].seenAt || call.answeredAt) > LOST_TIME
    );
    if (quiet) return endCall(call, "lost", null);
  }
  return call;
};

// Is this person in a call now?
const isBusy = async (userId) => {
  const recent = new Date(Date.now() - RING_TIME);
  const calls = await Calls.find({
    $or: [{ "caller.id": userId }, { "callee.id": userId }],
    status: { $ne: "ended" },
    createdAt: { $gt: new Date(Date.now() - 6 * 60 * 60 * 1000) },
  }).lean();
  let busy = false;
  for (const call of calls) {
    const now = await settle(call);
    if (now.status === "ringing" && new Date(now.createdAt) > recent) busy = true;
    if (now.status === "active") busy = true;
  }
  return busy;
};

const readSdp = (value) => {
  if (typeof value !== "string" || !value.startsWith("v=0") || value.length > MAX_SDP) {
    throw httpError(400, "The call could not start. Please try again.");
  }
  return value;
};

const personOf = (user) => ({
  id: user._id || user.id,
  name: user.name,
  gender: user.gender,
  photoURL: user.photoURL?.filename ? { filename: user.photoURL.filename } : undefined,
});

// POST /calls { chatId, kind, offer }
module.exports.startCall = async (req, res) => {
  const me = req.user;
  const kind = req.body?.kind === "video" ? "video" : "audio";
  const chat = await findChat(req.body?.chatId, me);
  if (chat.kind !== "direct") throw httpError(400, "Calls work in private chats");
  if (chat.blockedBy?.length) throw httpError(403, "You can't call in this chat");
  const other = chat.members.find((member) => !same(member._id, me.id));
  if (!other) throw httpError(403, "This student is no longer here");
  const offer = readSdp(req.body?.offer);
  if (await isBusy(me.id)) throw httpError(409, "You are already in a call");
  if (await isBusy(other._id)) throw httpError(409, `${other.name} is in another call`);
  const call = await Calls.create({
    chat: chat._id,
    kind,
    caller: { ...personOf(me), seenAt: new Date() },
    callee: personOf(other),
    offer,
  });
  tellBoth(call, "ring");
  res.status(201).json({ status: true, data: view(call.toObject(), me) });
};

const findCall = async (req) => {
  const call = await Calls.findById(checkId(req.params.id)).lean();
  const me = req.user;
  if (!call || (!same(call.caller.id, me.id) && !same(call.callee.id, me.id))) {
    throw httpError(404, "Call not found");
  }
  return call;
};

// GET /calls/:id: the phones ask about the call every second or two.
module.exports.getCall = async (req, res) => {
  let call = await findCall(req);
  if (call.status !== "ended") {
    const side = sideOf(call, req.user);
    call = await Calls.findOneAndUpdate(
      { _id: call._id },
      { $set: { [`${side}.seenAt`]: new Date() } },
      { new: true }
    ).lean();
    call = await settle(call);
  }
  res.status(200).json({ status: true, data: view(call, req.user) });
};

// POST /calls/:id/answer { answer }
module.exports.answerCall = async (req, res) => {
  const call = await settle(await findCall(req));
  if (!same(call.callee.id, req.user.id)) throw httpError(403, "Only the person called can answer");
  if (call.status !== "ringing") throw httpError(410, "This call has ended");
  const now = new Date();
  const answered = await Calls.findOneAndUpdate(
    { _id: call._id, status: "ringing" },
    {
      $set: {
        status: "active",
        answer: readSdp(req.body?.answer),
        answeredAt: now,
        "callee.seenAt": now,
        "caller.seenAt": now,
      },
    },
    { new: true }
  ).lean();
  if (!answered) throw httpError(410, "This call has ended");
  tellBoth(answered, "answered");
  res.status(200).json({ status: true, data: view(answered, req.user) });
};

// POST /calls/:id/ice { candidates: ["..."] }: more ways to reach this phone.
module.exports.addIce = async (req, res) => {
  const call = await findCall(req);
  const list = req.body?.candidates;
  if (!Array.isArray(list) || !list.length || list.length > 20) {
    throw httpError(400, "Please send 1 to 20 candidates");
  }
  if (list.some((item) => typeof item !== "string" || item.length > 1000)) {
    throw httpError(400, "Invalid candidate");
  }
  if (call.status === "ended") return res.status(200).json({ status: true });
  const field = `${sideOf(call, req.user)}Ice`;
  await Calls.updateOne(
    { _id: call._id },
    { $push: { [field]: { $each: list, $slice: MAX_ICE } } }
  );
  send(rooms.user(String(call[otherOf(sideOf(call, req.user))].id)), EVENT, {
    type: "ice",
    _id: String(call._id),
  });
  res.status(200).json({ status: true });
};

// POST /calls/:id/decline: the person called says no.
module.exports.declineCall = async (req, res) => {
  const call = await findCall(req);
  if (!same(call.callee.id, req.user.id)) throw httpError(403, "Only the person called can decline");
  const ended = call.status === "ringing" ? await endCall(call, "declined", req.user.id) : call;
  res.status(200).json({ status: true, data: view(ended, req.user) });
};

// POST /calls/:id/end { reason }: hang up, or stop calling.
module.exports.endCallNow = async (req, res) => {
  const call = await findCall(req);
  const reason =
    req.body?.reason === "failed"
      ? "failed"
      : call.status === "ringing"
        ? "cancelled"
        : "ended";
  const ended = call.status === "ended" ? call : await endCall(call, reason, req.user.id);
  res.status(200).json({ status: true, data: view(ended, req.user) });
};

// For the pulse check: a call ringing for this student now.
module.exports.ringingFor = async (userId) => {
  const call = await Calls.findOne({
    "callee.id": userId,
    status: "ringing",
    createdAt: { $gt: new Date(Date.now() - RING_TIME) },
  })
    .select("_id")
    .lean();
  return call ? String(call._id) : null;
};
