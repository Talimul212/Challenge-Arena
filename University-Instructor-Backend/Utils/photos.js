const { Images } = require("../Models/imageModel");
const { httpError } = require("../middleware/errors");
const { pick } = require("./validate");
const { Media } = require("../Models/mediaModel");
const { storePhoto, removeFile, mediaIdOf } = require("./storage");

const FIELDS = ["originalname", "mimetype", "filename", "size"];

// Marks an uploaded photo as used and returns the parts that are saved.
// The photo moves to its storage place now (Cloudinary, ImgBB or our
// database), into the folder of the place: gallery, posts, profiles...
// owner: the logged-in person (or an id). Returns undefined when there is
// no new photo.
const usePhoto = async (photo, owner, current, place = "library") => {
  if (!photo || photo.filename === current?.filename) return undefined;
  if (typeof photo.filename !== "string") throw httpError(400, "Invalid photo");
  const ownerId = String(owner?.id ?? owner);
  // A photo that is already in Cloudinary or ImgBB: used as it is.
  const id = mediaIdOf(photo.filename);
  if (id) {
    const media = await Media.findOne({ _id: id, "owner.id": ownerId, status: "ready" }).lean();
    if (!media || media.kind !== "image") throw httpError(400, "Please upload the photo again");
    return {
      originalname: String(photo.originalname || "").slice(0, 200),
      mimetype: media.contentType,
      filename: media.filename,
      size: media.size,
    };
  }
  const image = await Images.findOne({ filename: photo.filename, owner: ownerId });
  if (!image) throw httpError(400, "Please upload the photo again");
  if (image.inUse) return pick(photo, FIELDS); // already kept: used as it is
  const media = await storePhoto(image, {
    owner,
    place,
    originalname: photo.originalname,
  });
  return {
    originalname: String(photo.originalname || "").slice(0, 200),
    mimetype: image.contentType,
    filename: media.filename,
    size: media.size,
  };
};

const removePhoto = (photo) => removeFile(photo?.filename);

module.exports = { usePhoto, removePhoto };
