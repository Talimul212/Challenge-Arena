const express = require("express");
const slide = require("../../Controllers/slideController");
const { requireAccess, requireStudent } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");

// The home slider of the app. People who can change notices make the slides.
const router = express.Router();
const canChange = requireAccess("notices", "edit");

router.get("/", requireStudent, asyncHandler(slide.getSlides));
router.get("/all", requireAccess("notices"), asyncHandler(slide.getAllSlides));
router.post("/", canChange, asyncHandler(slide.addSlide));
router.put("/:id", canChange, asyncHandler(slide.updateSlide));
router.put("/:id/switch", canChange, asyncHandler(slide.switchSlide));
router.delete("/:id", canChange, asyncHandler(slide.removeSlide));

module.exports = router;
