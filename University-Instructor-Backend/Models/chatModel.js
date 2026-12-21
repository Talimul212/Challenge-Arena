const mongoose = require("mongoose");

const id = mongoose.Schema.Types.ObjectId;

// A chat between two students, or the group chat of one class.
const conversationSchema = mongoose.Schema(
  {
    kind: { type: String, enum: ["direct", "class"], required: true },
    // Makes sure that two students, or a class, have only one chat.
    key: { type: String, required: true, unique: true },
    title: String, // the batch name of a class chat
    members: [{ type: id, ref: "Users" }], // only for direct chats
    blockedBy: [{ type: id }],
    lastMessage: {
      type: { _id: false, text: String, sender: id, senderName: String, createdAt: Date },
      default: undefined,
    },
    reads: { type: Map, of: Date, default: {} }, // student id -> last read time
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
