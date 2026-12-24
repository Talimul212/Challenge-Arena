const express = require("express");
const router = express.Router();
const call = require("../../Controllers/callController");
const { requireStudent } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

// Audio and video calls between two students of a private chat.
router.use(requireStudent);
router.get("/ice", asyncHandler(call.getIceServers));
router.post("/", asyncHandler(call.startCall));
router.get("/:id", asyncHandler(call.getCall));
router.post("/:id/answer", asyncHandler(call.answerCall));
router.post("/:id/ice", asyncHandler(call.addIce));
router.post("/:id/decline", asyncHandler(call.declineCall));
router.post("/:id/end", asyncHandler(call.endCallNow));

module.exports = router;
