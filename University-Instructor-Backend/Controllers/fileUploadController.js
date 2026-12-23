const { Images } = require("../Models/imageModel");
const { Media } = require("../Models/mediaModel");
const { mediaIdOf } = require("../Utils/storage");
const { httpError } = require("../middleware/errors");

const MAX_PHOTOS = 80; // for one student

// Reads the real image type from the file's first bytes, not from its name.
const detectType = (buffer) => {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return { extension: ".jpg", contentType: "image/jpeg" };
  }
  if (buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) {
    return { extension: ".png", contentType: "image/png" };
  }
  if (
    buffer.toString("latin1", 0, 4) === "RIFF" &&
    buffer.toString("latin1", 8, 12) === "WEBP"
  ) {
    return { extension: ".webp", contentType: "image/webp" };
  }
  return null;
};

module.exports.fileUpload = async (req, res) => {
  if (!req.file) throw httpError(400, "Please choose an image");
  const { originalname, size, buffer } = req.file;
  const type = detectType(buffer);
  if (!type) throw httpError(400, "Image must be a png, jpg or webp file");

  // Photos that were uploaded but never saved are removed to free space.
  const owner = req.user.id;
  await Images.deleteMany({
    owner,
    inUse: false,
    createdAt: { $lt: new Date(Date.now() - 10 * 60 * 1000) },
  });
  if (
    req.user.role === "student" &&
    (await Images.countDocuments({ owner })) +
      (await Media.countDocuments({ "owner.id": String(owner), provider: { $ne: "mongodb" } })) >=
      MAX_PHOTOS
  ) {
    throw httpError(400, "You have too many photos. Please delete an old post.");
  }

  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${
    type.extension
  }`;
  await Images.create({
    filename,
    contentType: type.contentType,
    data: buffer,
    owner,
  });
  res
    .status(201)
    .json({ originalname, mimetype: type.contentType, filename, size });
};

module.exports.getImage = async (req, res) => {
  // A file in Cloudinary or ImgBB: the browser goes there. Old links keep
  // working, so the apps need no change to show these photos.
  const id = mediaIdOf(req.params.filename);
  if (id) {
    const media = await Media.findById(id).select("url").lean();
    if (!media?.url) throw httpError(404, "Image not found");
    return res
      .set("Cache-Control", "public, max-age=86400")
      .redirect(302, media.url);
  }
  const image = await Images.findOne({ filename: req.params.filename });
  if (!image) throw httpError(404, "Image not found");
  res
    .set("Content-Type", image.contentType)
    .set("X-Content-Type-Options", "nosniff")
    // A filename is never reused, so the browser can keep the image.
    .set("Cache-Control", "public, max-age=31536000, immutable")
    .send(image.data);
};
