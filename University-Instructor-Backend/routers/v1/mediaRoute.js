const express = require("express");
const media = require("../../Controllers/mediaController");
const { requireRole } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

// The Media page: every photo and video, and how full each storage is.
const router = express.Router();
router.use(requireRole("admin"));

router.get("/", asyncHandler(media.getMedia));
router.get("/storage", asyncHandler(media.getStorage));
router.put("/settings", asyncHandler(media.saveSettings));
router.post("/photos", asyncHandler(media.addPhoto));
router.post("/videos", asyncHandler(media.startVideo));
router.put("/videos/:id", asyncHandler(media.finishVideo));
router.put("/:id/tags", asyncHandler(media.setTags));
router.delete("/:id", asyncHandler(media.removeMedia));

module.exports = router;
