const mongoose = require("mongoose");

// One photo or video of the app: where it is kept, where it is used and its
// tags. A photo kept in our own database stays in universityimages too.
const mediaSchema = mongoose.Schema(
  {
    // The name in /images/<filename>: "m-<id>.jpg" for Cloudinary and ImgBB,
    // the old name for a photo in the database.
    filename: { type: String, default: null },
    kind: { type: String, enum: ["image", "video"], default: "image" },
    provider: {
      type: String,
      enum: ["cloudinary", "imgbb", "mongodb"],
      required: true,
    },
    // A video is "pending" until the browser has sent it to Cloudinary.
    status: { type: String, enum: ["ready", "pending"], default: "ready" },
    url: { type: String, default: null },
    publicId: { type: String, default: null },
    deleteUrl: { type: String, default: null },
    // gallery, posts, ads, teachers, profiles, faculties or library.
    place: { type: String, default: "library" },
    folder: { type: String, default: null },
    tags: { type: [String], default: [] },
    originalname: { type: String, default: "" },
    contentType: { type: String, default: "" },
    size: { type: Number, default: 0 },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    duration: { type: Number, default: null },
    owner: { _id: false, id: String, name: String, role: String },
  },
  { timestamps: true, collection: "universitymedia" }
);

const Media = mongoose.model("UniversityMedia", mediaSchema);
module.exports = { Media };
