const mongoose = require("mongoose");

// The highest marks. Together they are 100.
const LIMITS = { midtermMark: 30, finalTermMark: 50, teacherHandMark: 20 };

// From which total mark a grade is given.
const GRADES = [
  { from: 80, cgpa: "A+", cgpaPoint: 4 },
  { from: 75, cgpa: "A", cgpaPoint: 3.75 },
  { from: 70, cgpa: "A-", cgpaPoint: 3.5 },
  { from: 65, cgpa: "B+", cgpaPoint: 3.25 },
  { from: 60, cgpa: "B", cgpaPoint: 3 },
  { from: 55, cgpa: "B-", cgpaPoint: 2.75 },
  { from: 50, cgpa: "C+", cgpaPoint: 2.5 },
  { from: 45, cgpa: "C", cgpaPoint: 2.25 },
  { from: 40, cgpa: "D", cgpaPoint: 2 },
  { from: 0, cgpa: "F", cgpaPoint: 0 },
];

const text = { type: String, required: true };
const number = { type: Number, required: true, min: 0 };

// The result of one student in one course. The names are copied from the
// course, so the result stays when the course is deleted later.
const completeCourseSchema = mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Users",
      required: true,
    },
    course: { type: mongoose.Schema.Types.ObjectId, required: true },
    department: text,
    courseName: text,
    courseCode: text,
    credits: number,
    type: { type: String },
    teacherName: { type: String },
    semesterCompleted: number,
    midtermMark: number,
    finalTermMark: number,
    teacherHandMark: number,
    totalMark: number,
    cgpaPoint: number, // 3.75
    cgpa: text, // "A"
  },
  {
    timestamps: true,
  }
);

// One result for a student in a course. Old rows have no student.
completeCourseSchema.index(
  { student: 1, course: 1 },
  { unique: true, partialFilterExpression: { student: { $exists: true } } }
);
completeCourseSchema.index({ course: 1 });

const CompleteCourse = mongoose.model("CompleteCourse", completeCourseSchema);
module.exports = { CompleteCourse, LIMITS, GRADES };
