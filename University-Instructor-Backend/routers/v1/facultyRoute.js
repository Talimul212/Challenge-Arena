const express = require("express");
const {
  addFaculty,
  getFaculty,
  updateFaculty,
  removeFaculty,
  addBatch,
  updateBatch,
  removeBatch,
} = require("../../Controllers/facultyController");
const { requireRole, requireAccess } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
const admin = requireRole("admin");
// Not admins: the batches of their own department.
const manager = requireAccess("batches", "edit");

// Public: the register page needs the departments before login.
router.get("/", asyncHandler(getFaculty));
router.post("/", admin, asyncHandler(addFaculty));
router.put("/:id", admin, asyncHandler(updateFaculty));
router.delete("/:id", admin, asyncHandler(removeFaculty));
router.post("/:id/batches", manager, asyncHandler(addBatch));
router.put("/:id/batches", manager, asyncHandler(updateBatch));
router.delete("/:id/batches/:name", manager, asyncHandler(removeBatch));

module.exports = router;
