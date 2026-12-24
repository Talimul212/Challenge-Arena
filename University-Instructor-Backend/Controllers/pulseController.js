// A small answer every few seconds: "is there something new?". The app and
// the dashboard load the full lists only when the answer changes. The live
// connection is faster, but on Vercel it does not always reach everyone, so
// this check makes sure nothing waits until a page is refreshed.
const { Notifications, Inbox } = require("../Models/campusModel");
const { Conversations } = require("../Models/chatModel");
const { Slides } = require("../Models/slideModel");
const { ringingFor } = require("./callController");
const { can } = require("../Utils/permissions");
const { rooms } = require("../config/realtime");

const timeOf = (item, path) => {
  const value = path.split(".").reduce((part, key) => part?.[key], item);
  return value ? new Date(value).toISOString() : null;
};

const newest = (list, path) =>
  list.map((item) => timeOf(item, path)).filter(Boolean).sort().pop() || null;

// The student app: the newest notification, the newest chat message and the
// home slider (its count and last change, so a removed slide counts too).
module.exports.getPulse = async (req, res) => {
  const me = req.user;
  const [notification, chats, slideCount, lastSlide, call] = await Promise.all([
    Notifications.findOne({
      $or: [
        { user: me.id },
        { user: null, department: { $in: [null, me.department] } },
      ],
      from: { $ne: me.id },
    })
      .sort({ createdAt: -1 })
      .select("_id createdAt")
      .lean(),
    Promise.all([
      Conversations.findOne({ members: me.id, lastMessage: { $exists: true } })
        .sort({ "lastMessage.createdAt": -1 })
        .select("lastMessage.createdAt")
        .lean(),
      Conversations.findOne({ key: rooms.class(me) }).select("lastMessage.createdAt").lean(),
      Conversations.findOne({ kind: "staff", student: me.id, lastMessage: { $exists: true } })
        .sort({ "lastMessage.createdAt": -1 })
        .select("lastMessage.createdAt")
        .lean(),
    ]),
    Slides.estimatedDocumentCount(),
    Slides.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    ringingFor(me.id),
  ]);
  res.status(200).json({
    status: true,
    data: {
      notification: notification ? String(notification._id) : null,
      chat: newest(chats.filter(Boolean), "lastMessage.createdAt"),
      slides: `${slideCount}:${timeOf(lastSlide, "updatedAt") || ""}`,
      call, // a call ringing for this student now

    },
  });
};

// The dashboard: messages and reports this person has not opened yet, and
// unread student chats.
module.exports.getDeskPulse = async (req, res) => {
  const me = req.user;
  const data = {};
  if (can(me, "inbox")) {
    const [count, latest] = await Promise.all([
      Inbox.countDocuments({ seenBy: { $ne: me.id } }),
      Inbox.findOne().sort({ createdAt: -1 }).select("_id").lean(),
    ]);
    data.inbox = { count, latest: latest ? String(latest._id) : null };
  }
  if (can(me, "chat")) {
    const chats = await Conversations.find({
      kind: "staff",
      "staff.id": me.id,
      lastMessage: { $exists: true },
    })
      .sort({ "lastMessage.createdAt": -1 })
      .limit(200)
      .select("lastMessage reads")
      .lean();
    const unread = chats.filter((chat) => {
      const last = chat.lastMessage;
      const read = chat.reads?.[me.id];
      return String(last.sender) !== String(me.id) && !(read && read >= last.createdAt);
    }).length;
    data.chats = { unread, latest: timeOf(chats[0], "lastMessage.createdAt") };
  }
  res.status(200).json({ status: true, data });
};
