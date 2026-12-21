// First-time setup for an empty database: adds sample data and the first admin.
// Usage: node scripts/setup.js
// Sample data is added only to collections that are empty, so it is safe to run again.
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const readline = require("readline");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Users } = require("../Models/userModel");
const { FacultyList } = require("../Models/facultyModel");
const { Teachers } = require("../Models/teacherModel");
const { Courses } = require("../Models/coursesModel");
const { ClassRoutine } = require("../Models/classRoutineModel");
const { ExamRoutine } = require("../Models/examRoutineModel");

const CSE = "B.Sc. in Computer Science & Engineering (CSE)";
const BATCH = "Batch-1 (Spring-2022)";
const BATCHES = [BATCH, "Batch-2 (Autumn-2022)", "Batch-3 (Spring-2023)"];

// Keep the short name in brackets: the student app shows it on the home page.
const faculties = [
  [CSE, "1719156192526-900522072-CSE.png"],
  [
    "Bachelor of Business Administration (BBA)",
    "1719156433469-24202386-BBA.png",
  ],
  ["Bachelor of English (ENG)", "1719156583485-350928012-ENG.png"],
  [
    "Bachelor of Social Science in Governance & Development Studies (GDS)",
    "1719156490924-912108039-GDS.png",
  ],
  [
    "Bachelor of Hospitality & Tourism Management (HTM)",
    "1719157836460-57789348-HTM.png",
  ],
].map(([facultyName, filename]) => ({
  facultyName,
  totalCredits: 160,
  batchlist: BATCHES,
  photoURL: { filename },
}));

const teachers = ["Sample Teacher One", "Sample Teacher Two"].map((name, i) => ({
  name,
  email: `teacher${i + 1}@example.com`,
  position: "Lecturer",
  department: CSE,
}));

const courses = [
  ["Data Structures", "CSE-201", "Theory", 0],
  ["Data Structures Lab", "CSE-202", "Lab", 0],
  ["Database Systems", "CSE-301", "Theory", 1],
].map(([courseName, courseCode, type, teacher]) => ({
  courseName,
  courseCode,
  type,
  teacherName: teachers[teacher].name,
  credits: type === "Lab" ? 1.5 : 3,
  hours: 36,
  department: CSE,
  batch: [BATCH],
  relatedBooks: [],
}));

const classes = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"].map(
  (day, i) => ({
    day,
    department: CSE,
    batch: BATCH,
    courses: [0, 1].map((n) => ({
      period: n === 0 ? "9:00 AM - 10:30 AM" : "11:00 AM - 12:30 PM",
      start: n === 0 ? "09:00" : "11:00",
      end: n === 0 ? "10:30" : "12:30",
      courseName: courses[(i + n) % courses.length].courseName,
      instructor: courses[(i + n) % courses.length].teacherName,
      type: courses[(i + n) % courses.length].type,
    })),
  })
);

const exams = [courses[0], courses[2]].map((course, i) => {
  const date = new Date(Date.now() + (30 + i * 3) * 24 * 60 * 60 * 1000);
  return {
    department: CSE,
    date: date.toISOString().slice(0, 10),
    day: date.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }),
    courses: [
      {
        courseCode: course.courseCode,
        courseName: course.courseName,
        semester: ["5th"],
      },
    ],
  };
});

const addSamples = async (label, Model, rows) => {
  if (await Model.exists({})) {
    console.log(`- ${label}: already has data, skipped`);
    return;
  }
  await Model.insertMany(rows);
  console.log(`- ${label}: added ${rows.length}`);
};

const askAdmin = async () => {
  const rl = readline.createInterface({ input: process.stdin });
  const lines = rl[Symbol.asyncIterator]();
  const ask = async (question, isValid, hint) => {
    for (;;) {
      process.stdout.write(question);
      const { value, done } = await lines.next();
      if (done) throw new Error("Setup was cancelled");
      const answer = value.trim();
      if (isValid(answer)) return answer;
      console.log(hint);
    }
  };
  const admin = {
    name: await ask("Your name: ", (v) => v, "Please type your name"),
    email: await ask(
      "Email: ",
      (v) => /^\S+@\S+\.\S+$/.test(v),
      "Please type a real email address"
    ),
    studentId: Number(
      await ask("Student ID (numbers only): ", (v) => /^[1-9]\d*$/.test(v), "Numbers only")
    ),
    password: await ask(
      "New password for the app (6 or more characters): ",
      (v) => v.length >= 6,
      "It must be 6 or more characters"
    ),
  };
  rl.close();
  return admin;
};

(async () => {
  await mongoose.connect(process.env.MONGO, { serverSelectionTimeoutMS: 15000 });
  console.log(`Connected to database "${mongoose.connection.name}"\n`);

  await addSamples("Faculties", FacultyList, faculties);
  await addSamples("Teachers", Teachers, teachers);
  await addSamples("Courses", Courses, courses);
  await addSamples("Class routine", ClassRoutine, classes);
  await addSamples("Exam routine", ExamRoutine, exams);

  if (await Users.exists({ isAdmin: true })) {
    console.log("\nAn admin already exists. To add another: scripts/makeAdmin.js");
  } else {
    console.log("\nCreate your admin account:");
    const admin = await askAdmin();
    const taken = await Users.exists({
      $or: [{ email: admin.email }, { studentId: admin.studentId }],
    });
    if (taken) {
      throw new Error(
        "That email or student ID is already registered. Use scripts/makeAdmin.js"
      );
    }
    await Users.create({
      ...admin,
      password: await bcrypt.hash(admin.password, 10),
      department: CSE,
      batch: BATCH,
      semseter: 5,
      credits: 0,
      cgpa: 0,
      isAdmin: true,
    });
    console.log(`\nDone. ${admin.name} can log in to the app and the dashboard.`);
  }
  await mongoose.disconnect();
})().catch((error) => {
  console.error(`\nSetup failed: ${error.message}`);
  process.exit(1);
});
