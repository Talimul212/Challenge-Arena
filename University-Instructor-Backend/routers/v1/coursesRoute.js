const express = require("express");
const {
  addCourses,
  getCourses,
  getBatchCourse,
  updateCourse,
  removeCourse,
} = require("../../Controllers/coursesController");
const { requireAuth, requireAccess } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
// Teachers change only the hours and books of their own courses.
const canChange = requireAccess("courses", "edit");

router.get("/", requireAuth, asyncHandler(getCourses));
router.get("/:department/:batch", requireAuth, asyncHandler(getBatchCourse));
router.post("/", canChange, asyncHandler(addCourses));
router.put("/:id", canChange, asyncHandler(updateCourse));
router.delete("/:id", canChange, asyncHandler(removeCourse));

module.exports = router;
