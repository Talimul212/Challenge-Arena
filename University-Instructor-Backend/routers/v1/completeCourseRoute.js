const express = require("express");
const {
  getCompleteCourse,
  getStudentResults,
  getMarks,
  saveMarks,
} = require("../../Controllers/completeCourseController");
const { requireStudent, requireAccess } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();

// The own results of the student
router.get("/", requireStudent, asyncHandler(getCompleteCourse));

router.get(
  "/student/:id",
  requireAccess("students"),
  asyncHandler(getStudentResults)
);

// The mark sheet of a course
router.get("/course/:id", requireAccess("marks"), asyncHandler(getMarks));
router.put("/course/:id", requireAccess("marks", "edit"), asyncHandler(saveMarks));

module.exports = router;
