const mongoose = require("mongoose");

const { EMAIL } = require("../Utils/patterns");

const userSchema = mongoose.Schema(
  {
    batch: {
      type: String,
      required: [true, "Batch  is required"],
    },
    credits: {
      type: Number,
      required: [true, "Credits  is required"],
      min: [0, "Credits cannot be negative"],
      max: [250, "Credits cannot be more than 250"],
    },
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

    // Optional: the dashboard can add a student with only an ID and a
    // password. Filled-in emails must all be different: the database has
    // that rule (see scripts/emailOptional.js).
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [EMAIL, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "password is required"],
      select: false, // never returned unless asked for with .select("+password")
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    studentId: {
      type: Number,
      required: [true, "Student ID is required"],
    },
    department: {
      type: String,
      required: [true, "Departments  is required"],
    },
    cgpa: {
      type: Number,
      required: [true, "CGPA is required"],
      min: [0, "CGPA must be between 0 and 4"],
      max: [4, "CGPA must be between 0 and 4"],
    },
    semseter: {
      type: Number,
      required: [true, "Semseter  is required"],
      min: [1, "Semester must be between 1 and 12"],
      max: [12, "Semester must be between 1 and 12"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        return ret;
      },
    },
  }
);

// Fast login, and no two students with the same ID. The collection is shared
// with another app, whose users have no student ID, so those are left out.
userSchema.index(
  { studentId: 1 },
  { unique: true, partialFilterExpression: { studentId: { $exists: true } } }
);

const Users = mongoose.model("Users", userSchema);
module.exports = { Users };
