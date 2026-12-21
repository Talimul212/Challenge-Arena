const { ClassRoutine } = require("../Models/classRoutineModel");
const { ExamRoutine } = require("../Models/examRoutineModel");
const { httpError } = require("../middleware/errors");
const { sameName } = require("./validate");

// Exam dates are saved as "2026-12-20", so they can be compared as text.
const today = () => new Date().toISOString().slice(0, 10);

// The admin sees every routine, everybody else those of their department.
// Routines from before the departments are shown to a student only as long as
// there is nothing for the student.
const readRoutines = async (Model, user, isMine = () => true) => {
  if (user.role === "admin") return Model.find().lean();
  const own = await Model.find({ department: user.department }).lean();
  if (user.role !== "student") return own;
  const mine = own.filter(isMine);
  return mine.length ? mine : Model.find({ department: null }).lean();
};

// Staff can change only the routines of their own department.
const ownRoutine = (id, user) => ({
  _id: id,
  ...(user.role !== "admin" && { department: user.department }),
});

const readRows = (rows, message) => {
  if (!Array.isArray(rows) || !rows.length) throw httpError(400, message);
  if (rows.length > 20) throw httpError(400, "Up to 20 courses for one day");
  return rows;
};

// ---- Keeps the routines right when a course or a teacher changes
const classesOf = async ({ department, batch, courseName }) => {
  const routines = await ClassRoutine.find({
    department,
    "courses.courseName": courseName,
  });
  return routines.filter((item) =>
    batch.some((name) => sameName(name, item.batch))
  );
};
const examsOf = ({ department, courseCode, courseName }, more) =>
  ExamRoutine.find({
    department,
    courses: { $elemMatch: { courseCode, courseName } },
    ...more,
  });

const updateRoutineCourse = async (old, course, isExamShared) => {
  const [classes, exams] = await Promise.all([
    classesOf(old),
    isExamShared ? [] : examsOf(old),
  ]);
  for (const routine of classes) {
    for (const item of routine.courses) {
      if (item.courseName !== old.courseName) continue;
      if (item.instructor === old.teacherName) {
        item.instructor = course.teacherName;
      }
      item.courseName = course.courseName;
      item.type = course.type;
    }
  }
  for (const routine of exams) {
    for (const item of routine.courses) {
      if (item.courseCode !== old.courseCode) continue;
      if (item.courseName !== old.courseName) continue;
      item.courseCode = course.courseCode;
      item.courseName = course.courseName;
    }
  }
  await Promise.all([...classes, ...exams].map((routine) => routine.save()));
};

const updateRoutineTeacher = (department, from, to) =>
  ClassRoutine.updateMany(
    { department, "courses.instructor": from },
    { $set: { "courses.$[item].instructor": to } },
    { arrayFilters: [{ "item.instructor": from }] }
  );

// A course can't be deleted while students still see it in a routine.
const checkCourseIsFree = async (course) => {
  const [classes, exams] = await Promise.all([
    classesOf(course),
    examsOf(course, { date: { $gte: today() } }),
  ]);
  const place = classes[0]
    ? `the class routine of ${classes[0].batch} (${classes[0].day})`
    : exams[0] && `the exam routine (${exams[0].date})`;
  if (place) {
    throw httpError(409, `This course is in ${place}. Remove it there first.`);
  }
};

module.exports = {
  readRoutines,
  ownRoutine,
  readRows,
  updateRoutineCourse,
  updateRoutineTeacher,
  checkCourseIsFree,
};
