const express = require("express");
const account = require("../../Controllers/accountController");
const { requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();

// Every dashboard person can read the names of the functions.
router.get(
  "/catalog",
  requireRole("admin", "staff", "teacher"),
  asyncHandler(account.getCatalog)
);

router.use(requireRole("admin"));

// Login safety and the activity log. These come before /:id.
router.get("/settings", asyncHandler(account.getSettings));
router.put("/settings", asyncHandler(account.saveSettings));
router.put("/unlock", asyncHandler(account.unlockLogin));
router.get("/log", asyncHandler(account.getLog));

router.get("/", asyncHandler(account.getAccounts));
router.post("/", asyncHandler(account.addAccount));
router.put("/:id", asyncHandler(account.updateAccount));
router.delete("/:id", asyncHandler(account.removeAccount));

module.exports = router;
