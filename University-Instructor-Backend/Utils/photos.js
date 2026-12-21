const { Images } = require("../Models/imageModel");
const { httpError } = require("../middleware/errors");
const { pick } = require("./validate");

// Marks an uploaded photo as used and returns the parts that are saved.
// Returns undefined when there is no new photo.
const usePhoto = async (photo, ownerId, current) => {
  if (!photo || photo.filename === current?.filename) return undefined;
  if (typeof photo.filename !== "string") throw httpError(400, "Invalid photo");
  const image = await Images.findOneAndUpdate(
    { filename: photo.filename, owner: ownerId },
    { $set: { inUse: true } }
  )
    .select("_id")
    .lean();
  if (!image) throw httpError(400, "Please upload the photo again");
  return pick(photo, ["originalname", "mimetype", "filename", "size"]);
};

const removePhoto = async (photo) => {
  if (photo?.filename) await Images.deleteOne({ filename: photo.filename });
};

module.exports = { usePhoto, removePhoto };
