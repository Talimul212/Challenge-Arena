const bcrypt = require("bcryptjs");
const { Users } = require("../Models/userModel");
const { Staffs } = require("../Models/staffModel");
const { Teachers } = require("../Models/teacherModel");
const { httpError } = require("../middleware/errors");
const { signDashboardToken, forgetAccount } = require("../middleware/auth");
const {
  checkId,
  checkDepartment,
  checkPassword,
} = require("../Utils/validate");

const isHashed = (password) => /^\$2[aby]\$/.test(password || "");

// The parts of an account that the dashboard shows.
const profile = ({ id, name, email, role, department }) => ({
  _id: id,
  name,
  email,
  role,
  department: department || null,
});

module.exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw httpError(400, "Email and password are required");
  }
  const address = email.trim().toLowerCase();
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
  if (!isRight) throw httpError(401, "Email or password is incorrect");
  if (!isHashed(account.password)) {
    await Users.updateOne(
      { _id: account._id },
      { $set: { password: await bcrypt.hash(password, 10) } }
    );
  }

  const id = String(account._id);
  const role = kind === "staff" ? account.role : "admin";
  res.status(200).json({
    success: true,
    data: {
      ...profile({ ...account, id, role }),
      accessToken: signDashboardToken({ id, kind }),
    },
  });
};

module.exports.me = async (req, res) =>
  res.status(200).json({ status: true, data: profile(req.user) });

module.exports.changePassword = async (req, res) => {
  const { current, next } = req.body || {};
  const Model = req.user.kind === "staff" ? Staffs : Users;
  const account = await Model.findById(req.user.id).select("+password").lean();
  if (
    typeof current !== "string" ||
    !(await bcrypt.compare(current, account.password))
  ) {
    throw httpError(400, "The current password is incorrect");
  }
  const password = await bcrypt.hash(checkPassword(next), 10);
  await Model.updateOne({ _id: account._id }, { $set: { password } });
  res.status(200).json({ status: true, message: "Password changed" });
};

// ---- Accounts, only for the admin
const readAccount = async (body, current) => {
  const role = body?.role ?? current?.role;
  const data = { role, name: body?.name, email: body?.email };
  if (body?.password || !current) {
    data.password = await bcrypt.hash(checkPassword(body?.password), 10);
  }
  if (typeof body?.isActive === "boolean") data.isActive = body.isActive;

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

const withoutPassword = (account) => {
  const data = account.toObject();
  delete data.password;
  return data;
};

module.exports.getAccounts = async (req, res) =>
  res.status(200).json({
    status: true,
    data: await Staffs.find().sort({ createdAt: -1 }).lean(),
  });

module.exports.addAccount = async (req, res) => {
  const data = await readAccount(req.body);
  await checkEmail(data.email, null);
  const account = await Staffs.create(data);
  res.status(201).json({
    status: true,
    message: "Account added successfully",
    data: withoutPassword(account),
  });
};

const findAccount = async (req) => {
  const account = await Staffs.findById(checkId(req.params.id));
  if (!account) throw httpError(404, "Account not found");
  return account;
};

module.exports.updateAccount = async (req, res) => {
  const account = await findAccount(req);
  const data = await readAccount(req.body, account);
  const losesAccess = data.role !== "admin" || data.isActive === false;
  if (account.id === req.user.id && losesAccess) {
    throw httpError(400, "You can't remove your own admin access");
  }
  if (data.email) await checkEmail(data.email, account._id);
  account.set(data);
  await account.save();
  forgetAccount(account._id);
  res.status(200).json({
    status: true,
    message: "Account updated successfully",
    data: withoutPassword(account),
  });
};

module.exports.removeAccount = async (req, res) => {
  const account = await findAccount(req);
  if (account.id === req.user.id) {
    throw httpError(400, "You can't delete your own account");
  }
  await account.deleteOne();
  forgetAccount(account._id);
  res.status(200).json({
    status: true,
    message: "Account deleted successfully",
    data: { _id: account._id },
  });
};
