const express = require("express");
const {
  addExamRoutine,
  getExamRoutine,
  updateExamRoutine,
  removeExamRoutine,
} = require("../../Controllers/examRoutineController");
const { requireAuth, requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();

const canChange = requireRole("admin", "staff"); // staff: own department

router.post("/", canChange, asyncHandler(addExamRoutine));

router.get("/", requireAuth, asyncHandler(getExamRoutine));

router.put("/:id", canChange, asyncHandler(updateExamRoutine));

router.delete("/:id", canChange, asyncHandler(removeExamRoutine));

module.exports = router;
