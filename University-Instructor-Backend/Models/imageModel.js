const mongoose = require("mongoose");

// Photos live in the database, because Vercel does not keep uploaded files.
const imageSchema = mongoose.Schema(
  {
    filename: { type: String, required: true, unique: true },
    contentType: { type: String, required: true },
    data: { type: Buffer, required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    // false until the photo is saved in a profile, post, ad and so on.
    inUse: { type: Boolean, default: false },
  },
  {
    timestamps: true,
    collection: "universityimages",
  }
);

const Images = mongoose.model("UniversityImages", imageSchema);
module.exports = { Images };
