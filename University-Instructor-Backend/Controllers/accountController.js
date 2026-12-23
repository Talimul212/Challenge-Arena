const bcrypt = require("bcryptjs");
const { Users } = require("../Models/userModel");
const { Staffs } = require("../Models/staffModel");
const { Teachers } = require("../Models/teacherModel");
const { LoginAttempts } = require("../Models/securityModel");
const { httpError } = require("../middleware/errors");
const { signDashboardToken, forgetAccount } = require("../middleware/auth");
const {
  checkId,
  checkDepartment,
  checkPassword,
  checkStrongPassword,
} = require("../Utils/validate");
const {
  AREAS,
  LEVELS,
  DEFAULTS,
  resolve,
  cleanPermissions,
  hasChanges,
  describeChanges,
} = require("../Utils/permissions");
const safety = require("../Utils/loginSafety");

const isHashed = (password) => /^\$2[aby]\$/.test(password || "");
const ROLE_NAMES = { admin: "Admin", staff: "Staff", teacher: "Teacher" };

// The parts of an account that the dashboard shows.
const profile = (account) => ({
  _id: account.id,
  name: account.name,
  email: account.email,
  role: account.role,
  department: account.department || null,
  permissions: account.permissions || resolve(account.role),
  mustChangePassword: !!account.mustChangePassword,
});

module.exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw httpError(400, "Email and password are required");
  }
  const address = email.trim().toLowerCase().slice(0, 200);
  const record = await safety.checkLock(address);

  let kind = "staff";
  let account = await Staffs.findOne({ email: address, isActive: true })
    .select("+password")
    .lean();
  if (!account) {
    // An admin made with scripts/makeAdmin.js. The student ID is needed,
    // because the users of another app are in the same collection.
    kind = "adminUser";
    account = await Users.findOne({
      email: address,
      isAdmin: true,
      studentId: { $exists: true },
    })
      .select("+password")
      .lean();
  }
  const isRight = isHashed(account?.password)
    ? await bcrypt.compare(password, account.password)
    : !!account && account.password === password; // an old plain password
  if (!isRight) {
    const { left, lockMinutes } = await safety.addFailure(address, record);
    if (!left) {
      await safety.addLog(
        null,
        "Login locked",
        { id: account?._id, name: account?.name || address },
        `Too many wrong passwords. Locked for ${safety.timeText(lockMinutes)}.`
      );
      throw httpError(
        429,
        `Too many wrong passwords. This login is locked for ${safety.timeText(
          lockMinutes
        )}.`
      );
    }
    const hint = left <= 3 ? ` ${left} ${left === 1 ? "try" : "tries"} left.` : "";
    throw httpError(401, `Email or password is incorrect.${hint}`);
  }
  if (record) await safety.clearFailures(address);
  if (!isHashed(account.password)) {
    await Users.updateOne(
      { _id: account._id },
      { $set: { password: await bcrypt.hash(password, 10) } }
    );
  }
  if (kind === "staff") {
    await Staffs.updateOne(
      { _id: account._id },
      { $set: { lastLoginAt: new Date() } }
    );
  }

  const id = String(account._id);
  const role = kind === "staff" ? account.role : "admin";
  res.status(200).json({
    success: true,
    data: {
      ...profile({
        ...account,
        id,
        role,
        permissions: resolve(role, kind === "staff" ? account.permissions : null),
      }),
      accessToken: signDashboardToken({ id, kind }),
    },
  });
};

module.exports.me = async (req, res) =>
  res.status(200).json({ status: true, data: profile(req.user) });

module.exports.changePassword = async (req, res) => {
  const { current, next } = req.body || {};
  const isDashboard = req.user.role !== "student";
  const Model = req.user.kind === "staff" ? Staffs : Users;
  const account = await Model.findById(req.user.id).select("+password").lean();
  if (
    typeof current !== "string" ||
    !(await bcrypt.compare(current, account.password))
  ) {
    throw httpError(400, "The current password is incorrect");
  }
  // Dashboard accounts can change a lot, so their passwords must be strong.
  const checked = isDashboard ? checkStrongPassword(next) : checkPassword(next);
  if (checked === current) {
    throw httpError(400, "Please pick a new password, not the current one");
  }
  const password = await bcrypt.hash(checked, 10);
  await Model.updateOne(
    { _id: account._id },
    {
      $set: {
        password,
        ...(req.user.kind === "staff" && { mustChangePassword: false }),
      },
    }
  );
  forgetAccount(req.user.id);
  res.status(200).json({ status: true, message: "Password changed" });
};

// ---- Accounts, only for the admin
const readAccount = async (body, current) => {
  const role = body?.role ?? current?.role;
  const data = { role, name: body?.name, email: body?.email };
  if (body?.password || !current) {
    data.password = await bcrypt.hash(checkStrongPassword(body?.password), 10);
  }
  if (typeof body?.isActive === "boolean") data.isActive = body.isActive;
  if (typeof body?.mustChangePassword === "boolean") {
    data.mustChangePassword = body.mustChangePassword;
  }
  // A new role starts with its own defaults, unless functions are sent.
  if (body?.permissions !== undefined) {
    data.permissions = cleanPermissions(role, body.permissions);
  } else if (!current || role !== current.role) {
    data.permissions = {};
  }

  if (role === "teacher") {
    // Name and department come from the teacher record.
    const teacherId = body?.teacher || current?.teacher;
    const teacher =
      teacherId && (await Teachers.findById(checkId(teacherId)).lean());
    if (!teacher) throw httpError(400, "Please select the teacher");
    const used = await Staffs.exists({
      teacher: teacher._id,
      _id: { $ne: current?._id },
    });
    if (used) throw httpError(409, "This teacher already has an account");
    data.teacher = teacher._id;
    data.name = teacher.name;
    data.department = teacher.department;
    data.email = body?.email || current?.email || teacher.email;
  } else {
    data.teacher = null;
    data.department = null;
    if (role === "staff") {
      data.department = body?.department || current?.department;
      await checkDepartment(data.department);
    }
  }
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined)
  );
};

const checkEmail = async (email, id) => {
  const address = String(email || "").trim().toLowerCase();
  if (await Staffs.exists({ email: address, _id: { $ne: id } })) {
    throw httpError(409, "This email already has an account");
  }
};

// What the account list shows of one account.
const toAccount = (account, locks) => {
  const data = account.toObject ? account.toObject() : { ...account };
  delete data.password;
  const permissions = resolve(data.role, data.permissions);
  return {
    ...data,
    permissions,
    isCustom: data.role !== "admin" && hasChanges(data.permissions),
    mustChangePassword: !!data.mustChangePassword,
    lastLoginAt: data.lastLoginAt || null,
    lockedUntil: locks?.get(data.email) || null,
  };
};

const lockMap = async (emails) => {
  const locks = await LoginAttempts.find({
    email: { $in: emails },
    lockedUntil: { $gt: new Date() },
  })
    .select("email lockedUntil")
    .lean();
  return new Map(locks.map((item) => [item.email, item.lockedUntil]));
};

// Admins who can still log in, other than this account.
const otherAdmins = async (id) => {
  const staff = await Staffs.countDocuments({
    role: "admin",
    isActive: true,
    _id: { $ne: id },
  });
  if (staff) return staff;
  return Users.countDocuments({ isAdmin: true, studentId: { $exists: true } });
};
const LAST_ADMIN = "This is the last admin. Make another admin first.";

module.exports.getAccounts = async (req, res) => {
  const accounts = await Staffs.find().sort({ createdAt: -1 }).lean();
  const locks = await lockMap(accounts.map((item) => item.email));
  res.status(200).json({
    status: true,
    data: accounts.map((item) => toAccount(item, locks)),
  });
};

module.exports.addAccount = async (req, res) => {
  const data = await readAccount(req.body);
  await checkEmail(data.email, null);
  const account = await Staffs.create(data);
  const notes = [
    ROLE_NAMES[account.role],
    account.department,
    hasChanges(account.permissions) && "own functions",
    account.mustChangePassword && "must change the password",
  ].filter(Boolean);
  await safety.addLog(req.user, "Added account", account, notes.join(", "));
  res.status(201).json({
    status: true,
    message: "Account added successfully",
    data: toAccount(account),
  });
};

const findAccount = async (req) => {
  const account = await Staffs.findById(checkId(req.params.id));
  if (!account) throw httpError(404, "Account not found");
  return account;
};

// The changes for the activity log, in plain words.
const describeEdit = (before, account) => {
  const lines = [];
  if (before.role !== account.role) {
    lines.push(`Role: ${ROLE_NAMES[before.role]} → ${ROLE_NAMES[account.role]}`);
  }
  if (before.name !== account.name) lines.push(`Name: ${account.name}`);
  if (before.email !== account.email) lines.push(`Email: ${account.email}`);
  if ((before.department || null) !== (account.department || null)) {
    lines.push(`Department: ${account.department || "every department"}`);
  }
  if (before.isActive !== account.isActive) {
    lines.push(account.isActive ? "Can log in again" : "Can't log in now");
  }
  if (before.password !== account.password) lines.push("New password");
  if (!!before.mustChangePassword !== !!account.mustChangePassword) {
    lines.push(
      account.mustChangePassword
        ? "Must change the password at the next login"
        : "Doesn't need a new password"
    );
  }
  const changes = describeChanges(
    resolve(before.role, before.permissions),
    resolve(account.role, account.permissions)
  );
  if (before.role !== account.role && changes.length) {
    lines.push(`Functions: the defaults of ${ROLE_NAMES[account.role]}`);
  } else {
    lines.push(...changes.slice(0, 5));
    if (changes.length > 5) lines.push(`and ${changes.length - 5} more`);
  }
  return lines;
};

module.exports.updateAccount = async (req, res) => {
  const account = await findAccount(req);
  const before = account.toObject();
  const data = await readAccount(req.body, account);
  const losesAdmin =
    before.role === "admin" &&
    (data.role !== "admin" || data.isActive === false);
  if (account.id === req.user.id && losesAdmin) {
    throw httpError(400, "You can't remove your own admin access");
  }
  if (losesAdmin && before.isActive && !(await otherAdmins(account._id))) {
    throw httpError(400, LAST_ADMIN);
  }
  if (data.email) await checkEmail(data.email, account._id);
  account.set(data);
  await account.save();
  forgetAccount(account._id);
  const lines = describeEdit(before, account.toObject());
  if (lines.length) {
    await safety.addLog(req.user, "Changed account", account, lines.join("; "));
  }
  const locks = await lockMap([account.email]);
  res.status(200).json({
    status: true,
    message: "Account updated successfully",
    data: toAccount(account, locks),
  });
};

module.exports.removeAccount = async (req, res) => {
  const account = await findAccount(req);
  if (account.id === req.user.id) {
    throw httpError(400, "You can't delete your own account");
  }
  if (
    account.role === "admin" &&
    account.isActive &&
    !(await otherAdmins(account._id))
  ) {
    throw httpError(400, LAST_ADMIN);
  }
  await account.deleteOne();
  forgetAccount(account._id);
  await safety.addLog(
    req.user,
    "Deleted account",
    account,
    [ROLE_NAMES[account.role], account.department].filter(Boolean).join(", ")
  );
  res.status(200).json({
    status: true,
    message: "Account deleted successfully",
    data: { _id: account._id },
  });
};

// ---- Login safety, the list of functions and the activity log
module.exports.getCatalog = async (req, res) =>
  res.status(200).json({
    status: true,
    data: { areas: AREAS, levels: LEVELS, defaults: DEFAULTS },
  });

const settingsData = async () => ({
  ...(await safety.getLoginSettings()),
  limits: safety.LOGIN,
  locked: await safety.getLocked(),
});

module.exports.getSettings = async (req, res) =>
  res.status(200).json({ status: true, data: await settingsData() });

module.exports.saveSettings = async (req, res) => {
  const old = await safety.getLoginSettings();
  const now = await safety.saveLoginSettings(req.body, req.user);
  if (old.maxTries !== now.maxTries || old.lockMinutes !== now.lockMinutes) {
    await safety.addLog(
      req.user,
      "Changed login safety",
      null,
      `${now.maxTries} wrong tries, then locked for ${safety.timeText(
        now.lockMinutes
      )}`
    );
  }
  res.status(200).json({
    status: true,
    message: "Login safety saved",
    data: await settingsData(),
  });
};

module.exports.unlockLogin = async (req, res) => {
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  if (!email) throw httpError(400, "Please select the login to unlock");
  const { deletedCount } = await LoginAttempts.deleteMany({ email });
  if (!deletedCount) throw httpError(404, "This login is not locked");
  const account = await Staffs.findOne({ email }).select("name").lean();
  await safety.addLog(
    req.user,
    "Unlocked login",
    { id: account?._id, name: account?.name || email },
    email
  );
  res.status(200).json({
    status: true,
    message: "Unlocked. They can log in again.",
    data: { email },
  });
};

module.exports.getLog = async (req, res) =>
  res.status(200).json({ status: true, data: await safety.getLog() });
