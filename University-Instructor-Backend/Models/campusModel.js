// What students share with each other. The names start with "university",
// because the database also holds the collections of another app.
const mongoose = require("mongoose");
const { PHONE, BLOOD_GROUPS } = require("../Utils/patterns");

const student = {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Users",
  required: true,
};
const text = (label, maxlength, required = true) => ({
  type: String,
  trim: true,
  maxlength: [maxlength, `${label} is too long`],
  ...(required && { required: [true, `${label} is required`] }),
});
const phone = {
  type: String,
  trim: true,
  required: [true, "Phone number is required"],
  match: [PHONE, "Please enter a valid phone number"],
};
const bloodGroup = {
  type: String,
  required: [true, "Blood group is required"],
  enum: { values: BLOOD_GROUPS, message: "Please select a valid blood group" },
};
const photo = {
  originalname: String,
  mimetype: String,
  filename: String,
  size: Number,
};
const define = (name, collection, fields, indexes = []) => {
  const schema = mongoose.Schema(fields, { timestamps: true, collection });
  schema.index({ createdAt: -1 });
  indexes.forEach((index) => schema.index(...index));
  return mongoose.model(name, schema);
};

const Tuitions = define("UniversityTuitions", "universitytuitions", {
  author: student,
  kind: {
    type: String,
    required: true,
    enum: { values: ["tutor", "tutorNeed"], message: "Please select a type" },
  },
  description: text("Description", 500),
  location: text("Location", 120),
});

const BloodRequests = define("UniversityBloodRequests", "universitybloodrequests", {
  author: student,
  bloodGroup,
  bags: {
    type: Number,
    required: [true, "Number of bags is required"],
    min: [1, "Bags must be 1 or more"],
    max: [20, "Bags cannot be more than 20"],
  },
  location: text("Location", 120),
  neededAt: { type: Date, required: [true, "Date and time are required"] },
  note: text("Note", 300, false),
  phone,
  // The student found blood: the request is no longer shown to students.
  isClosed: { type: Boolean, default: false },
  closedAt: Date,
});

const Donors = define("UniversityDonors", "universitydonors", {
  user: { ...student, unique: true },
  bloodGroup,
  phone,
  location: text("Location", 120),
  isAvailable: { type: Boolean, default: true },
});

const AD_CATEGORIES = [
  "Books",
  "Phones",
  "Education",
  "Electiones",
  "Apartment",
  "Others",
];
const Ads = define("UniversityAds", "universityads", {
  author: student,
  title: text("Title", 120),
  category: {
    type: String,
    required: [true, "Please select a category"],
    enum: { values: AD_CATEGORIES, message: "Please select a valid category" },
  },
  department: text("Department", 160),
  // "Sell" has a price. "Donate" and "Exchange" have none.
  option: { type: String, enum: ["Sell", "Donate", "Exchange"], default: "Sell" },
  price: {
    type: Number,
    default: 0,
    min: [0, "Price cannot be negative"],
    max: [10000000, "Price is too high"],
  },
  description: text("Description", 1000),
  photoURL: photo,
});

const GALLERY_CATEGORIES = [
  "Tours",
  "Partys",
  "Contest",
  "BU day",
  "Seminer",
  "Exhibition",
  "Others",
];
const Gallery = define("UniversityGallery", "universitygallery", {
  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  category: {
    type: String,
    default: "Others",
    enum: {
      values: GALLERY_CATEGORIES,
      message: "Please select a valid category",
    },
  },
  description: text("Description", 300),
  photoURL: photo,
});

const Posts = define("UniversityPosts", "universityposts", {
  author: student,
  kind: { type: String, enum: ["post", "poll"], default: "post" },
  text: text("Text", 2000),
  photoURL: photo,
  options: [
    {
      _id: false,
      text: text("Option", 100),
      votes: [{ type: mongoose.Schema.Types.ObjectId }],
    },
  ],
  // Everyone who reacted, whatever the reaction (old app versions count these).
  likes: [{ type: mongoose.Schema.Types.ObjectId }],
  editedAt: Date,
  // The kind of each reaction. A like without an entry here is a "like".
  reactions: [
    {
      _id: false,
      user: { type: mongoose.Schema.Types.ObjectId },
      kind: { type: String, enum: ["like", "love", "care", "angry"] },
    },
  ],
  comments: [
    {
      user: student,
      text: text("Comment", 500),
      createdAt: Date,
      // A reply: the _id of the comment it answers (replies are one level).
      replyTo: { type: mongoose.Schema.Types.ObjectId, default: null },
      editedAt: Date,
      reactions: [
        {
          _id: false,
          user: { type: mongoose.Schema.Types.ObjectId },
          kind: { type: String, enum: ["like", "love", "care", "angry"] },
        },
      ],
    },
  ],
});

const Notices = define("UniversityNotices", "universitynotices", {
  createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
  createdByName: String,
  kind: {
    type: String,
    default: "notice",
    enum: { values: ["notice", "event"], message: "Please select a type" },
  },
  title: text("Title", 150),
  description: text("Description", 3000),
  date: { type: Date, default: null },
  department: { type: String, default: null }, // null = every department
});

const Notifications = define(
  "UniversityNotifications",
  "universitynotifications",
  {
    user: { type: mongoose.Schema.Types.ObjectId, default: null }, // null = many
    department: { type: String, default: null }, // null = every department
    // The student who did it (posted, asked for a tutor): they don't get it.
    from: { type: mongoose.Schema.Types.ObjectId, default: null },
    text: text("Text", 300),
    link: String,
  },
  // Old notifications are removed after 60 days to save space.
  [
    [{ createdAt: 1 }, { expireAfterSeconds: 60 * 24 * 60 * 60 }],
    [{ user: 1, department: 1 }],
  ]
);

// Contact messages, chat reports and feedback, read by the admin.
const FEEDBACK_TOPICS = ["idea", "problem", "praise", "other"];
const Inbox = define("UniversityInbox", "universityinbox", {
  kind: { type: String, enum: ["contact", "report", "feedback"], required: true },
  // Feedback only: 1 to 5 stars and what it is about.
  rating: { type: Number, min: 1, max: 5, default: undefined },
  topic: { type: String, enum: FEEDBACK_TOPICS, default: undefined },
  from: student,
  name: text("Name", 80),
  email: text("Email", 120, false),
  message: text("Message", 2000),
  about: { type: mongoose.Schema.Types.ObjectId, default: null },
  aboutName: String,
  chat: [{ _id: false, name: String, text: String, createdAt: Date }],
  // The dashboard people who opened it; for them it is not new any more.
  seenBy: { type: [mongoose.Schema.Types.ObjectId], default: undefined },
});

module.exports = {
  FEEDBACK_TOPICS,
  Tuitions,
  BloodRequests,
  Donors,
  Ads,
  Gallery,
  Posts,
  Notices,
  Notifications,
  Inbox,
};
