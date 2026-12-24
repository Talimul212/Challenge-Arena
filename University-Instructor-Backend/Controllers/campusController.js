// Tuition, blood bank, buy and sell, gallery, notices, notifications, contact.
const {
  Tuitions,
  BloodRequests,
  Donors,
  Ads,
  Gallery,
  Notices,
  Notifications,
  Inbox,
  FEEDBACK_TOPICS,
} = require("../Models/campusModel");
const { httpError } = require("../middleware/errors");
const { pick, checkId, checkDepartment } = require("../Utils/validate");
const { usePhoto, removePhoto } = require("../Utils/photos");
const { notifyUsers, notifyAll } = require("../Utils/notify");
const { send, rooms } = require("../config/realtime");
const { EMAIL } = require("../Utils/patterns");

const AUTHOR = "name photoURL gender studentId";
const LIMIT = 100;
// A student can have this many tuition posts, ads or blood requests.
const MAX_ITEMS = 30;

const ok = (res, data, message, status = 200) =>
  res.status(status).json({ status: true, message, data });

const checkCount = async (Model, author) => {
  if ((await Model.countDocuments({ author })) >= MAX_ITEMS) {
    throw httpError(400, "You have too many posts. Please delete an old one.");
  }
};

const listOf = (Model, filter = {}) =>
  Model.find(filter)
    .sort({ createdAt: -1 })
    .limit(LIMIT)
    .populate("author", AUTHOR)
    .lean();

const withAuthor = (item, user) => ({
  ...item.toObject(),
  author: { ...pick(user, ["name", "photoURL", "gender", "studentId"]), _id: user.id },
});

// Deletes the student's own item. An admin can delete every item.
const removeItem = (Model) => async (req, res) => {
  const filter = { _id: checkId(req.params.id) };
  if (req.user.role === "student") filter.author = req.user.id;
  const item = await Model.findOneAndDelete(filter).lean();
  if (!item) throw httpError(404, "This post was not found");
  await removePhoto(item.photoURL);
  ok(res, { _id: item._id }, "Deleted");
};

// ---- Tuition
module.exports.getTuitions = async (req, res) => ok(res, await listOf(Tuitions));

module.exports.addTuition = async (req, res) => {
  await checkCount(Tuitions, req.user.id);
  const item = await Tuitions.create({
    ...pick(req.body, ["kind", "description", "location"]),
    author: req.user.id,
  });
  if (item.kind === "tutorNeed") {
    await notifyAll(
      null,
      `${req.user.name} is looking for a tutor${
        item.location ? ` in ${item.location}` : ""
      }`,
      "/buI/tuition",
      req.user.id
    );
  }
  ok(res, withAuthor(item, req.user), "Tuition post added", 201);
};
module.exports.removeTuition = removeItem(Tuitions);

// ---- Blood bank
module.exports.getBloodRequests = async (req, res) => {
  // A request stays for one day after the needed time.
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const filter = { neededAt: { $gte: yesterday }, isClosed: { $ne: true } };
  ok(res, await listOf(BloodRequests, filter));
};

module.exports.addBloodRequest = async (req, res) => {
  await checkCount(BloodRequests, req.user.id);
  const data = pick(req.body, [
    "bloodGroup",
    "bags",
    "location",
    "neededAt",
    "note",
    "phone",
  ]);
  if (data.neededAt && new Date(data.neededAt) < Date.now() - 60 * 60 * 1000) {
    throw httpError(400, "The needed time is already over");
  }
  const item = await BloodRequests.create({ ...data, author: req.user.id });
  const donors = await Donors.find({
    bloodGroup: item.bloodGroup,
    isAvailable: true,
    user: { $ne: req.user.id },
  })
    .select("user")
    .limit(200)
    .lean();
  await notifyUsers(
    donors.map((donor) => donor.user),
    `${item.bloodGroup} blood is needed at ${item.location}`,
    "/buI/bloodBank"
  );
  ok(res, withAuthor(item, req.user), "Blood request added", 201);
};
module.exports.removeBloodRequest = removeItem(BloodRequests);

// The student found blood. An admin can also close a request.
module.exports.closeBloodRequest = async (req, res) => {
  const filter = { _id: checkId(req.params.id), isClosed: { $ne: true } };
  if (req.user.role === "student") filter.author = req.user.id;
  const item = await BloodRequests.findOneAndUpdate(
    filter,
    { isClosed: true, closedAt: new Date() },
    { new: true }
  ).lean();
  if (!item) throw httpError(404, "This request was not found");
  ok(res, { _id: item._id }, "The request is closed. We are glad you found blood");
};

// For the dashboard: requests of the last 90 days (also closed ones) and
// every donor (also the ones who can't donate now).
module.exports.getBloodOverview = async (req, res) => {
  const since = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const [requests, donors] = await Promise.all([
    BloodRequests.find({ createdAt: { $gte: since } })
      .sort({ createdAt: -1 })
      .limit(500)
      .populate("author", AUTHOR)
      .lean(),
    Donors.find()
      .sort({ updatedAt: -1 })
      .limit(1000)
      .populate("user", AUTHOR)
      .lean(),
  ]);
  ok(res, { requests, donors: donors.filter((donor) => donor.user) });
};

// The admin takes a wrong donor profile away.
module.exports.removeDonor = async (req, res) => {
  const donor = await Donors.findByIdAndDelete(checkId(req.params.id)).lean();
  if (!donor) throw httpError(404, "This donor was not found");
  ok(res, { _id: donor._id }, "Deleted");
};

module.exports.getDonors = async (req, res) => {
  const donors = await Donors.find({ isAvailable: true })
    .sort({ updatedAt: -1 })
    .limit(300)
    .populate("user", AUTHOR)
    .lean();
  ok(res, donors.filter((donor) => donor.user));
};

module.exports.getMyDonor = async (req, res) =>
  ok(res, await Donors.findOne({ user: req.user.id }).lean());

module.exports.saveMyDonor = async (req, res) => {
  const donor =
    (await Donors.findOne({ user: req.user.id })) ||
    new Donors({ user: req.user.id });
  donor.set(pick(req.body, ["bloodGroup", "phone", "location", "isAvailable"]));
  await donor.save();
  ok(res, donor, "Your donor profile is saved");
};

// ---- Buy and sell
module.exports.getAds = async (req, res) => ok(res, await listOf(Ads));

module.exports.getAd = async (req, res) => {
  const ad = await Ads.findById(checkId(req.params.id))
    .populate("author", AUTHOR)
    .lean();
  if (!ad) throw httpError(404, "This ad was not found");
  ok(res, ad);
};

module.exports.addAd = async (req, res) => {
  await checkCount(Ads, req.user.id);
  const data = pick(req.body, [
    "title",
    "category",
    "department",
    "option",
    "price",
    "description",
  ]);
  await checkDepartment(data.department);
  if (data.option === "Donate" || data.option === "Exchange") data.price = 0;
  else if (!(Number(data.price) > 0)) {
    throw httpError(400, "Please enter the price");
  }
  const item = new Ads({ ...data, author: req.user.id });
  await item.validate();
  item.photoURL = await usePhoto(req.body.photoURL, req.user, null, "ads");
  if (!item.photoURL?.filename) throw httpError(400, "Please add a photo");
  await item.save();
  ok(res, withAuthor(item, req.user), "Your ad is posted", 201);
};
module.exports.removeAd = removeItem(Ads);

// ---- Gallery
module.exports.getGallery = async (req, res) =>
  ok(res, await Gallery.find().sort({ createdAt: -1 }).limit(LIMIT).lean());

module.exports.addGallery = async (req, res) => {
  const item = new Gallery({
    ...pick(req.body, ["category", "description"]),
    createdBy: req.user.id,
  });
  await item.validate();
  item.photoURL = await usePhoto(req.body.photoURL, req.user, null, "gallery");
  if (!item.photoURL?.filename) throw httpError(400, "Please add a photo");
  await item.save();
  await notifyAll(
    null,
    `New photo in the gallery${item.description ? `: ${item.description}` : ""}`,
    "/buI/gellary"
  );
  ok(res, item, "Photo added to the gallery", 201);
};

module.exports.removeGallery = async (req, res) => {
  const filter = { _id: checkId(req.params.id) };
  if (req.user.role !== "admin") filter.createdBy = req.user.id;
  const item = await Gallery.findOneAndDelete(filter).lean();
  if (!item) throw httpError(404, "You can delete only your own photos");
  await removePhoto(item.photoURL);
  ok(res, { _id: item._id }, "Deleted");
};

// ---- Notice and event
module.exports.getNotices = async (req, res) => {
  const filter =
    req.user.role === "admin"
      ? {}
      : { department: { $in: [null, req.user.department] } };
  ok(res, await Notices.find(filter).sort({ createdAt: -1 }).limit(LIMIT).lean());
};

const readNotice = async (body, user) => {
  const data = pick(body, ["kind", "title", "description", "date"]);
  if (data.date === "") data.date = null;
  if (data.kind === "event" && !data.date) {
    throw httpError(400, "Please select the date of the event");
  }
  // Staff can write only for their own department.
  data.department =
    user.role === "admin" ? body?.department || null : user.department;
  if (data.department) await checkDepartment(data.department);
  return data;
};

module.exports.addNotice = async (req, res) => {
  const item = await Notices.create({
    ...(await readNotice(req.body, req.user)),
    createdBy: req.user.id,
    createdByName: req.user.name,
  });
  await notifyAll(
    item.department,
    `${item.kind === "event" ? "Event" : "Notice"}: ${item.title}`,
    "/buI/noticeEvent"
  );
  ok(res, item, "Notice added", 201);
};

const ownNotice = (req) => ({
  _id: checkId(req.params.id),
  ...(req.user.role !== "admin" && { department: req.user.department }),
});

module.exports.updateNotice = async (req, res) => {
  const item = await Notices.findOne(ownNotice(req));
  if (!item) throw httpError(404, "Notice not found");
  item.set(await readNotice(req.body, req.user));
  await item.save();
  ok(res, item, "Notice updated");
};

module.exports.removeNotice = async (req, res) => {
  const item = await Notices.findOneAndDelete(ownNotice(req)).lean();
  if (!item) throw httpError(404, "Notice not found");
  ok(res, { _id: item._id }, "Deleted");
};

// ---- Notifications of a student
module.exports.getNotifications = async (req, res) => {
  const items = await Notifications.find({
    $or: [
      { user: req.user.id },
      { user: null, department: { $in: [null, req.user.department] } },
    ],
    from: { $ne: req.user.id }, // not about the student's own posts
  })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  ok(res, items);
};

// ---- Contact messages and reports for the admin
module.exports.addContact = async (req, res) => {
  const data = pick(req.body, ["name", "email", "message"]);
  if (!EMAIL.test(String(data.email || "").trim())) {
    throw httpError(400, "Please enter a valid email");
  }
  const item = await Inbox.create({ ...data, kind: "contact", from: req.user.id });
  // The dashboard shows it at once.
  send(rooms.area("inbox"), "inbox", { _id: item._id, kind: item.kind, name: item.name });
  ok(res, null, "Thank you. Your message is sent.", 201);
};

// ---- Feedback from the app: 1 to 5 stars, a topic and a few words.
const FEEDBACK_PER_DAY = 5;

module.exports.addFeedback = async (req, res) => {
  const rating = Number(req.body?.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw httpError(400, "Please choose 1 to 5 stars");
  }
  const topic = FEEDBACK_TOPICS.includes(req.body?.topic) ? req.body.topic : "other";
  const message = String(req.body?.message || "").trim();
  if (message.length > 2000) throw httpError(400, "The feedback is too long");
  const today = await Inbox.countDocuments({
    kind: "feedback",
    from: req.user.id,
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
  });
  if (today >= FEEDBACK_PER_DAY) {
    throw httpError(429, "You sent a lot of feedback today. Please try again tomorrow.");
  }
  const item = await Inbox.create({
    kind: "feedback",
    from: req.user.id,
    name: req.user.name,
    email: req.user.email,
    rating,
    topic,
    message: message || "Only the stars, no words.",
  });
  send(rooms.area("inbox"), "inbox", { _id: item._id, kind: item.kind, name: item.name });
  ok(res, null, "Thank you for your feedback!", 201);
};

// The student's own feedback, and whether the team has read it.
module.exports.getMyFeedback = async (req, res) => {
  const items = await Inbox.find({ kind: "feedback", from: req.user.id })
    .select("rating topic message seenBy createdAt")
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();
  ok(
    res,
    items.map(({ seenBy, ...item }) => ({ ...item, isSeen: (seenBy || []).length > 0 }))
  );
};

// Each person has their own "new" messages: the ones they have not opened.
const forReader = (item, me) => {
  const { seenBy, ...rest } = item;
  return { ...rest, isSeen: (seenBy || []).some((id) => String(id) === String(me)) };
};

module.exports.getInbox = async (req, res) => {
  const items = await Inbox.find().sort({ createdAt: -1 }).limit(LIMIT).lean();
  ok(res, items.map((item) => forReader(item, req.user.id)));
};

module.exports.seeInbox = async (req, res) => {
  const result = await Inbox.updateOne(
    { _id: checkId(req.params.id) },
    { $addToSet: { seenBy: req.user.id } }
  );
  if (!result.matchedCount) throw httpError(404, "Message not found");
  ok(res, { _id: req.params.id });
};

module.exports.seeAllInbox = async (req, res) => {
  const result = await Inbox.updateMany(
    { seenBy: { $ne: req.user.id } },
    { $addToSet: { seenBy: req.user.id } }
  );
  ok(res, { count: result.modifiedCount }, "All messages are marked as seen");
};

module.exports.removeInbox = async (req, res) => {
  const item = await Inbox.findByIdAndDelete(checkId(req.params.id)).lean();
  if (!item) throw httpError(404, "Message not found");
  ok(res, { _id: item._id }, "Deleted");
};
