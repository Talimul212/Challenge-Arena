const mongoose = require("mongoose");

// The week starts on Saturday.
const DAYS = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

const classRoutineSchema = mongoose.Schema(
  {
    // Routines from before the departments have none.
    department: {
      type: String,
    },
    day: {
      type: String,
      required: [true, "Day is required"],
      enum: { values: DAYS, message: "Please select a valid day" },
    },
    batch: {
      type: String,
      required: [true, "Batch is required"],
    },
    courses: [
      {
        // The time as the students read it: "9:00 AM - 10:30 AM"
        period: {
          type: String,
          required: [true, "Course period is required"],
        },
        // The same time as "09:00" and "10:30". Old routines have only period.
        start: String,
        end: String,
        courseName: {
          type: String,
          required: [true, "Course name is required"],
          trim: true,
        },
        instructor: {
          type: String,
          required: [true, "Course teacher is required"],
          trim: true,
          maxlength: [80, "Teacher name is too long"],
        },
        type: {
          type: String,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const ClassRoutine = mongoose.model("ClassRoutine", classRoutineSchema);
module.exports = { ClassRoutine, DAYS };
