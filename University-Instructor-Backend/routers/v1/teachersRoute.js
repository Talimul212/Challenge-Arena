const express = require("express");
const {
  addTeacher,
  getTeachers,
  updateTeacher,
  removeTeacher,
} = require("../../Controllers/teacherControoler");
const { requireAuth, requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
const admin = requireRole("admin");

router.get("/", requireAuth, asyncHandler(getTeachers));
router.post("/", admin, asyncHandler(addTeacher));
router.put("/:id", admin, asyncHandler(updateTeacher));
router.delete("/:id", admin, asyncHandler(removeTeacher));

module.exports = router;
