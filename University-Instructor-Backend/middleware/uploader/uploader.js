const multer = require("multer");

// Kept in memory only for the request; the controller saves it in the database.
const uploader = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 4 * 1024 * 1024, // Vercel refuses requests over 4.5 MB
    files: 1,
  },
});

module.exports = uploader;
