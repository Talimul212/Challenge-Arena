const mongoose = require("mongoose");
const { Media } = require("../Models/mediaModel");
const { Images } = require("../Models/imageModel");
const { Users } = require("../Models/userModel");
const { Staffs } = require("../Models/staffModel");
const { Teachers } = require("../Models/teacherModel");
const { FacultyList } = require("../Models/facultyModel");
const { Gallery, Posts, Ads } = require("../Models/campusModel");
const { Slides } = require("../Models/slideModel");
const { httpError } = require("../middleware/errors");
const { checkId } = require("../Utils/validate");
const cloudinary = require("../Utils/storage/cloudinary");
const storage = require("../Utils/storage");

// Every photo and video of the app, for the Media page (admins only).
const LIMIT = 1000;
const MB = 1024 * 1024;
const DAY = 24 * 60 * 60 * 1000;
const ok = (res, data, message, status = 200) =>
  res.status(status).json({ status: true, message, data });

// Tags: short words in small letters, no spaces.
const cleanTags = (input = []) => {
  if (!Array.isArray(input)) throw httpError(400, "Please send the tags as a list");
  const tags = [
    ...new Set(
      input
        .map((tag) =>
          String(tag)
            .trim()
            .toLowerCase()
            .replace(/\s+/g, "-")
            .replace(/[^\p{L}\p{N}_-]/gu, "")
        )
        .filter(Boolean)
    ),
  ];
  if (tags.some((tag) => tag.length > 30)) {
    throw httpError(400, "A tag can have up to 30 letters");
  }
  if (tags.length > 12) throw httpError(400, "Up to 12 tags");
  return tags;
};

// Where each file is used now: a student, a teacher, a post...
const whereUsed = async (filenames) => {
  const map = new Map();
  if (!filenames.length) return map;
  const has = { "photoURL.filename": { $in: filenames } };
  const [students, teachers, gallery, posts, ads, faculties, slides] = await Promise.all([
    Users.find({ ...has, studentId: { $exists: true } })
      .select("name studentId photoURL.filename")
      .lean(),
    Teachers.find(has).select("name photoURL.filename").lean(),
    Gallery.find(has).select("description photoURL.filename").lean(),
    Posts.find(has).select("text photoURL.filename").lean(),
    Ads.find(has).select("title photoURL.filename").lean(),
    FacultyList.find(has).select("facultyName photoURL.filename").lean(),
    Slides.find({ $or: [has, { "video.filename": { $in: filenames } }] })
      .select("title text photoURL.filename video.filename")
      .lean(),
  ]);
  const add = (list, place, label, link) =>
    list.forEach((item) =>
      map.set(item.photoURL.filename, { place, label: label(item), link })
    );
  students.forEach((item) =>
    map.set(item.photoURL.filename, {
      place: "profiles",
      label: `${item.name} (${item.studentId})`,
      link: `/UI/students?q=${item.studentId}`,
    })
  );
  add(teachers, "teachers", (item) => item.name, "/UI/teachers");
  add(gallery, "gallery", (item) => item.description || "A gallery photo", "/UI/gallery");
  add(posts, "posts", (item) => (item.text ? `Post: ${item.text.slice(0, 50)}` : "A post"), "/UI/newsfeed");
  add(ads, "ads", (item) => `Ad: ${item.title}`, null);
  add(faculties, "faculties", (item) => item.facultyName, "/UI/faculty");
  slides.forEach((item) =>
    map.set(item.photoURL?.filename || item.video?.filename, {
      place: "slides",
      label: `Home slider: ${(item.title || item.text).slice(0, 50)}`,
      link: "/UI/homeSlider",
    })
  );
  return map;
};

// The names of the people who uploaded old database photos.
const ownersOf = async (ids) => {
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  const [users, staffs] = await Promise.all([
    Users.find({ _id: { $in: valid } }).select("name isAdmin").lean(),
    Staffs.find({ _id: { $in: valid } }).select("name role").lean(),
  ]);
  return new Map([
    ...users.map((item) => [
      String(item._id),
      { name: item.name, role: item.isAdmin ? "admin" : "student" },
    ]),
    ...staffs.map((item) => [String(item._id), { name: item.name, role: item.role }]),
  ]);
};

const toItem = (media, used) => ({
  _id: String(media._id),
  filename: media.filename,
  kind: media.kind,
  provider: media.provider,
  url: media.url,
  thumb: media.provider === "cloudinary" ? cloudinary.thumbOf(media.url, media.kind) : media.url,
  place: media.place,
  usedIn: used || null,
  tags: media.tags || [],
  originalname: media.originalname,
  contentType: media.contentType,
  size: media.size,
  width: media.width,
  height: media.height,
  duration: media.duration,
  folder: media.folder,
  owner: media.owner?.name ? { name: media.owner.name, role: media.owner.role } : null,
  createdAt: media.createdAt,
});

module.exports.getMedia = async (req, res) => {
  // Videos that never finished uploading are forgotten after a day.
  await Media.deleteMany({
    status: "pending",
    createdAt: { $lt: new Date(Date.now() - DAY) },
  });
  const [media, old] = await Promise.all([
    Media.find({ status: "ready" }).sort({ createdAt: -1 }).limit(LIMIT).lean(),
    Images.aggregate([
      { $match: { inUse: true } },
      {
        $project: {
          filename: 1,
          contentType: 1,
          owner: 1,
          createdAt: 1,
          size: { $binarySize: "$data" },
        },
      },
      { $sort: { createdAt: -1 } },
      { $limit: LIMIT },
    ]),
  ]);
  // Old database photos without a record yet.
  const known = new Set(media.map((item) => item.filename));
  const legacy = old.filter((item) => !known.has(item.filename));
  const [used, owners] = await Promise.all([
    whereUsed([...known, ...legacy.map((item) => item.filename)].filter(Boolean)),
    ownersOf([...new Set(legacy.map((item) => String(item.owner)))]),
  ]);
  const items = [
    ...media.map((item) => toItem(item, used.get(item.filename))),
    ...legacy.map((item) => ({
      _id: `img-${item._id}`,
      filename: item.filename,
      kind: "image",
      provider: "mongodb",
      url: null,
      thumb: null,
      place: used.get(item.filename)?.place || "library",
      usedIn: used.get(item.filename) || null,
      tags: [],
      originalname: "",
      contentType: item.contentType,
      size: item.size,
      owner: owners.get(String(item.owner)) || null,
      createdAt: item.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  ok(res, items);
};

module.exports.getStorage = async (req, res) =>
  ok(res, await storage.storageReport({ fresh: req.query.fresh === "1" }));

module.exports.saveSettings = async (req, res) => {
  await storage.saveMediaSettings(req.body, req.user);
  ok(res, await storage.storageReport(), "Storage switch saved");
};

// The record of a file. An old database photo gets its record now.
const findMedia = async (id) => {
  if (String(id).startsWith("img-")) {
    const image = await Images.findById(checkId(String(id).slice(4)))
      .select("filename contentType owner")
      .lean();
    if (!image) throw httpError(404, "File not found");
    const media = await Media.findOne({ filename: image.filename });
    if (media) return media;
    const [sized] = await Images.aggregate([
      { $match: { _id: image._id } },
      { $project: { size: { $binarySize: "$data" } } },
    ]);
    const used = (await whereUsed([image.filename])).get(image.filename);
    const [owner] = (await ownersOf([String(image.owner)])).values();
    return new Media({
      filename: image.filename,
      kind: "image",
      provider: "mongodb",
      place: used?.place || "library",
      contentType: image.contentType,
      size: sized?.size || 0,
      owner: { id: String(image.owner), name: owner?.name || "", role: owner?.role || "" },
    });
  }
  const media = await Media.findOne({ _id: checkId(id), status: "ready" });
  if (!media) throw httpError(404, "File not found");
  return media;
};

module.exports.setTags = async (req, res) => {
  const media = await findMedia(req.params.id);
  media.tags = cleanTags(req.body?.tags);
  await media.save();
  ok(res, { _id: String(media._id), tags: media.tags }, "Tags saved");
};

module.exports.removeMedia = async (req, res) => {
  const media = await findMedia(req.params.id);
  const used = (await whereUsed([media.filename])).get(media.filename);
  if (used) {
    throw httpError(409, `It is used: ${used.label}. Remove it there first.`);
  }
  await storage.removeFile(media.filename);
  ok(res, { _id: req.params.id }, "Deleted");
};

// A photo for the library, uploaded first with /file-upload.
module.exports.addPhoto = async (req, res) => {
  const { filename, originalname } = req.body || {};
  const tags = cleanTags(req.body?.tags);
  const image =
    typeof filename === "string" &&
    (await Images.findOne({ filename, owner: req.user.id, inUse: false }));
  if (!image) throw httpError(400, "Please upload the photo again");
  const media = await storage.storePhoto(image, {
    owner: req.user,
    place: "library",
    originalname,
    tags,
  });
  ok(
    res,
    toItem(media.toObject(), null),
    `Saved in ${storage.NAMES[media.provider]}`,
    201
  );
};

// A video goes from the browser straight to Cloudinary. Step 1: the record
// and the signed upload.
module.exports.startVideo = async (req, res) => {
  if (!cloudinary.isReady()) {
    throw httpError(400, "Videos need Cloudinary. Add its keys to the .env file.");
  }
  if (!(await storage.cloudinaryHasRoom())) {
    throw httpError(400, "Cloudinary is nearly full, so no new videos for now.");
  }
  const { name, size, contentType } = req.body || {};
  if (!/^video\/(mp4|webm|quicktime)$/.test(contentType || "")) {
    throw httpError(400, "The video must be an mp4, webm or mov file");
  }
  const usage = await cloudinary.usage().catch(() => null);
  const max = usage?.videoMax || 100 * MB;
  if (!(Number(size) > 0) || Number(size) > max) {
    throw httpError(400, `A video can be up to ${Math.round(max / MB)} MB`);
  }
  const media = new Media({
    kind: "video",
    provider: "cloudinary",
    status: "pending",
    place: "library",
    folder: storage.folderOf("library"),
    originalname: String(name || "").slice(0, 200),
    contentType,
    size: Number(size),
    owner: storage.ownerOf(req.user),
    tags: [...new Set(["library", ...cleanTags(req.body?.tags)])],
  });
  media.filename = storage.mediaFilename(media);
  await media.save();
  const upload = cloudinary.signUpload({
    kind: "video",
    folder: media.folder,
    publicId: String(media._id),
    tags: media.tags,
  });
  ok(res, { _id: String(media._id), upload, max }, "Ready to upload", 201);
};

// Step 2: Cloudinary is asked whether the video is really there.
module.exports.finishVideo = async (req, res) => {
  const media = await Media.findOne({
    _id: checkId(req.params.id),
    status: "pending",
    "owner.id": String(req.user.id),
  });
  if (!media) throw httpError(404, "This upload was not found");
  const id = String(media._id);
  const publicId = String(req.body?.publicId || "");
  if (publicId !== id && publicId !== `${media.folder}/${id}`) {
    throw httpError(400, "This is not the video that was started");
  }
  const file = await cloudinary.getFile(publicId, "video").catch(() => null);
  if (!file?.url) {
    throw httpError(400, "Cloudinary does not have this video. Please upload it again.");
  }
  const found = Object.entries(file).filter(([, value]) => value != null);
  media.set({ ...Object.fromEntries(found), status: "ready" });
  await media.save();
  ok(res, toItem(media.toObject(), null), "Video saved in Cloudinary");
};
