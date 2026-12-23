const {
  LoginAttempts,
  Settings,
  AccountLog,
} = require("../Models/securityModel");
const { httpError } = require("../middleware/errors");

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const LOGIN = {
  maxTries: { min: 3, max: 10, standard: 5 },
  lockMinutes: { min: 15, max: 1440, standard: 15 },
};

// Remembered for a few seconds, so every login does not read it again.
let saved = null;
const getLoginSettings = async () => {
  if (saved && saved.until > Date.now()) return saved.value;
  const item = await Settings.findOne({ key: "login" }).lean();
  const value = {
    maxTries: item?.maxTries || LOGIN.maxTries.standard,
    lockMinutes: item?.lockMinutes || LOGIN.lockMinutes.standard,
    updatedBy: item?.updatedBy || null,
    updatedAt: item?.updatedAt || null,
  };
  saved = { value, until: Date.now() + 15 * 1000 };
  return value;
};

const readNumber = (body, key, label) => {
  const { min, max } = LOGIN[key];
  const value = Number(body?.[key]);
  if (!Number.isInteger(value) || value < min || value > max) {
    throw httpError(400, `${label} must be from ${min} to ${max}`);
  }
  return value;
};

const saveLoginSettings = async (body, user) => {
  const data = {
    maxTries: readNumber(body, "maxTries", "Wrong tries"),
    lockMinutes: readNumber(body, "lockMinutes", "The lock time in minutes"),
    updatedBy: user.name,
  };
  await Settings.updateOne(
    { key: "login" },
    { $set: data },
    { upsert: true, runValidators: true }
  );
  saved = null;
  return getLoginSettings();
};

const timeText = (minutes) => {
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.round(minutes / 60);
  return `${hours} hour${hours === 1 ? "" : "s"}`;
};

// Stops a locked login before the password is checked.
const checkLock = async (email) => {
  const record = await LoginAttempts.findOne({ email }).lean();
  const left = record?.lockedUntil ? record.lockedUntil - Date.now() : 0;
  if (left > 0) {
    throw httpError(
      429,
      `Too many wrong passwords. Try again in ${timeText(
        Math.ceil(left / MINUTE)
      )}, or ask an admin to unlock it.`
    );
  }
  return record;
};

// Counts a wrong password. Returns how many tries are left (0 = locked now).
const addFailure = async (email, record) => {
  const { maxTries, lockMinutes } = await getLoginSettings();
  // After a lock, or a day without mistakes, the count starts again.
  const isOld =
    !record ||
    record.lockedUntil ||
    Date.now() - new Date(record.lastFailedAt) > DAY;
  const failed = (isOld ? 0 : record.failed) + 1;
  const isLocked = failed >= maxTries;
  await LoginAttempts.updateOne(
    { email },
    {
      $set: {
        failed,
        lastFailedAt: new Date(),
        lockedUntil: isLocked ? new Date(Date.now() + lockMinutes * MINUTE) : null,
      },
    },
    { upsert: true }
  );
  // Now and then, forget old mistakes of emails nobody uses.
  if (Math.random() < 0.05) {
    await LoginAttempts.deleteMany({
      lastFailedAt: { $lt: new Date(Date.now() - DAY) },
      $or: [{ lockedUntil: null }, { lockedUntil: { $lt: new Date() } }],
    });
  }
  return { left: Math.max(0, maxTries - failed), lockMinutes };
};

const clearFailures = (email) => LoginAttempts.deleteMany({ email });

const getLocked = () =>
  LoginAttempts.find({ lockedUntil: { $gt: new Date() } })
    .select("email lockedUntil -_id")
    .sort({ lockedUntil: 1 })
    .limit(50)
    .lean();

// One line in "who changed what, when". It never stops the main work.
const addLog = async (by, action, target, details = "") => {
  try {
    await AccountLog.create({
      by: { id: by?.id ? String(by.id) : null, name: by?.name || "System" },
      action,
      target: {
        id: target?.id ? String(target.id) : null,
        name: target?.name || target?.email || "",
      },
      details: String(details).slice(0, 500),
    });
  } catch (error) {
    console.error("Could not save the account log:", error.message);
  }
};

const getLog = () =>
  AccountLog.find().sort({ createdAt: -1 }).limit(100).lean();

module.exports = {
  LOGIN,
  getLoginSettings,
  saveLoginSettings,
  timeText,
  checkLock,
  addFailure,
  clearFailures,
  getLocked,
  addLog,
  getLog,
};
