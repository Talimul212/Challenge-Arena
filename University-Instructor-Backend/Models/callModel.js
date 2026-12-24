const mongoose = require("mongoose");

// One audio or video call between two students of a direct chat. The phones
// talk to each other directly (WebRTC); the server only passes the
// connection data and keeps the call's state. Calls delete themselves a day
// later; the chat keeps a line like "📞 Audio call · 2:31".
const DAY = 24 * 60 * 60 * 1000;
const id = mongoose.Schema.Types.ObjectId;

const side = {
  _id: false,
  id: { type: id, required: true },
  name: String,
  gender: String,
  photoURL: { _id: false, filename: String },
  seenAt: Date, // the last time this phone asked about the call
};

const callSchema = new mongoose.Schema(
  {
    chat: { type: id, required: true },
    kind: { type: String, enum: ["audio", "video"], required: true },
    caller: side,
    callee: side,
    status: { type: String, enum: ["ringing", "active", "ended"], default: "ringing" },
    // declined, missed, cancelled, busy, ended, failed or lost
    endReason: String,
    endedBy: id,
    offer: { type: String, maxlength: 40000 },
    answer: { type: String, maxlength: 40000 },
    callerIce: { type: [String], default: [] },
    calleeIce: { type: [String], default: [] },
    answeredAt: Date,
    endedAt: Date,
    expireAt: { type: Date, default: () => new Date(Date.now() + DAY) },
  },
  { timestamps: true, collection: "universitycalls" }
);
// The only index: old calls delete themselves.
callSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

const Calls = mongoose.model("UniversityCalls", callSchema);
module.exports = { Calls };
