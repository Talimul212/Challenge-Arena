const mongoose = require("mongoose");

const id = mongoose.Schema.Types.ObjectId;

// A chat between two students, the group chat of one class, or a chat
// between a dashboard person and one student ("staff").
const conversationSchema = mongoose.Schema(
  {
    kind: { type: String, enum: ["direct", "class", "staff"], required: true },
    // Makes sure that two people, or a class, have only one chat.
    key: { type: String, required: true, unique: true },
    title: String, // the batch name of a class chat
    members: [{ type: id, ref: "Users" }], // only for direct chats
    // Only for staff chats: the student, and the dashboard person.
    student: { type: id, ref: "Users" },
    staff: {
      type: { _id: false, id: id, kind: String, name: String, role: String },
      default: undefined,
    },
    blockedBy: [{ type: id }],
    lastMessage: {
      type: { _id: false, text: String, sender: id, senderName: String, createdAt: Date },
      default: undefined,
    },
    reads: { type: Map, of: Date, default: {} }, // person id -> last read time
  },
  { timestamps: true, collection: "universityconversations" }
);
conversationSchema.index({ members: 1, "lastMessage.createdAt": -1 });

const messageSchema = mongoose.Schema(
  {
    conversation: { type: id, required: true },
    sender: { type: id, ref: "Users", required: true },
    text: {
      type: String,
      trim: true,
      required: [true, "Please write a message"],
      maxlength: [2000, "Message is too long"],
    },
    // The sender changed the text, or deleted the message (the text is then
    // removed, and the chat shows "This message was deleted").
    editedAt: Date,
    deletedAt: Date,
    // One emoji for each person: 👍 ❤️ 😂 😮 😢.
    reactions: {
      type: [{ _id: false, by: id, emoji: String }],
      default: undefined,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "universitymessages",
  }
);
messageSchema.index({ conversation: 1, _id: -1 });

const Conversations = mongoose.model("UniversityConversations", conversationSchema);
const Messages = mongoose.model("UniversityMessages", messageSchema);
module.exports = { Conversations, Messages };
