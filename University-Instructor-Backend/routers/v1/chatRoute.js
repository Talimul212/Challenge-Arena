const express = require("express");
const chat = require("../../Controllers/chatController");
const { requireStudent } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

const router = express.Router();
router.use(requireStudent);

router.get("/", asyncHandler(chat.getChats));
router.post("/direct", asyncHandler(chat.openDirectChat));
router.get("/:id", asyncHandler(chat.getChat));
router.get("/:id/messages", asyncHandler(chat.getMessages));
router.post("/:id/messages", asyncHandler(chat.sendMessage));
router.put("/:id/messages/:messageId", asyncHandler(chat.editMessage));
router.delete("/:id/messages/:messageId", asyncHandler(chat.deleteMessage));
router.put("/:id/messages/:messageId/reaction", asyncHandler(chat.reactMessage));
router.put("/:id/read", asyncHandler(chat.readChat));
router.put("/:id/block", asyncHandler(chat.blockChat));
router.post("/:id/report", asyncHandler(chat.reportChat));

module.exports = router;
