const jwt = require("jsonwebtoken");
const { Users } = require("../Models/userModel");
const { Staffs } = require("../Models/staffModel");
const { asyncHandler, httpError } = require("./errors");
const { resolve, can } = require("../Utils/permissions");

// The token says only who the person is. The role always comes from the
// database, so a removed or changed account loses its rights in seconds.
const sign = (id, kind) =>
  jwt.sign({ id: String(id), kind }, process.env.JWT_SEC, { expiresIn: "3d" });
const signToken = (user) => sign(user._id, "student");
const signDashboardToken = (account) => sign(account.id, account.kind);

const KINDS = ["student", "staff", "adminUser"];
const isStudent = { studentId: { $exists: true } };

const findAccount = async ({ id, kind }) => {
  if (kind === "staff") {
    const staff = await Staffs.findOne({ _id: id, isActive: true }).lean();
    return (
      staff && {
        id,
        kind,
        role: staff.role,
        name: staff.name,
        email: staff.email,
        department: staff.department,
        teacher: staff.teacher && String(staff.teacher),
        permissions: resolve(staff.role, staff.permissions),
        mustChangePassword: !!staff.mustChangePassword,
      }
    );
  }
  const isAdmin = kind === "adminUser"; // made with scripts/makeAdmin.js
  const user = await Users.findOne({
    _id: id,
    ...isStudent,
    ...(isAdmin && { isAdmin: true }),
  })
    .select("name email department batch semseter gender photoURL")
    .lean();
  if (!user) return null;
  return isAdmin
    ? {
        id,
        kind,
        role: "admin",
        name: user.name,
        email: user.email,
        permissions: resolve("admin"),
      }
    : { ...user, id, kind: "student", role: "student" };
};

// Remembered for a few seconds, so every click does not ask the database again.
const CACHE_TIME = 15 * 1000;
const cache = new Map();
const forgetAccount = (id) => (id ? cache.delete(String(id)) : cache.clear());

const readAccount = async (token) => {
  let payload;
  try {
    payload = jwt.verify(token || "", process.env.JWT_SEC);
  } catch (error) {
    throw httpError(401, "Please log in");
  }
  // Tokens from before the roles have no kind: those people log in once more.
  if (!KINDS.includes(payload.kind)) throw httpError(401, "Please log in");
  const saved = cache.get(payload.id);
  if (saved?.kind === payload.kind && saved.until > Date.now()) {
    return saved.account;
  }
  const account = await findAccount(payload);
  if (!account) throw httpError(401, "Please log in");
  if (cache.size > 5000) cache.clear();
  cache.set(payload.id, {
    account,
    kind: payload.kind,
    until: Date.now() + CACHE_TIME,
  });
  return account;
};

// Until the new password is saved, only these work.
const BEFORE_NEW_PASSWORD = [
  "/api/v1/auth/me",
  "/api/v1/auth/password",
  "/api/v1/accounts/catalog",
];

const allow = (check, message) =>
  asyncHandler(async (req, res, next) => {
    const [scheme, token] = (req.headers.authorization || "").split(" ");
    req.user = await readAccount(scheme === "Bearer" ? token : "");
    const path = req.baseUrl + req.path;
    if (req.user.mustChangePassword && !BEFORE_NEW_PASSWORD.includes(path)) {
      throw httpError(403, "Please change your password first");
    }
    if (!check(req.user, req)) throw httpError(403, message);
    next();
  });

const NOT_ALLOWED = "You are not allowed to do this";
const requireAuth = allow(() => true);
const requireStudent = allow((user) => user.role === "student", NOT_ALLOWED);
const requireRole = (...roles) =>
  allow((user) => roles.includes(user.role), NOT_ALLOWED);
// Dashboard people whose functions allow this. Admins can do everything.
// areas: one area, or a list where one of them is enough.
const requireAccess = (areas, level = "view") =>
  allow(
    (user) =>
      user.role !== "student" &&
      [].concat(areas).some((area) => can(user, area, level)),
    NOT_ALLOWED
  );
// A student (who may change only own items there), or a dashboard person
// who may change this area.
const requireStudentOr = (area, level = "edit") =>
  allow(
    (user) => user.role === "student" || can(user, area, level),
    NOT_ALLOWED
  );
// The :id in the URL must be the logged-in student.
const requireSelf = allow(
  (user, req) => user.role === "student" && user.id === req.params.id,
  NOT_ALLOWED
);

module.exports = {
  signToken,
  signDashboardToken,
  readAccount,
  forgetAccount,
  requireAuth,
  requireStudent,
  requireRole,
  requireAccess,
  requireStudentOr,
  requireSelf,
};
