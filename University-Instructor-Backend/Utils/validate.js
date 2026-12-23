const mongoose = require("mongoose");
const { FacultyList } = require("../Models/facultyModel");
const { httpError } = require("../middleware/errors");

const clean = (value) => String(value ?? "").toLowerCase().replace(/\s+/g, "");

// "Batch-1 (Spring-2022)" and "Batch-1(spring-2022)" are the same batch.
const sameName = (a, b) => clean(a) === clean(b);

const pick = (data, fields) =>
  Object.fromEntries(
    fields.filter((f) => data?.[f] !== undefined).map((f) => [f, data[f]])
  );

// Checks that the department exists and has all the batches.
const checkDepartment = async (department, batches = []) => {
  const faculty = await FacultyList.findOne({
    facultyName: String(department || ""),
  }).lean();
  if (!faculty) throw httpError(400, "Please select a valid department");
  const wrong = batches.find(
    (batch) => !faculty.batchlist?.some((item) => sameName(item, batch))
  );
  if (wrong !== undefined) {
    throw httpError(400, `${wrong} is not a batch of this department`);
  }
  return faculty;
};

const checkId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) throw httpError(400, "Invalid id");
  return String(id);
};

const MIN_PASSWORD = 6;
const MAX_PASSWORD = 72; // bcrypt ignores anything longer
const checkPassword = (password) => {
  if (typeof password !== "string" || password.length < MIN_PASSWORD) {
    throw httpError(400, `Password must be at least ${MIN_PASSWORD} characters`);
  }
  if (password.length > MAX_PASSWORD) {
    throw httpError(400, `Password can have up to ${MAX_PASSWORD} characters`);
  }
  return password;
};

// Dashboard accounts: at least 8 characters with letters and numbers.
const STRONG_PASSWORD = 8;
const checkStrongPassword = (password) => {
  checkPassword(password);
  const isStrong =
    password.length >= STRONG_PASSWORD &&
    /[a-z]/i.test(password) &&
    /[0-9]/.test(password);
  if (!isStrong) {
    throw httpError(
      400,
      `Use at least ${STRONG_PASSWORD} characters with letters and numbers`
    );
  }
  return password;
};

// Staff and teachers work only in their own department.
const checkOwnDepartment = (user, department) => {
  const isOther =
    user.role !== "admin" &&
    department !== undefined &&
    department !== user.department;
  if (isOther) throw httpError(403, "You can work only in your own department");
};

module.exports = {
  clean,
  sameName,
  pick,
  checkDepartment,
  checkId,
  checkPassword,
  checkStrongPassword,
  checkOwnDepartment,
};
