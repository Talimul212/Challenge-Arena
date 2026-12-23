const express = require("express");
const {
  addUser,
  getUser,
  updateUser,
  GetClassMate,
  editStudent,
  removeStudent,
} = require("../../Controllers/usersController");
const { requireAccess, requireSelf } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
// The overview shows the students too. Not admins: own department.
const canSee = requireAccess(["students", "overview"]);
const manager = requireAccess("students", "edit");

router.post("/register", asyncHandler(addUser));
router.put("/register/:id", requireSelf, asyncHandler(updateUser));
router.get("/", canSee, asyncHandler(getUser));
router.get(
  "/:department/:batch/:semseter/:id",
  requireSelf,
  asyncHandler(GetClassMate)
);
router.put("/:id", manager, asyncHandler(editStudent));
router.delete("/:id", manager, asyncHandler(removeStudent));

module.exports = router;
