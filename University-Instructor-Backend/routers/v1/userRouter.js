const express = require("express");
const {
  addUser,
  getUser,
  updateUser,
  GetClassMate,
  editStudent,
  removeStudent,
} = require("../../Controllers/usersController");
const { requireRole, requireSelf } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
const manager = requireRole("admin", "staff");

router.post("/register", asyncHandler(addUser));
router.put("/register/:id", requireSelf, asyncHandler(updateUser));
router.get("/", manager, asyncHandler(getUser));
router.get(
  "/:department/:batch/:semseter/:id",
  requireSelf,
  asyncHandler(GetClassMate)
);
router.put("/:id", manager, asyncHandler(editStudent));
router.delete("/:id", manager, asyncHandler(removeStudent));

module.exports = router;
