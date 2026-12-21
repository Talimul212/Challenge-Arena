// Repairs old names in the database: batches that are written in a wrong way
// and course types in small letters. Everything it can't know is only listed.
// Usage: node scripts/cleanData.js          shows what it would change
//        node scripts/cleanData.js --save   changes it
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const { Users } = require("../Models/userModel");
const { FacultyList } = require("../Models/facultyModel");
const { Teachers } = require("../Models/teacherModel");
const { Courses } = require("../Models/coursesModel");
const { ClassRoutine } = require("../Models/classRoutineModel");
const { ExamRoutine } = require("../Models/examRoutineModel");
const { clean, sameName } = require("../Utils/validate");

const isSaving = process.argv.includes("--save");

// "Batchg-1 (spring-2022)" -> { number: "1", season: "(spring-2022)" }
const readBatch = (name) => {
  const [, number, season] = clean(name).match(/^batch\w*-(\d+)(\(.*\))?$/) || [];
  return { number, season };
};

// The batch of the faculty that is meant. Nothing when it is not certain.
const findBatch = (batchlist, name) => {
  const same = batchlist.find((item) => sameName(item, name));
  if (same) return same;
  const { number, season } = readBatch(name);
  const found = batchlist.filter((item) => {
    const batch = readBatch(item);
    return number && batch.number === number && (!season || batch.season === season);
  });
  return found.length === 1 ? found[0] : undefined;
};

const changes = [];
const problems = [];
const change = (label, from, to, save) => {
  if (String(from) === String(to)) return;
  changes.push({ text: `${label}: "${from}" -> "${to}"`, save });
};

const checkFaculties = async () => {
  const faculties = await FacultyList.find().lean();
  for (const faculty of faculties) {
    faculty.batchlist = (faculty.batchlist || []).map((name) => {
      const fixed = name.replace(/^batch[a-z]+-/i, "Batch-"); // "Batchg-1"
      const isFree = !faculty.batchlist.some(
        (other) => other !== name && sameName(other, fixed)
      );
      if (!isFree) return name;
      change(`Batch of ${faculty.facultyName}`, name, fixed, () =>
        FacultyList.updateOne(
          { _id: faculty._id, batchlist: name },
          { $set: { "batchlist.$": fixed } }
        )
      );
      return fixed;
    });
  }
  return faculties;
};

const checkCourses = async (faculties) => {
  const teachers = await Teachers.find().select("name department").lean();
  for (const course of await Courses.find().lean()) {
    const { _id, courseName, courseCode, department, type } = course;
    const label = `Course ${courseCode} ${courseName}`;
    const save = ($set) => () => Courses.updateOne({ _id }, { $set });
    const faculty = faculties.find((item) => item.facultyName === department);
    if (!faculty) problems.push(`${label}: the department does not exist`);

    const batches = (course.batch || []).map((name) => {
      const batch = faculty && findBatch(faculty.batchlist, name);
      if (faculty && !batch) problems.push(`${label}: unknown batch "${name}"`);
      return batch || name;
    });
    const batch = [...new Set(batches)];
    change(`${label}, batch`, course.batch, batch, save({ batch }));

    const rightType = ["Theory", "Lab"].find((name) => sameName(name, type));
    if (rightType) change(`${label}, type`, type, rightType, save({ type: rightType }));
    else problems.push(`${label}: unknown type "${type}"`);

    if (!course.teacherName) problems.push(`${label}: has no teacher`);
    else if (
      !teachers.some(
        (item) => item.name === course.teacherName && item.department === department
      )
    ) {
      problems.push(`${label}: ${course.teacherName} is not a teacher of this department`);
    }
    if (!(course.credits >= 0.5 && course.credits <= 20)) {
      problems.push(`${label}: ${course.credits} credits can't be right`);
    }
    if (!(course.hours >= 1 && course.hours <= 500)) {
      problems.push(`${label}: ${course.hours} hours can't be right`);
    }
  }
};

const checkStudents = async (faculties) => {
  const students = await Users.find({ studentId: { $exists: true } })
    .select("+password")
    .lean();
  for (const student of students) {
    const { _id, studentId, department, batch, cgpa, password } = student;
    const label = `Student ${studentId}`;
    const faculty = faculties.find((item) => item.facultyName === department);
    if (!faculty) problems.push(`${label}: the department does not exist`);
    else {
      const right = findBatch(faculty.batchlist, batch);
      if (!right) problems.push(`${label}: unknown batch "${batch}"`);
      else {
        change(`${label}, batch`, batch, right, () =>
          Users.updateOne({ _id }, { $set: { batch: right } })
        );
      }
    }
    if (!(cgpa >= 0 && cgpa <= 4)) {
      problems.push(`${label}: CGPA ${cgpa} can't be right (0 to 4)`);
    }
    if (!/^\$2[aby]\$/.test(password || "")) {
      problems.push(`${label}: password is not protected, run hashPasswords.js`);
    }
  }
};

const checkRoutines = async () => {
  const filter = { department: null };
  const [classes, exams] = await Promise.all([
    ClassRoutine.find(filter).lean(),
    ExamRoutine.find(filter).lean(),
  ]);
  classes.forEach(({ day, batch }) =>
    problems.push(`Class routine ${day} (${batch}): has no department`)
  );
  exams.forEach(({ date }) =>
    problems.push(`Exam routine ${date}: has no department`)
  );
};

(async () => {
  // Only reads, and makes no new collections or indexes.
  mongoose.set("autoIndex", false);
  mongoose.set("autoCreate", false);
  await mongoose.connect(process.env.MONGO, { serverSelectionTimeoutMS: 15000 });
  const faculties = await checkFaculties();
  await checkCourses(faculties);
  await checkStudents(faculties);
  await checkRoutines();

  console.log(`${isSaving ? "Changing" : "Would change"} ${changes.length}:`);
  for (const { text, save } of changes) {
    if (isSaving) await save();
    console.log(`- ${text}`);
  }
  console.log(`\nPlease check these ${problems.length} in the dashboard:`);
  problems.forEach((text) => console.log(`- ${text}`));
  if (!isSaving && changes.length) {
    console.log("\nNothing is changed yet. Run it again with --save to change it.");
  }
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
