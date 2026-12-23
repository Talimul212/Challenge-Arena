const mongoose = require("mongoose");
const { EMAIL } = require("../Utils/patterns");

const ROLES = ["admin", "staff", "teacher"];

// Dashboard accounts. Students are not here: they use only the mobile app.
const staffSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name is too short"],
      maxlength: [80, "Name is too long"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL, "Please enter a valid email"],
    },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      required: [true, "Please select a role"],
      enum: { values: ROLES, message: "Please select a valid role" },
    },
    // Staff and teachers work in one department. Admins have none.
    department: { type: String, default: null },
    // The teacher record that belongs to a teacher account.
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teachers",
      default: null,
    },
    isActive: { type: Boolean, default: true },
    // Functions that differ from the role (see Utils/permissions.js).
    permissions: { type: Map, of: String },
    // Set by an admin: a new password is needed after the next login.
    mustChangePassword: { type: Boolean, default: false },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "universitystaffs" }
);

const Staffs = mongoose.model("UniversityStaffs", staffSchema);
module.exports = { Staffs, ROLES };
