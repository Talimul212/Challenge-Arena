const mongoose = require("mongoose");

const coursesSchema = mongoose.Schema(
  {
    courseName: {
      type: String,
      required: [true, " Course Name is required"],
      trim: true,
    },
    teacherName: {
      type: String,
      required: [true, "Teacher Name is required"],
    },
    credits: {
      type: Number,
      required: [true, " Credits is required"],
      min: [0.5, "Credits must be 0.5 or more"],
      max: [20, "Credits cannot be more than 20"],
    },
    hours: {
      type: Number,
      required: [true, "Hours is required"],
      min: [1, "Hours must be 1 or more"],
      max: [500, "Hours cannot be more than 500"],
    },
    courseCode: {
      type: String,
      trim: true,
      required: [true, "Course Code is required"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
    },
    batch: [
      {
        type: String,
        required: [true, "batch  is required"],
      },
    ],
    type: {
      type: String,
      required: [true, "Type is required"],
      enum: { values: ["Theory", "Lab"], message: "Type must be Theory or Lab" },
    },
    relatedBooks: [
      {
        title: {
          type: String,
          required: [false, "title  is optional"],
        },
        author: {
          type: String,
          required: [false],
        },
        imageURL: {
          type: String,
          required: [false],
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Courses = mongoose.model("Courses", coursesSchema);
module.exports = { Courses };
