const express = require("express");
const {
  getAccounts,
  addAccount,
  updateAccount,
  removeAccount,
} = require("../../Controllers/accountController");
const { requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
router.use(requireRole("admin"));

router.get("/", asyncHandler(getAccounts));
router.post("/", asyncHandler(addAccount));
router.put("/:id", asyncHandler(updateAccount));
router.delete("/:id", asyncHandler(removeAccount));

module.exports = router;
