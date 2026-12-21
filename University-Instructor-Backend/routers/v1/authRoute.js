const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { Users } = require("../../Models/userModel");
const account = require("../../Controllers/accountController");
const {
  signToken,
  requireAuth,
  requireRole,
} = require("../../middleware/auth");
const { asyncHandler, httpError } = require("../../middleware/errors");

const isHashed = (password) => /^\$2[aby]\$/.test(password || "");

const checkPassword = async (user, password) => {
  if (isHashed(user.password)) return bcrypt.compare(password, user.password);
  // Old accounts were saved in plain text: upgrade them on first login.
  if (user.password !== password) return false;
  await Users.updateOne(
    { _id: user._id },
    { $set: { password: await bcrypt.hash(password, 10) } }
  );
  return true;
};

const sendSession = (res, user) =>
  res.status(200).json({
    success: true,
    data: { ...user.toJSON(), accessToken: signToken(user) },
  });

//LOGIN
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const studentId = Number(req.body?.data?.studentId);
    const password = req.body?.data?.password;
    if (!studentId || typeof password !== "string" || !password) {
      throw httpError(400, "Student ID and password are required");
    }
    const user = await Users.findOne({ studentId }).select("+password");
    if (!user || !(await checkPassword(user, password))) {
      throw httpError(401, "Student ID or password is incorrect");
    }
    sendSession(res, user);
  })
);

//DASHBOARD: admin, staff and teacher accounts
const dashboard = requireRole("admin", "staff", "teacher");
router.post("/login/dashboard", asyncHandler(account.login));
router.get("/me", dashboard, asyncHandler(account.me));

// Everybody can change the own password, students too.
router.put("/password", requireAuth, asyncHandler(account.changePassword));

module.exports = router;
