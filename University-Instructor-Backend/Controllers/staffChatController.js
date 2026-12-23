const { Conversations, Messages } = require("../Models/chatModel");
const { Users } = require("../Models/userModel");
const { httpError } = require("../middleware/errors");
const { checkId } = require("../Utils/validate");
const { send, rooms } = require("../config/realtime");
const { findOrCreate, checkFlood, changeMessage } = require("./chatController");

// Chats between one dashboard person (anyone with the Student chat function)
// and one student. The student sees them in Messages in the app and can reply.
const PAGE = 30;
const STUDENT = "name photoURL gender studentId department batch";
const EVENT = "staffMessage";
const same = (a, b) => String(a) === String(b);

// Staff and teachers may only write to students of their own department.
const canReach = (me, student) =>
  me.role === "admin" || student.department === me.department;

// What the dashboard sees of a chat.
const toStaffChat = (chat, me) => {
  const student = chat.student;
  const last = chat.lastMessage;
  const read = chat.reads?.[me.id];
  return {
    _id: chat._id,
    student: student
      ? {
          _id: student._id,
          name: student.name,
          photoURL: student.photoURL,
          gender: student.gender,
          studentId: student.studentId,
          department: student.department,
          batch: student.batch,
        }
      : null,
    lastMessage: last,
    isUnread:
      !!last && !same(last.sender, me.id) && !(read && read >= last.createdAt),
    // When the student last opened the chat, for "Seen".
    studentReadAt: (student && chat.reads?.[String(student._id)]) || null,
  };
};

const findStaffChat = async (id, me) => {
  const chat = await Conversations.findOne({
    _id: checkId(id),
    kind: "staff",
    "staff.id": me.id,
  })
    .populate("student", STUDENT)
    .lean();
  if (!chat) throw httpError(404, "Chat not found");
  return chat;
};

module.exports.getStaffChats = async (req, res) => {
  const me = req.user;
  const chats = await Conversations.find({
    kind: "staff",
    "staff.id": me.id,
    lastMessage: { $exists: true },
  })
    .sort({ "lastMessage.createdAt": -1 })
    .limit(200)
    .populate("student", STUDENT)
    .lean();
  res.status(200).json({
    status: true,
    data: chats.map((chat) => toStaffChat(chat, me)),
  });
};

// Opens the chat with a student, or makes it the first time.
module.exports.openStaffChat = async (req, res) => {
  const me = req.user;
  const studentId = checkId(req.body?.studentId);
  if (same(studentId, me.id)) throw httpError(400, "You can't message yourself");
  const student = await Users.findOne({
    _id: studentId,
    studentId: { $exists: true },
  })
    .select(STUDENT)
    .lean();
  if (!student) throw httpError(404, "Student not found");
  if (!canReach(me, student)) {
    throw httpError(403, "You can only message students of your department");
  }
  const chat = await findOrCreate(`staff:${me.id}:${studentId}`, {
    kind: "staff",
    student: studentId,
    staff: { id: me.id, kind: me.kind, name: me.name, role: me.role },
  });
  const saved = await findStaffChat(chat._id, me);
  res.status(200).json({ status: true, data: toStaffChat(saved, me) });
};

module.exports.getStaffChat = async (req, res) => {
  const chat = await findStaffChat(req.params.id, req.user);
  res.status(200).json({ status: true, data: toStaffChat(chat, req.user) });
};

// ?before=<id> gives older messages, ?after=<id> gives the missed ones.
module.exports.getStaffMessages = async (req, res) => {
  const me = req.user;
  const chat = await findStaffChat(req.params.id, me);
  const { before, after } = req.query;
  const filter = { conversation: chat._id };
  if (after) filter._id = { $gt: checkId(after) };
  else if (before) filter._id = { $lt: checkId(before) };

  const messages = await Messages.find(filter)
    .sort({ _id: after ? 1 : -1 })
    .limit(after ? 100 : PAGE)
    .lean();
  // Only two people write here, so the names come from the chat.
  const student = chat.student;
  const people = {
    [me.id]: { _id: me.id, name: me.name, isStaff: true },
    ...(student && {
      [String(student._id)]: {
        _id: student._id,
        name: student.name,
        photoURL: student.photoURL,
        gender: student.gender,
      },
    }),
  };
  const data = messages.map((message) => ({
    ...message,
    sender: people[String(message.sender)] || {
      _id: message.sender,
      name: "Former student",
    },
  }));
  res.status(200).json({ status: true, data: after ? data : data.reverse() });
};

module.exports.sendStaffMessage = async (req, res) => {
  const me = req.user;
  const chat = await findStaffChat(req.params.id, me);
  if (!chat.student) throw httpError(403, "This student is no longer here");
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
        "staff.name": me.name,
      },
    }
  );
  const message = {
    ...saved.toObject(),
    sender: { _id: me.id, name: me.name, isStaff: true },
  };
  // Other tabs of this person, and the student (the app shows it in Messages).
  send(
    [rooms.desk(me.id), rooms.user(String(chat.student._id))],
    EVENT,
    message
  );
  res.status(201).json({ status: true, data: message });
};

module.exports.readStaffChat = async (req, res) => {
  const chat = await findStaffChat(req.params.id, req.user);
  await Conversations.updateOne(
    { _id: chat._id },
    { $set: { [`reads.${req.user.id}`]: new Date() } }
  );
  res.status(200).json({ status: true });
};

// Edit or delete my own message, or react to any message of the chat.
module.exports.editStaffMessage = async (req, res) => {
  const chat = await findStaffChat(req.params.id, req.user);
  const data = await changeMessage(chat, req.user, req.params.messageId, {
    text: req.body?.text,
  });
  res.status(200).json({ status: true, data });
};

module.exports.deleteStaffMessage = async (req, res) => {
  const chat = await findStaffChat(req.params.id, req.user);
  const data = await changeMessage(chat, req.user, req.params.messageId, {
    isDeleted: true,
  });
  res.status(200).json({ status: true, data });
};

module.exports.reactStaffMessage = async (req, res) => {
  const chat = await findStaffChat(req.params.id, req.user);
  const data = await changeMessage(chat, req.user, req.params.messageId, {
    emoji: req.body?.emoji ?? null,
  });
  res.status(200).json({ status: true, data });
};
