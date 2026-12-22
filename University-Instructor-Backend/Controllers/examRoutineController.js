const { ExamRoutine } = require("../Models/examRoutineModel");
const { Courses } = require("../Models/coursesModel");
const { httpError } = require("../middleware/errors");
const { checkId, checkDepartment, sameName } = require("../Utils/validate");
const { readRoutines, ownRoutine, readRows } = require("../Utils/routines");
const { notifyStudents } = require("../Utils/notify");

const SEMESTER = /^\d{1,2}(st|nd|rd|th)( \([a-z ]{1,20}\))?$/i; // "4th (special)"

// "2026-12-20" -> "Sunday". Also finds dates that do not exist.
const readDay = (date) => {
  const time = /^20\d\d-\d\d-\d\d$/.test(date) && new Date(`${date}T00:00:00Z`);
  if (!time || isNaN(time) || time.toISOString().slice(0, 10) !== date) {
    throw httpError(400, "Please select a valid date");
  }
  return time.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
};

const isSameCourse = (a, b) =>
  sameName(a.courseCode, b.courseCode) && sameName(a.courseName, b.courseName);

// Reads the form. "old" is the routine that is being edited.
const readRoutine = async (body, user, old) => {
  const department =
    user.role === "admin"
      ? body?.department || old?.department
      : user.department;
  await checkDepartment(department);
  const date = String(body?.date ?? "");
  const day = readDay(date);
  const rows = readRows(body.courses, "Please add an exam");

  // Only courses of the department. A course that is already there can stay.
  const known = [
    ...(await Courses.find({ department }).select("courseName courseCode").lean()),
    ...(old?.courses || []),
  ];
  const courses = rows.map((row) => {
    const course = known.find((item) => isSameCourse(item, row || {}));
    if (!course) {
      throw httpError(
        400,
        `${row?.courseName || "Empty course name"} is not a course of this department`
      );
    }
    const { courseCode, courseName } = course;
    const semester = [
      ...new Set([].concat(row.semester ?? []).map((name) => String(name).trim())),
    ];
    if (!semester.length || semester.length > 12) {
      throw httpError(400, `Please select the semester of ${courseName}`);
    }
    if (!semester.every((name) => SEMESTER.test(name))) {
      throw httpError(400, `The semester of ${courseName} is not valid`);
    }
    return { courseCode, courseName, semester };
  });
  courses.forEach((course, i) => {
    if (courses.slice(0, i).some((other) => isSameCourse(other, course))) {
      throw httpError(400, `${course.courseName} is there two times`);
    }
  });

  if (await ExamRoutine.exists({ _id: { $ne: old?._id }, department, date })) {
    throw httpError(
      409,
      `There is already an exam routine for ${date}. Edit that one.`
    );
  }
  return { department, date, day, courses };
};

// "2026-12-20" -> "20 Dec"
const shortDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

// Tells each semester of an upcoming exam day about its own courses.
// Old routines that the admin repairs tell nobody.
const tellStudents = async (routine, isNew) => {
  const { department, date, day, courses } = routine;
  if (!department || !(date >= new Date().toISOString().slice(0, 10))) return;
  const semesters = new Set(
    courses.flatMap((course) =>
      course.semester.map((name) => parseInt(name, 10))
    )
  );
  for (const semester of semesters) {
    if (!Number.isInteger(semester)) continue;
    const names = courses
      .filter(isForSemester(semester))
      .map((course) => course.courseName)
      .join(", ");
    await notifyStudents(
      { department, semseter: semester },
      `${isNew ? "New exam" : "Exam changed"} on ${day}, ${shortDate(date)}: ${names}`,
      "/buI/examSchedules"
    );
  }
};

module.exports.addExamRoutine = async (req, res) => {
  const result = await ExamRoutine.create(await readRoutine(req.body, req.user));
  await tellStudents(result, true);
  res.status(201).json({
    status: true,
    message: "Exam routine added successfully",
    data: result,
  });
};

// A batch is in one semester at a time, so a student sees only the exams of
// their own semester. "5th" and "5th (special)" are both semester 5.
const isForSemester = (semester) => (course) =>
  course.semester.some((name) => parseInt(name, 10) === Number(semester));

module.exports.getExamRoutine = async (req, res) => {
  const { user } = req;
  if (user.role !== "student") {
    return res
      .status(200)
      .json({ status: true, data: await readRoutines(ExamRoutine, user) });
  }
  const isMine = isForSemester(user.semseter);
  const routines = await readRoutines(ExamRoutine, user, (routine) =>
    routine.courses.some(isMine)
  );
  const data = routines
    .map((routine) => ({ ...routine, courses: routine.courses.filter(isMine) }))
    .filter((routine) => routine.courses.length);
  res.status(200).json({ status: true, data });
};

module.exports.updateExamRoutine = async (req, res) => {
  const routine = await ExamRoutine.findOne(
    ownRoutine(checkId(req.params.id), req.user)
  );
  if (!routine) throw httpError(404, "Exam routine not found");
  routine.set(await readRoutine(req.body, req.user, routine));
  await routine.save();
  await tellStudents(routine, false);
  res.status(200).json({
    status: true,
    message: "Exam routine updated successfully",
    data: routine,
  });
};

module.exports.removeExamRoutine = async (req, res) => {
  const routine = await ExamRoutine.findOneAndDelete(
    ownRoutine(checkId(req.params.id), req.user)
  ).lean();
  if (!routine) throw httpError(404, "Exam routine not found");
  res.status(200).json({
    status: true,
    message: "Exam routine deleted successfully",
    data: { _id: routine._id },
  });
};
