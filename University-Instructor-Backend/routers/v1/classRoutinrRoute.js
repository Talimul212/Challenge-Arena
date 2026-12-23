const express = require("express");
const {
  addClassRoutine,
  getClassRoutine,
  updateClassRoutine,
  removeClassRoutine,
} = require("../../Controllers/classRoutineController");

const { requireAuth, requireAccess } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();

const canChange = requireAccess("classes", "edit"); // not admins: own department

router.post("/", canChange, asyncHandler(addClassRoutine));

router.get("/", requireAuth, asyncHandler(getClassRoutine));

router.put("/:id", canChange, asyncHandler(updateClassRoutine));

router.delete("/:id", canChange, asyncHandler(removeClassRoutine));

module.exports = router;
