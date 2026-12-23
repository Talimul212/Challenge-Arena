const { Slides, KINDS } = require("../Models/slideModel");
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

// An emergency notice also goes to the students' notifications.
const tellStudents = (slide) =>
  slide.kind === "emergency" && slide.isOn
    ? notifyAll(slide.department, `🚨 ${slide.title || slide.text}`, "/")
    : null;

module.exports.addSlide = async (req, res) => {
  const slide = await Slides.create({
    ...(await readSlide(req.body, req.user)),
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
  slide.set(await readSlide(req.body, req.user));
  await slide.save();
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
  tellPhones(slide);
  res.status(200).json({ status: true, message: "Deleted", data: { _id: slide._id } });
};
