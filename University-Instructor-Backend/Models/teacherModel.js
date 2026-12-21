const mongoose = require("mongoose");

const { EMAIL } = require("../Utils/patterns");

const teachersSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, " full Name is required"],
      trim: true,
      minlength: [2, "Name is too short"],
      maxlength: [80, "Name is too long"],
    },
    gender: {
      type: String,
      required: [false],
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
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [EMAIL, "Please enter a valid email"],
    },
    position: {
      type: String,
      required: [true, "Designation is required"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
    },
    courseList: [
      {
        courseName: {
          type: String,
          required: [false, "Course Name  is required"],
        },
        courseCode: {
          type: String,
          required: [false],
        },
      },
    ],
    whatsappNumber: {
      type: Number,
      required: [false],
    },
  },
  {
    timestamps: true,
  }
);

const Teachers = mongoose.model("Teachers", teachersSchema);
module.exports = { Teachers };
