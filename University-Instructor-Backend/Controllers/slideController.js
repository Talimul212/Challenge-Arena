const { Slides, KINDS } = require("../Models/slideModel");
const { Media } = require("../Models/mediaModel");
const { Images } = require("../Models/imageModel");
const { usePhoto, removePhoto } = require("../Utils/photos");
const cloudinary = require("../Utils/storage/cloudinary");
const { httpError } = require("../middleware/errors");
const { pick, checkId, checkDepartment } = require("../Utils/validate");
const { notifyAll } = require("../Utils/notify");
const { send, rooms } = require("../config/realtime");

// The home slider of the app. Emergency notices come first, then the
// slides in the order the dashboard chose, the newest first.
const MAX_SHOWN = 12;
const RANK = { emergency: 0, event: 1, program: 1, ad: 2, quote: 3 };

const sortSlides = (list) =>
  [...list].sort(
    (a, b) =>
      (a.kind === "emergency" ? 0 : 1) - (b.kind === "emergency" ? 0 : 1) ||
      a.order - b.order ||
      RANK[a.kind] - RANK[b.kind] ||
      new Date(b.createdAt) - new Date(a.createdAt)
  );

const toDate = (value, label) => {
  if (value === null || value === undefined || value === "") return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw httpError(400, `Please enter a valid ${label}`);
  return date;
};

// Tells the phones to load the slider again.
const tellPhones = (slide) =>
  send(slide.department ? rooms.department(slide.department) : null, "slides", {
    _id: slide._id,
  });

// GET /slides: what one student sees now.
module.exports.getSlides = async (req, res) => {
  const now = new Date();
  const list = await Slides.find({
    isOn: true,
    startsAt: { $lte: now },
    $and: [
      { $or: [{ endsAt: null }, { endsAt: { $gt: now } }] },
      { department: { $in: [null, req.user.department] } },
    ],
  })
    .select("-createdBy -createdByName")
    .limit(60)
    .lean();
  res.status(200).json({ status: true, data: sortSlides(list).slice(0, MAX_SHOWN) });
};

// GET /slides/all: every slide, for the dashboard.
module.exports.getAllSlides = async (req, res) => {
  const filter =
    req.user.role === "admin" ? {} : { department: { $in: [null, req.user.department] } };
  const list = await Slides.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  res.status(200).json({ status: true, data: sortSlides(list) });
};

const readSlide = async (body, user) => {
  const data = pick(body, ["kind", "title", "text", "author", "link", "isOn", "order"]);
  if (!KINDS.includes(data.kind)) throw httpError(400, "Please select a type");
  if (typeof data.text !== "string" || !data.text.trim()) {
    throw httpError(400, "Please write the text");
  }
  if (data.link) {
    data.link = String(data.link).trim();
    if (!/^(\/(?!\/)[\w\-/?=&.%]*|https:\/\/\S+)$/.test(data.link)) {
      throw httpError(400, "The link must be a page of the app (/buI/...) or start with https://");
    }
  }
  data.isOn = data.isOn !== false;
  data.order = Number.isFinite(Number(data.order)) ? Math.round(Number(data.order)) : 0;
  data.date = toDate(body?.date, "date");
  data.startsAt = toDate(body?.startsAt, "start date") || new Date();
  data.endsAt = toDate(body?.endsAt, "end date");
  if (data.endsAt && data.endsAt <= data.startsAt) {
    throw httpError(400, "The end must be after the start");
  }
  if (["event", "program"].includes(data.kind) && !data.date) {
    throw httpError(400, "Please select the date");
  }
  // Staff can make slides only for their own department.
  data.department = user.role === "admin" ? body?.department || null : user.department;
  if (data.department) await checkDepartment(data.department);
  return data;
};

// The picture or video of a slide. mediaType: "photo" (uploaded now),
// "library" (a picture of the Media page), "video" (a video of the Media
// page) or "none";
// without it the slide keeps what it has.
const readMedia = async (body, user, current) => {
  const type = body?.mediaType;
  if (type === undefined) return {};
  const fit = body.fit === "fit" ? "fit" : "fill";
  if (type === "video") {
    if (user.role !== "admin") throw httpError(403, "Only the admin can add videos");
    const media = await Media.findOne({
      url: String(body.video || ""),
      kind: "video",
      status: "ready",
    }).lean();
    if (!media) throw httpError(400, "Please choose a video from the Media library");
    return {
      photoURL: undefined,
      video: {
        url: media.url,
        thumb: cloudinary.thumbOf(media.url, "video"),
        filename: media.filename,
        name: media.originalname,
      },
      fit,
    };
  }
  if (type === "library") {
    if (user.role !== "admin") throw httpError(403, "Only the admin can use the Media page");
    const filename = String(body.libraryPhoto || "");
    const media =
      filename &&
      (await Media.findOne({ filename, kind: "image", status: "ready" }).lean());
    const old =
      filename && !media
        ? await Images.findOne({ filename, inUse: true }).select("filename contentType").lean()
        : null;
    if (!media && !old) throw httpError(400, "Please choose a picture from the Media library");
    return {
      photoURL: {
        originalname: media?.originalname || "",
        mimetype: media?.contentType || old.contentType,
        filename,
        size: media?.size,
        isLibrary: true,
      },
      video: undefined,
      fit,
    };
  }
  if (type === "photo") {
    const fresh = body.photoURL
      ? await usePhoto(body.photoURL, user, current?.photoURL, "slides")
      : undefined;
    const photo = fresh || current?.photoURL;
    if (!photo?.filename) throw httpError(400, "Please choose a picture");
    return { photoURL: photo, video: undefined, fit };
  }
  if (type !== "none") throw httpError(400, "Please choose picture, video or none");
  return { photoURL: undefined, video: undefined, fit: undefined };
};

// An uploaded picture that the slide does not use any more is deleted.
// A picture of the Media page stays there. The slide is already saved or
// deleted, so a problem here is only written to the log.
const dropOldPhoto = async (before, after) => {
  if (!before?.filename || before.isLibrary || before.filename === after?.filename) return;
  try {
    await removePhoto(before);
  } catch (error) {
    console.error("Could not delete the old slide picture:", error.message);
  }
};

// An emergency notice also goes to the students' notifications.
const tellStudents = (slide) =>
  slide.kind === "emergency" && slide.isOn
    ? notifyAll(slide.department, `🚨 ${slide.title || slide.text}`, "/")
    : null;

module.exports.addSlide = async (req, res) => {
  const slide = await Slides.create({
    ...(await readSlide(req.body, req.user)),
    ...(await readMedia(req.body, req.user, null)),
    createdBy: req.user.id,
    createdByName: req.user.name,
  });
  await tellStudents(slide);
  tellPhones(slide);
  res.status(201).json({ status: true, message: "Slide added", data: slide });
};

const ownSlide = (req) => ({
  _id: checkId(req.params.id),
  ...(req.user.role !== "admin" && { department: req.user.department }),
});

module.exports.updateSlide = async (req, res) => {
  const slide = await Slides.findOne(ownSlide(req));
  if (!slide) throw httpError(404, "Slide not found");
  const wasOn = slide.isOn && slide.kind === "emergency";
  const oldPhoto = slide.photoURL?.filename ? { ...slide.toObject().photoURL } : null;
  slide.set({
    ...(await readSlide(req.body, req.user)),
    ...(await readMedia(req.body, req.user, oldPhoto && { photoURL: oldPhoto })),
  });
  await slide.save();
  await dropOldPhoto(oldPhoto, slide.photoURL);
  if (!wasOn) await tellStudents(slide);
  tellPhones(slide);
  res.status(200).json({ status: true, message: "Slide saved", data: slide });
};

// Only on or off, from the list.
module.exports.switchSlide = async (req, res) => {
  const slide = await Slides.findOneAndUpdate(
    ownSlide(req),
    { $set: { isOn: req.body?.isOn === true } },
    { new: true }
  ).lean();
  if (!slide) throw httpError(404, "Slide not found");
  tellPhones(slide);
  res.status(200).json({
    status: true,
    message: slide.isOn ? "Shown in the app" : "Hidden from the app",
    data: slide,
  });
};

module.exports.removeSlide = async (req, res) => {
  const slide = await Slides.findOneAndDelete(ownSlide(req)).lean();
  if (!slide) throw httpError(404, "Slide not found");
  await dropOldPhoto(slide.photoURL, null);
  tellPhones(slide);
  res.status(200).json({ status: true, message: "Deleted", data: { _id: slide._id } });
};
