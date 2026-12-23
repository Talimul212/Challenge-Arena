const express = require("express");
const pulse = require("../../Controllers/pulseController");
const { requireStudent, requireAuth } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

// "Is there something new?" for the app (/) and the dashboard (/desk).
const router = express.Router();

router.get("/", requireStudent, asyncHandler(pulse.getPulse));
router.get("/desk", requireAuth, asyncHandler(pulse.getDeskPulse));

module.exports = router;
