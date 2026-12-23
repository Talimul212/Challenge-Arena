const mongoose = require("mongoose");

// Wrong dashboard passwords per email. After too many, the login is locked
// for a while. Counted also for emails without an account, so nobody can
// find out which emails have one.
const loginAttemptSchema = mongoose.Schema(
  {
    email: { type: String, required: true },
    failed: { type: Number, default: 0 },
    lockedUntil: { type: Date, default: null },
    lastFailedAt: { type: Date, default: null },
  },
  { collection: "universityloginattempts" }
);

// Settings the admin changes in the dashboard. One document per key.
const settingSchema = mongoose.Schema(
  {
    key: { type: String, required: true },
    // key "login": wrong passwords allowed and the minutes of the lock.
    maxTries: { type: Number, min: 3, max: 10 },
    lockMinutes: { type: Number, min: 15, max: 1440 },
    // key "media": the Cloudinary usage (%) where new photos go elsewhere.
    switchAt: { type: Number, min: 50, max: 100 },
    updatedBy: { type: String, default: null },
  },
  { timestamps: true, collection: "universitysettings" }
);

// Who changed which dashboard account, and when.
const accountLogSchema = mongoose.Schema(
  {
    by: { _id: false, id: String, name: String },
    action: { type: String, required: true },
    target: { _id: false, id: String, name: String },
    details: { type: String, default: "" },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    collection: "universityaccountlog",
  }
);

const LoginAttempts = mongoose.model(
  "UniversityLoginAttempts",
  loginAttemptSchema
);
const Settings = mongoose.model("UniversitySettings", settingSchema);
const AccountLog = mongoose.model("UniversityAccountLog", accountLogSchema);

module.exports = { LoginAttempts, Settings, AccountLog };
