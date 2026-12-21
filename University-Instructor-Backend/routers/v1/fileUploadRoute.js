const express = require("express");
const router = express.Router();
const { fileUpload } = require("../../Controllers/fileUploadController");
const { requireAuth } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errors");
const uploader = require("../../middleware/uploader/uploader");

router.post("/", requireAuth, uploader.single("image"), asyncHandler(fileUpload));
module.exports = router;
