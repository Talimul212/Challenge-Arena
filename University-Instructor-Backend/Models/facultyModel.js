const mongoose = require("mongoose");

const facultyListSchema = mongoose.Schema(
  {
    facultyName: {
      type: String,
      required: [true, " Faculty name is required"],
      trim: true,
      minlength: [2, "Faculty name is too short"],
    },
    totalCredits: {
      type: Number,
      required: [true, " Total Credits is required"],
      min: [1, "Total credits must be more than 0"],
      max: [250, "Total credits cannot be more than 250"],
    },
    batchlist: {
      type: [String], // Array of strings to hold batch names
      required: [false, "Batch list is required"],
    },
    photoURL: {
      fieldname: {
        type: String,
        required: [false],
      },
      originalname: {
        type: String,
        required: [false],
      },
      encoding: {
        type: String,
        required: [false],
      },
      mimetype: {
        type: String,
        required: [false],
      },
      destination: {
        type: String,
        required: [false],
      },
      filename: {
        type: String,
        required: [false],
      },
      path: {
        type: String,
        required: [false],
      },
      size: {
        type: Number,
        required: [false],
      },
    },
  },
  {
    timestamps: true,
  }
);

const FacultyList = mongoose.model("FacultyList", facultyListSchema);
module.exports = { FacultyList };
