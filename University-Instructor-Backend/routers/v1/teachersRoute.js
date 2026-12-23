const express = require("express");
const {
  addTeacher,
  getTeachers,
  updateTeacher,
  removeTeacher,
} = require("../../Controllers/teacherControoler");
const { requireAuth, requireAccess } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
// Not admins: the teachers of their own department.
const canChange = requireAccess("teachers", "edit");

router.get("/", requireAuth, asyncHandler(getTeachers));
router.post("/", canChange, asyncHandler(addTeacher));
router.put("/:id", canChange, asyncHandler(updateTeacher));
router.delete("/:id", canChange, asyncHandler(removeTeacher));

module.exports = router;
