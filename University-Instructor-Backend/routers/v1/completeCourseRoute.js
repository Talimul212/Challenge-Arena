const express = require("express");
const {
  getCompleteCourse,
  getStudentResults,
  getMarks,
  saveMarks,
} = require("../../Controllers/completeCourseController");
const { requireStudent, requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
const canMark = requireRole("admin", "staff", "teacher");

// The own results of the student
router.get("/", requireStudent, asyncHandler(getCompleteCourse));

router.get(
  "/student/:id",
  requireRole("admin", "staff"),
  asyncHandler(getStudentResults)
);

// The mark sheet of a course
router.get("/course/:id", canMark, asyncHandler(getMarks));
router.put("/course/:id", canMark, asyncHandler(saveMarks));

module.exports = router;
