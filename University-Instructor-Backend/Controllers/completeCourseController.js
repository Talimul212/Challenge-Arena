const {
  CompleteCourse,
  LIMITS,
  GRADES,
} = require("../Models/completeCourseModel");
const { Courses } = require("../Models/coursesModel");
const { Users } = require("../Models/userModel");
const { httpError } = require("../middleware/errors");
const { checkId, clean, pick, sameName } = require("../Utils/validate");
const { courseFilter } = require("../Utils/courseFilter");
const { notifyUsers } = require("../Utils/notify");

const MARKS = Object.keys(LIMITS);
const NAMES = {
  midtermMark: "midterm mark",
  finalTermMark: "final exam mark",
  teacherHandMark: "class mark",
};
const isStudent = { studentId: { $exists: true } };

const resultsOf = (student) =>
  CompleteCourse.find({ student })
    .sort({ semesterCompleted: 1, courseCode: 1 })
    .select("-__v")
    .lean();

// ---- A student reads the own results
module.exports.getCompleteCourse = async (req, res) => {
  res.status(200).json({ status: true, data: await resultsOf(req.user.id) });
};

// ---- Admin and staff read the results of one student
module.exports.getStudentResults = async (req, res) => {
  const { role, department } = req.user;
  const student = await Users.exists({
    ...isStudent,
    ...(role !== "admin" && { department }),
    _id: checkId(req.params.id),
  });
  if (!student) throw httpError(404, "Student not found");
  res.status(200).json({ status: true, data: await resultsOf(student._id) });
};

// ---- The mark sheet of a course: admin, staff, and the teacher of the course
const findCourse = async (req) => {
  const course = await Courses.findOne({
    $and: [{ _id: checkId(req.params.id) }, await courseFilter(req.user)],
  }).lean();
  if (!course) throw httpError(404, "Course not found");
  return course;
};

// The students of the batches, and everybody who already has marks.
const readSheet = async ({ _id, department, batch }) => {
  const fields = "name studentId batch semseter";
  const [all, results] = await Promise.all([
    Users.find({ ...isStudent, department }).select(fields).lean(),
    CompleteCourse.find({ course: _id }).lean(),
  ]);
  const students = all.filter((student) =>
    batch?.some((name) => sameName(name, student.batch))
  );
  const known = new Set(students.map((student) => String(student._id)));
  const missing = results
    .map((result) => result.student)
    .filter((id) => !known.has(String(id)));
  if (missing.length) {
    students.push(
      ...(await Users.find({ _id: { $in: missing } }).select(fields).lean())
    );
  }
  const resultOf = new Map(results.map((item) => [String(item.student), item]));
  return students
    .map((student) => {
      const result = resultOf.get(String(student._id));
      return {
        student: String(student._id),
        name: student.name,
        studentId: student.studentId,
        batch: student.batch,
        semester: result?.semesterCompleted ?? student.semseter,
        ...pick(result, MARKS),
        hasMarks: !!result,
      };
    })
    .sort(
      (a, b) =>
        clean(a.batch).localeCompare(clean(b.batch)) || a.studentId - b.studentId
    );
};

const sendSheet = async (res, course, message) =>
  res.status(200).json({
    status: true,
    message,
    data: { limits: LIMITS, grades: GRADES, students: await readSheet(course) },
  });

module.exports.getMarks = async (req, res) =>
  sendSheet(res, await findCourse(req));

const isEmpty = (value) =>
  value === undefined || value === null || value === "";

const readNumber = (value) => {
  if (typeof value === "string" && value.trim()) return Number(value);
  return typeof value === "number" ? value : NaN;
};

// Reads one row of the sheet. Gives null when all marks are empty.
const readRow = (row, name) => {
  if (MARKS.every((key) => isEmpty(row[key]))) return null;
  const marks = {};
  let total = 0;
  for (const key of MARKS) {
    const mark = readNumber(row[key]);
    if (!(mark >= 0 && mark <= LIMITS[key])) {
      throw httpError(
        400,
        `The ${NAMES[key]} of ${name} must be between 0 and ${LIMITS[key]}`
      );
    }
    marks[key] = Math.round(mark * 100) / 100;
    total += marks[key];
  }
  const semesterCompleted = readNumber(row.semester);
  if (
    !Number.isInteger(semesterCompleted) ||
    semesterCompleted < 1 ||
    semesterCompleted > 12
  ) {
    throw httpError(400, `The semester of ${name} must be between 1 and 12`);
  }
  const totalMark = Math.round(total * 100) / 100;
  const { cgpa, cgpaPoint } = GRADES.find((grade) => totalMark >= grade.from);
  return { ...marks, semesterCompleted, totalMark, cgpa, cgpaPoint };
};

module.exports.saveMarks = async (req, res) => {
  const course = await findCourse(req);
  const rows = req.body?.marks;
  if (!Array.isArray(rows)) throw httpError(400, "marks must be a list");
  const sheet = await readSheet(course);

  const saved = [];
  const removed = [];
  for (const row of rows) {
    const old = sheet.find((item) => item.student === row?.student);
    if (!old) throw httpError(400, "This student is not in this course");
    const marks = readRow(row, old.name);
    if (marks) {
      const isSame =
        old.hasMarks &&
        old.semester === marks.semesterCompleted &&
        MARKS.every((key) => old[key] === marks[key]);
      if (!isSame) saved.push({ student: old.student, marks });
    } else if (old.hasMarks) removed.push(old.student);
  }

  const info = {
    ...pick(course, ["department", "courseName", "courseCode", "credits"]),
    ...pick(course, ["type", "teacherName"]),
  };
  if (saved.length || removed.length) {
    await CompleteCourse.bulkWrite([
      ...saved.map(({ student, marks }) => ({
        updateOne: {
          filter: { student, course: course._id },
          update: { $set: { ...info, ...marks } },
          upsert: true,
        },
      })),
      ...removed.map((student) => ({
        deleteOne: { filter: { student, course: course._id } },
      })),
    ]);
    await notifyUsers(
      saved.map(({ student }) => student),
      `Your result for ${course.courseName} is ready`,
      "/buI/completeCourse"
    );
  }

  const message = [
    saved.length && `Marks saved for ${saved.length} student(s)`,
    removed.length && `Marks removed for ${removed.length} student(s)`,
  ]
    .filter(Boolean)
    .join(". ");
  await sendSheet(res, course, message || "There was nothing to change");
};
