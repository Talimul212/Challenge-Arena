const mongoose = require("mongoose");
const { Conversations, Messages } = require("../Models/chatModel");
const { Inbox } = require("../Models/campusModel");
const { Users } = require("../Models/userModel");
const { httpError } = require("../middleware/errors");
const { checkId } = require("../Utils/validate");
const { send, rooms } = require("../config/realtime");

const PAGE = 30;
const PERSON = "name photoURL gender";
const same = (a, b) => String(a) === String(b);

// Two requests at the same moment can both try to create the chat.
const findOrCreate = async (key, data) => {
  const create = () =>
    Conversations.findOneAndUpdate(
      { key },
      { $setOnInsert: { key, ...data } },
      { upsert: true, new: true }
    );
  try {
    return await create();
  } catch (error) {
    if (error.code !== 11000) throw error;
    return create();
  }
};

// Ten messages in ten seconds from one person is too fast.
const checkFlood = async (chatId, senderId) => {
  const recent = await Messages.find({ conversation: chatId })
    .sort({ _id: -1 })
    .limit(10)
    .select("sender createdAt")
    .lean();
  const isFlood =
    recent.length === 10 &&
    recent.every((item) => same(item.sender, senderId)) &&
    Date.now() - recent[9].createdAt < 10 * 1000;
  if (isFlood) throw httpError(429, "Please wait a moment before sending more");
};

module.exports.findOrCreate = findOrCreate;
module.exports.checkFlood = checkFlood;

const classChat = (me) =>
  findOrCreate(rooms.class(me), { kind: "class", title: me.batch });

const STAFF_EVENT = "staffMessage";
const UPDATE_EVENT = "messageUpdate";
const REACTIONS = ["👍", "❤️", "😂", "😮", "😢"];
const DELETED = "Message deleted";

// Everyone who sees a chat: the two students, the class, or the student and
// the dashboard person.
const roomsOf = (chat) => {
  if (chat.kind === "class") return [chat.key];
  if (chat.kind === "staff") {
    return [
      rooms.desk(String(chat.staff?.id)),
      rooms.user(String(chat.student?._id || chat.student)),
    ];
  }
  return chat.members.map((member) => rooms.user(String(member?._id || member)));
};

const changeOf = (message) => ({
  _id: message._id,
  conversation: message.conversation,
  text: message.text,
  editedAt: message.editedAt,
  deletedAt: message.deletedAt,
  reactions: message.reactions || [],
});

// Edit, delete or react, the same in every chat (also from the dashboard).
// change: { text } edits, { isDeleted: true } deletes, { emoji } reacts
// (emoji null takes the reaction back). Only the sender edits or deletes.
const changeMessage = async (chat, me, messageId, change) => {
  const message = await Messages.findOne({
    _id: checkId(messageId),
    conversation: chat._id,
  }).lean();
  if (!message) throw httpError(404, "Message not found");
  if (message.deletedAt) throw httpError(410, "This message was deleted");
  const isReaction = "emoji" in change;
  if (!isReaction && !same(message.sender, me.id)) {
    throw httpError(403, "You can only change your own messages");
  }
  if (!change.isDeleted && chat.blockedBy?.length) {
    throw httpError(403, "You can't send messages in this chat");
  }

  let update;
  if (isReaction) {
    const emoji = change.emoji || null;
    if (emoji && !REACTIONS.includes(emoji)) {
      throw httpError(400, "Pick one of the reactions");
    }
    const meId = new mongoose.Types.ObjectId(me.id);
    const others = {
      $filter: {
        input: { $ifNull: ["$reactions", []] },
        cond: { $ne: ["$$this.by", meId] },
      },
    };
    update = [
      {
        $set: {
          reactions: emoji ? { $concatArrays: [others, [{ by: meId, emoji }]] } : others,
        },
      },
    ];
  } else if (change.isDeleted) {
    update = { $set: { text: "", deletedAt: new Date() }, $unset: { reactions: 1 } };
  } else {
    const text = typeof change.text === "string" ? change.text.trim() : "";
    if (!text) throw httpError(400, "Please write a message");
    if (text.length > 2000) throw httpError(400, "Message is too long");
    if (text === message.text) return changeOf(message);
    update = { $set: { text, editedAt: new Date() } };
  }

  const saved = await Messages.findOneAndUpdate(
    { _id: message._id, deletedAt: { $exists: false } },
    update,
    { new: true }
  ).lean();
  if (!saved) throw httpError(410, "This message was deleted");
  // The chat list shows the last message: keep it right.
  if (!isReaction) {
    await Conversations.updateOne(
      {
        _id: chat._id,
        "lastMessage.sender": message.sender,
        "lastMessage.createdAt": message.createdAt,
      },
      { $set: { "lastMessage.text": saved.deletedAt ? DELETED : saved.text.slice(0, 120) } }
    );
  }
  const data = changeOf(saved);
  send(roomsOf(chat), UPDATE_EVENT, data);
  return data;
};
module.exports.changeMessage = changeMessage;
module.exports.REACTIONS = REACTIONS;

const titleOf = (chat, other) => {
  if (chat.kind === "class") return chat.title;
  if (chat.kind === "staff") return chat.staff?.name || "University staff";
  return other?.name || "Former student";
};

// What one student sees of a chat.
const toChat = (chat, me) => {
  const other = chat.members?.find((member) => !same(member?._id, me.id));
  const last = chat.lastMessage;
  const read = chat.reads?.[me.id];
  return {
    _id: chat._id,
    kind: chat.kind,
    title: titleOf(chat, other),
    // Staff chats: "admin", "staff" or "teacher", for the badge in the app.
    staffRole: chat.kind === "staff" ? chat.staff?.role || "staff" : undefined,
    photoURL: other?.photoURL,
    gender: other?.gender,
    lastMessage: last,
    isUnread:
      !!last && !same(last.sender, me.id) && !(read && read >= last.createdAt),
    isBlocked: chat.blockedBy?.length > 0,
    isBlockedByMe: !!chat.blockedBy?.some((id) => same(id, me.id)),
  };
};

const findChat = async (id, me) => {
  const chat = await Conversations.findById(checkId(id))
    .populate("members", PERSON)
    .lean();
  // A staff chat belongs to the one student it was written to.
  const isMine =
    chat?.kind === "class"
      ? chat.key === rooms.class(me)
      : chat?.kind === "staff"
        ? same(chat.student, me.id)
        : chat?.kind === "direct" && chat.key.split(":").includes(me.id);
  if (!isMine) throw httpError(404, "Chat not found");
  return chat;
};

module.exports.getChats = async (req, res) => {
  const me = req.user;
  const [group, direct, staff] = await Promise.all([
    classChat(me),
    Conversations.find({ members: me.id, lastMessage: { $exists: true } })
      .sort({ "lastMessage.createdAt": -1 })
      .limit(100)
      .populate("members", PERSON)
      .lean(),
    // Messages from the dashboard (admin, staff or a teacher).
    Conversations.find({
      kind: "staff",
      student: me.id,
      lastMessage: { $exists: true },
    })
      .sort({ "lastMessage.createdAt": -1 })
      .limit(50)
      .lean(),
  ]);
  const others = [...direct, ...staff].sort(
    (a, b) => b.lastMessage.createdAt - a.lastMessage.createdAt
  );
  res.status(200).json({
    status: true,
    data: [group.toObject({ flattenMaps: true }), ...others].map((chat) =>
      toChat(chat, me)
    ),
  });
};

// In a staff chat only two people write: the student and the staff person.
// Staff people are not students, so their name comes from the chat.
const staffPeople = (chat, me) => (message) => ({
  ...message,
  sender: same(message.sender, me.id)
    ? { _id: me.id, name: me.name, photoURL: me.photoURL, gender: me.gender }
    : {
        _id: message.sender,
        name: chat.staff?.name || "University staff",
        isStaff: true,
      },
});

module.exports.openDirectChat = async (req, res) => {
  const me = req.user;
  const userId = checkId(req.body?.userId);
  if (userId === me.id) throw httpError(400, "You can't message yourself");
  const user = await Users.exists({ _id: userId, studentId: { $exists: true } });
  if (!user) throw httpError(404, "Student not found");
  const members = [me.id, userId].sort();
  const chat = await findOrCreate(`direct:${members.join(":")}`, {
    kind: "direct",
    members,
  });
  res.status(200).json({ status: true, data: { _id: chat._id } });
};

module.exports.getChat = async (req, res) => {
  const chat = await findChat(req.params.id, req.user);
  res.status(200).json({ status: true, data: toChat(chat, req.user) });
};

// ?before=<id> gives older messages, ?after=<id> gives the missed ones.
module.exports.getMessages = async (req, res) => {
  const chat = await findChat(req.params.id, req.user);
  const { before, after } = req.query;
  const filter = { conversation: chat._id };
  if (after) filter._id = { $gt: checkId(after) };
  else if (before) filter._id = { $lt: checkId(before) };

  const query = Messages.find(filter)
    .sort({ _id: after ? 1 : -1 })
    .limit(after ? 100 : PAGE);
  const messages =
    chat.kind === "staff"
      ? (await query.lean()).map(staffPeople(chat, req.user))
      : await query.populate("sender", PERSON).lean();
  res
    .status(200)
    .json({ status: true, data: after ? messages : messages.reverse() });
};

module.exports.sendMessage = async (req, res) => {
  const me = req.user;
  const chat = await findChat(req.params.id, me);
  if (chat.blockedBy?.length) {
    throw httpError(403, "You can't send messages in this chat");
  }
  if (chat.kind === "direct" && chat.members.length < 2) {
    throw httpError(403, "This student is no longer here");
  }
  if (typeof req.body?.text !== "string") {
    throw httpError(400, "Please write a message");
  }
  await checkFlood(chat._id, me.id);
  const message = await postMessage(chat, me, req.body.text);
  res.status(201).json({ status: true, data: message });
};

// Saves one message, updates the chat list and tells the members. Calls use
// it too, for lines like "📞 Audio call · 2:31".
const postMessage = async (chat, me, text) => {
  const saved = await Messages.create({
    conversation: chat._id,
    sender: me.id,
    text,
  });
  await Conversations.updateOne(
    { _id: chat._id },
    {
      $set: {
        lastMessage: {
          text: saved.text.slice(0, 120),
          sender: me.id,
          senderName: me.name,
          createdAt: saved.createdAt,
        },
        [`reads.${me.id}`]: saved.createdAt,
      },
    }
  );
  const message = {
    ...saved.toObject(),
    sender: {
      _id: me.id,
      name: me.name,
      photoURL: me.photoURL,
      gender: me.gender,
    },
  };
  if (chat.kind === "staff") {
    // The staff person's dashboard, and the student's other phones.
    send([rooms.desk(String(chat.staff?.id)), rooms.user(me.id)], STAFF_EVENT, message);
  } else {
    const to =
      chat.kind === "class"
        ? chat.key
        : chat.members.map((member) => rooms.user(String(member._id)));
    send(to, "message", message);
  }
  return message;
};

module.exports.readChat = async (req, res) => {
  const chat = await findChat(req.params.id, req.user);
  await Conversations.updateOne(
    { _id: chat._id },
    { $set: { [`reads.${req.user.id}`]: new Date() } }
  );
  res.status(200).json({ status: true });
};

module.exports.blockChat = async (req, res) => {
  const me = req.user;
  const chat = await findChat(req.params.id, me);
  if (chat.kind !== "direct") {
    throw httpError(400, "You can only block a classmate");
  }
  const isBlocked = req.body?.isBlocked === true;
  const updated = await Conversations.findByIdAndUpdate(
    chat._id,
    { [isBlocked ? "$addToSet" : "$pull"]: { blockedBy: me.id } },
    { new: true }
  )
    .populate("members", PERSON)
    .lean();
  res.status(200).json({
    status: true,
    message: isBlocked ? "Blocked" : "Unblocked",
    data: toChat(updated, me),
  });
};

// The admin gets the last messages too, to see what the report is about.
module.exports.reportChat = async (req, res) => {
  const me = req.user;
  const chat = await findChat(req.params.id, me);
  const other = chat.members?.find((member) => !same(member._id, me.id));
  const query = Messages.find({ conversation: chat._id }).sort({ _id: -1 }).limit(10);
  const messages =
    chat.kind === "staff"
      ? (await query.lean()).map(staffPeople(chat, me))
      : await query.populate("sender", "name").lean();
  const reason = String(req.body?.reason || "").trim();
  const item = await Inbox.create({
    kind: "report",
    from: me.id,
    name: me.name,
    email: me.email,
    message: reason || "Reported from the chat",
    about: other?._id,
    aboutName: other?.name || chat.title || chat.staff?.name,
    chat: messages.reverse().map((one) => ({
      name: one.sender?.name || "Former student",
      text: one.deletedAt ? `(${DELETED.toLowerCase()})` : one.text,
      createdAt: one.createdAt,
    })),
  });
  // The dashboard shows it at once.
  send(rooms.area("inbox"), "inbox", { _id: item._id, kind: item.kind, name: item.name });
  res
    .status(201)
    .json({ status: true, message: "Thank you. The admin will check it." });
};

// PUT /chats/:id/messages/:messageId { text }
module.exports.editMessage = async (req, res) => {
  const chat = await findChat(req.params.id, req.user);
  const data = await changeMessage(chat, req.user, req.params.messageId, {
    text: req.body?.text,
  });
  res.status(200).json({ status: true, data });
};

// DELETE /chats/:id/messages/:messageId
module.exports.deleteMessage = async (req, res) => {
  const chat = await findChat(req.params.id, req.user);
  const data = await changeMessage(chat, req.user, req.params.messageId, {
    isDeleted: true,
  });
  res.status(200).json({ status: true, data });
};

// PUT /chats/:id/messages/:messageId/reaction { emoji } (null: take it back)
module.exports.reactMessage = async (req, res) => {
  const chat = await findChat(req.params.id, req.user);
  const data = await changeMessage(chat, req.user, req.params.messageId, {
    emoji: req.body?.emoji ?? null,
  });
  res.status(200).json({ status: true, data });
};

module.exports.findChat = findChat;
module.exports.postMessage = postMessage;
