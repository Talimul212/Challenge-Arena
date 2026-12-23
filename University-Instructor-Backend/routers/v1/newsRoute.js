const express = require("express");
const { getNews } = require("../../Controllers/newsController");
const { asyncHandler } = require("../../middleware/errors");

// News for students. Open to everyone: it only shows public news, and it
// needs no login so Vercel can keep one copy for all students.
const router = express.Router();

router.get("/:feed", asyncHandler(getNews));

module.exports = router;
