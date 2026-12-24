const mongoose = require("mongoose");

// The slides at the top of the app's home page. The dashboard makes them:
// a quote, an ad, an event, an upcoming program or an emergency notice.
const KINDS = ["quote", "ad", "event", "program", "emergency"];

const text = (label, maxlength, required = false) => ({
  type: String,
  trim: true,
  maxlength: [maxlength, `${label} is too long`],
  ...(required && { required: [true, `${label} is required`] }),
});

const slideSchema = mongoose.Schema(
  {
    kind: {
      type: String,
      required: true,
      enum: { values: KINDS, message: "Please select a type" },
    },
    title: text("Title", 120),
    text: text("Text", 400, true),
    author: text("Name", 80), // who said the quote, or who runs the program
    link: text("Link", 300), // a page of the app ("/buI/...") or a website
    date: { type: Date, default: null }, // of the event or the program
    startsAt: { type: Date, default: Date.now }, // shown from
    endsAt: { type: Date, default: null }, // shown until (null: no end)
    department: { type: String, default: null }, // null = every department
    // A picture (uploaded like other photos) or a video from the Media
    // library. A slide has one of them, or neither.
    photoURL: {
      type: {
        _id: false,
        originalname: String,
        mimetype: String,
        filename: String,
        size: Number,
        isLibrary: Boolean, // picked from the Media page: never deleted with the slide
      },
      default: undefined,
    },
    video: {
      type: { _id: false, url: String, thumb: String, filename: String, name: String },
      default: undefined,
    },
    // How the picture or video sits in its box: "fill" (fills it, the edges
    // may be cut) or "fit" (the whole picture shows).
    fit: { type: String, enum: ["fill", "fit"], default: undefined },
    isOn: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, required: true },
    createdByName: String,
  },
  { timestamps: true, collection: "universityhomeslides" }
);

const Slides = mongoose.model("UniversityHomeSlides", slideSchema);
module.exports = { Slides, KINDS };
