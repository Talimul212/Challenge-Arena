const express = require("express");
const {
  addCourses,
  getCourses,
  getBatchCourse,
  updateCourse,
  removeCourse,
} = require("../../Controllers/coursesController");
const { requireAuth, requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
const admin = requireRole("admin");

router.get("/", requireAuth, asyncHandler(getCourses));
router.get("/:department/:batch", requireAuth, asyncHandler(getBatchCourse));
router.post("/", admin, asyncHandler(addCourses));
router.put("/:id", requireRole("admin", "teacher"), asyncHandler(updateCourse));
router.delete("/:id", admin, asyncHandler(removeCourse));

module.exports = router;
