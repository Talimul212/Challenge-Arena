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

// What one student sees of a chat.
const toChat = (chat, me) => {
  const other = chat.members?.find((member) => !same(member?._id, me.id));
  const last = chat.lastMessage;
  const read = chat.reads?.[me.id];
  return {
    _id: chat._id,
    kind: chat.kind,
    title: chat.kind === "class" ? chat.title : other?.name || "Former student",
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
  // Staff chats are opened in the dashboard only, for now.
  const isMine =
    chat?.kind === "class"
      ? chat.key === rooms.class(me)
      : chat?.kind === "direct" && chat.key.split(":").includes(me.id);
  if (!isMine) throw httpError(404, "Chat not found");
  return chat;
};

module.exports.getChats = async (req, res) => {
  const me = req.user;
  const [group, direct] = await Promise.all([
    classChat(me),
    Conversations.find({ members: me.id, lastMessage: { $exists: true } })
      .sort({ "lastMessage.createdAt": -1 })
      .limit(100)
      .populate("members", PERSON)
      .lean(),
  ]);
  res.status(200).json({
    status: true,
    data: [group.toObject({ flattenMaps: true }), ...direct].map((chat) =>
      toChat(chat, me)
    ),
  });
};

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

  const messages = await Messages.find(filter)
    .sort({ _id: after ? 1 : -1 })
    .limit(after ? 100 : PAGE)
    .populate("sender", PERSON)
    .lean();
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

  const saved = await Messages.create({
    conversation: chat._id,
    sender: me.id,
    text: req.body.text,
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
  const to =
    chat.kind === "class"
      ? chat.key
      : chat.members.map((member) => rooms.user(String(member._id)));
  send(to, "message", message);
  res.status(201).json({ status: true, data: message });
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
    throw httpError(400, "You can't block the class chat");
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
  const messages = await Messages.find({ conversation: chat._id })
    .sort({ _id: -1 })
    .limit(10)
    .populate("sender", "name")
    .lean();
  const reason = String(req.body?.reason || "").trim();
  await Inbox.create({
    kind: "report",
    from: me.id,
    name: me.name,
    email: me.email,
    message: reason || "Reported from the chat",
    about: other?._id,
    aboutName: other?.name || chat.title,
    chat: messages.reverse().map((item) => ({
      name: item.sender?.name || "Former student",
      text: item.text,
      createdAt: item.createdAt,
    })),
  });
  res
    .status(201)
    .json({ status: true, message: "Thank you. The admin will check it." });
};
