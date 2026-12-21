const express = require("express");
const {
  addClassRoutine,
  getClassRoutine,
  updateClassRoutine,
  removeClassRoutine,
} = require("../../Controllers/classRoutineController");

const { requireAuth, requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();

const canChange = requireRole("admin", "staff"); // staff: own department

router.post("/", canChange, asyncHandler(addClassRoutine));

router.get("/", requireAuth, asyncHandler(getClassRoutine));

router.put("/:id", canChange, asyncHandler(updateClassRoutine));

router.delete("/:id", canChange, asyncHandler(removeClassRoutine));

module.exports = router;
