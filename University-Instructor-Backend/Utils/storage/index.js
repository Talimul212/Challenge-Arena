const mongoose = require("mongoose");
const { Media } = require("../../Models/mediaModel");
const { Images } = require("../../Models/imageModel");
const { Settings } = require("../../Models/securityModel");
const { httpError } = require("../../middleware/errors");
const cloudinary = require("./cloudinary");
const imgbb = require("./imgbb");

// New photos go to the first place in this order that has room. Videos go
// only to Cloudinary. Our own database is the last place for photos.
const ORDER = ["cloudinary", "imgbb", "mongodb"];
const NAMES = { cloudinary: "Cloudinary", imgbb: "ImgBB", mongodb: "Our database" };
const ROOT = "university-instructor";
const PLACES = ["gallery", "posts", "ads", "teachers", "profiles", "faculties", "slides", "library"];
const SWITCH = { min: 50, max: 100, standard: 90 };

const TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};
const mediaFilename = (media) => `m-${media._id}${TYPES[media.contentType] || ""}`;
// The media id inside "m-<id>.jpg", or null for an old database photo.
const mediaIdOf = (filename) =>
  /^m-([a-f0-9]{24})(\.[a-z0-9]+)?$/i.exec(filename || "")?.[1] || null;
const folderOf = (place) => `${ROOT}/${PLACES.includes(place) ? place : "library"}`;
const ownerOf = (user) =>
  user && typeof user === "object"
    ? { id: String(user.id || user._id), name: user.name || "", role: user.role || "" }
    : { id: String(user || ""), name: "", role: "" };

// ---- Settings: when Cloudinary counts as full
let saved = null;
const getMediaSettings = async () => {
  if (saved && saved.until > Date.now()) return saved.value;
  const item = await Settings.findOne({ key: "media" }).lean();
  const value = {
    switchAt: item?.switchAt || SWITCH.standard,
    updatedBy: item?.updatedBy || null,
    updatedAt: item?.updatedAt || null,
  };
  saved = { value, until: Date.now() + 15 * 1000 };
  return value;
};

const saveMediaSettings = async (body, user) => {
  const switchAt = Number(body?.switchAt);
  if (!Number.isInteger(switchAt) || switchAt < SWITCH.min || switchAt > SWITCH.max) {
    throw httpError(400, `The switch level must be from ${SWITCH.min} to ${SWITCH.max}%`);
  }
  await Settings.updateOne(
    { key: "media" },
    { $set: { switchAt, updatedBy: user.name } },
    { upsert: true, runValidators: true }
  );
  saved = null;
  return getMediaSettings();
};

// Cloudinary has room while its usage is under the switch level. When the
// usage can't be read, the upload is tried; it fails by itself when full.
const cloudinaryHasRoom = async () => {
  if (!cloudinary.isReady()) return false;
  const usage = await cloudinary.usage().catch(() => null);
  if (!usage) return true;
  const { switchAt } = await getMediaSettings();
  return usage.usedPercent < switchAt;
};

// Where a new photo goes now.
const nextPlace = async () => {
  if (await cloudinaryHasRoom()) return "cloudinary";
  if (imgbb.isReady()) return "imgbb";
  return "mongodb";
};

// Moves a photo that was just uploaded (kept in our database for now) to the
// best place, and returns its record. place: gallery, posts and so on.
const storePhoto = async (image, { owner, place, originalname = "", tags = [] }) => {
  const who = ownerOf(owner);
  const spot = PLACES.includes(place) ? place : "library";
  const media = new Media({
    kind: "image",
    provider: "mongodb",
    place: spot,
    originalname: String(originalname).slice(0, 200),
    contentType: image.contentType,
    size: image.data.length,
    owner: who,
    tags: [...new Set([spot, ...tags])],
  });
  const folder = folderOf(spot);
  const file = { contentType: image.contentType, name: String(media._id) };
  const uploads = {
    cloudinary: async () =>
      (await cloudinaryHasRoom()) &&
      cloudinary.upload(image.data, {
        folder,
        publicId: String(media._id),
        tags: [...media.tags, who.role].filter(Boolean),
        contentType: image.contentType,
      }),
    imgbb: async () => imgbb.isReady() && imgbb.upload(image.data, file),
  };
  for (const name of ORDER.slice(0, 2)) {
    try {
      const result = await uploads[name]();
      if (!result) continue;
      const found = Object.entries(result).filter(([, value]) => value != null);
      media.set({
        ...Object.fromEntries(found),
        provider: name,
        folder: name === "cloudinary" ? folder : null,
        size: result.size || media.size,
      });
      break;
    } catch (error) {
      console.error(`Could not keep a photo in ${NAMES[name]}:`, error.message);
    }
  }
  if (media.provider === "mongodb") {
    media.filename = image.filename;
    await media.save();
    await Images.updateOne({ _id: image._id }, { $set: { inUse: true } });
  } else {
    media.filename = mediaFilename(media);
    await media.save();
    await Images.deleteOne({ _id: image._id }); // the copy is not needed now
  }
  return media;
};

// Removes a file from its place. ImgBB can't delete by API: only our record goes.
const removeRemote = async (media) => {
  try {
    if (media.provider === "cloudinary" && media.publicId) {
      await cloudinary.destroy(media.publicId, media.kind);
    }
  } catch (error) {
    console.error("Could not delete a file in Cloudinary:", error.message);
  }
};

const removeFile = async (filename) => {
  if (!filename) return;
  const id = mediaIdOf(filename);
  const media = id ? await Media.findById(id) : await Media.findOne({ filename });
  if (media) {
    await removeRemote(media);
    await media.deleteOne();
  }
  if (!id) await Images.deleteOne({ filename });
};

// All files of one person, when the person is deleted.
const removeFilesOf = async (ownerId) => {
  const list = await Media.find({ "owner.id": String(ownerId) });
  for (const media of list) await removeRemote(media);
  await Media.deleteMany({ _id: { $in: list.map((media) => media._id) } });
};

// How full each place is, for the Media page.
const storageReport = async ({ fresh = false } = {}) => {
  // The usage first, so "next" below uses the same new number.
  const usage = await cloudinary.usage({ fresh }).catch((error) => ({ error: error.message }));
  const [settings, mine, database, next] = await Promise.all([
    getMediaSettings(),
    Media.aggregate([
      { $match: { status: "ready" } },
      { $group: { _id: "$provider", count: { $sum: 1 }, size: { $sum: "$size" } } },
    ]),
    Images.aggregate([
      { $match: { inUse: true } },
      { $group: { _id: null, count: { $sum: 1 }, size: { $sum: { $binarySize: "$data" } } } },
    ]),
    nextPlace(),
  ]);
  const stats = await mongoose.connection.db.stats().catch(() => null);
  const ours = Object.fromEntries(mine.map((item) => [item._id, item]));
  return {
    switchAt: settings.switchAt,
    updatedBy: settings.updatedBy,
    updatedAt: settings.updatedAt,
    switch: SWITCH,
    next,
    places: [
      {
        key: "cloudinary",
        name: NAMES.cloudinary,
        isReady: cloudinary.isReady(),
        takes: "Photos and videos",
        count: ours.cloudinary?.count || 0,
        size: ours.cloudinary?.size || 0,
        usage: usage?.error ? null : usage,
        error: usage?.error || null,
      },
      {
        key: "imgbb",
        name: NAMES.imgbb,
        isReady: imgbb.isReady(),
        takes: "Photos only",
        count: ours.imgbb?.count || 0,
        size: ours.imgbb?.size || 0,
      },
      {
        key: "mongodb",
        name: NAMES.mongodb,
        isReady: true,
        takes: "Photos up to 4 MB",
        count: database[0]?.count || 0,
        size: database[0]?.size || 0,
        databaseSize: stats ? stats.dataSize + (stats.indexSize || 0) : null,
      },
    ],
  };
};

module.exports = {
  ORDER,
  NAMES,
  PLACES,
  folderOf,
  ownerOf,
  mediaFilename,
  mediaIdOf,
  getMediaSettings,
  saveMediaSettings,
  cloudinaryHasRoom,
  storePhoto,
  removeRemote,
  removeFile,
  removeFilesOf,
  storageReport,
};
