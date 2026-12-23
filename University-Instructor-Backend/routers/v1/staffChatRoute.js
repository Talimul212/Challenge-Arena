const express = require("express");
const chat = require("../../Controllers/staffChatController");
const { requireAccess } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

// The dashboard side of the chat with students.
const router = express.Router();
// Anyone with the "Student chat" function.
router.use(requireAccess("chat"));

router.get("/", asyncHandler(chat.getStaffChats));
router.post("/", asyncHandler(chat.openStaffChat));
router.get("/:id", asyncHandler(chat.getStaffChat));
router.get("/:id/messages", asyncHandler(chat.getStaffMessages));
router.post("/:id/messages", asyncHandler(chat.sendStaffMessage));
router.put("/:id/messages/:messageId", asyncHandler(chat.editStaffMessage));
router.delete("/:id/messages/:messageId", asyncHandler(chat.deleteStaffMessage));
router.put("/:id/messages/:messageId/reaction", asyncHandler(chat.reactStaffMessage));
router.put("/:id/read", asyncHandler(chat.readStaffChat));

module.exports = router;
