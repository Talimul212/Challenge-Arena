const { ClassRoutine, DAYS } = require("../Models/classRoutineModel");
const { Courses } = require("../Models/coursesModel");
const { httpError } = require("../middleware/errors");
const { checkId, checkDepartment, sameName } = require("../Utils/validate");
const { readRoutines, ownRoutine, readRows } = require("../Utils/routines");
const { notifyStudents } = require("../Utils/notify");

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

// "13:30" -> "1:30 PM"
const showTime = (time) => {
  const [hour, minute] = time.split(":");
  return `${hour % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
};

const isTime = (time) => typeof time === "string" && TIME.test(time);

const readClass = (row) => {
  const { start, end, courseName, instructor } = row || {};
  if (!isTime(start) || !isTime(end)) {
    throw httpError(400, "Please enter the start and end time of every class");
  }
  const period = `${showTime(start)} - ${showTime(end)}`;
  if (start >= end) {
    throw httpError(400, `The class must end after it starts (${period})`);
  }
  return {
    start,
    end,
    period,
    courseName: String(courseName ?? "").trim(),
    instructor: String(instructor ?? "").trim(),
  };
};

// Reads the form. "old" is the routine that is being edited.
const readRoutine = async (body, user, old) => {
  const department =
    user.role === "admin"
      ? body?.department || old?.department
      : user.department;
  const { day } = body || {};
  if (!body?.batch) throw httpError(400, "Please select a batch");
  const faculty = await checkDepartment(department, [body.batch]);
  const batch = faculty.batchlist.find((name) => sameName(name, body.batch));
  if (!DAYS.includes(day)) throw httpError(400, "Please select a valid day");

  const courses = readRows(body.courses, "Please add a class")
    .map(readClass)
    .sort((a, b) => a.start.localeCompare(b.start));
  courses.forEach((item, i) => {
    if (i && item.start < courses[i - 1].end) {
      throw httpError(
        400,
        `Two classes are at the same time: ${courses[i - 1].period} and ${item.period}`
      );
    }
  });

  // Only courses of the batch. A course that is already there can stay.
  const batchCourses = (
    await Courses.find({ department }).select("courseName batch type").lean()
  ).filter((course) => course.batch?.some((name) => sameName(name, batch)));
  for (const item of courses) {
    const saved = [...batchCourses, ...(old?.courses || [])].find((course) =>
      sameName(course.courseName, item.courseName)
    );
    if (!item.courseName || !saved) {
      throw httpError(
        400,
        `${item.courseName || "Empty course name"} is not a course of ${batch}`
      );
    }
    item.courseName = saved.courseName;
    item.type = saved.type;
  }

  await checkOthers({ department, batch, day, courses }, old?._id);
  return { department, batch, day, courses };
};

const checkOthers = async ({ department, batch, day, courses }, id) => {
  const others = await ClassRoutine.find({
    _id: { $ne: id },
    department,
    day,
  }).lean();
  if (others.some((other) => sameName(other.batch, batch))) {
    throw httpError(
      409,
      `${batch} already has a routine for ${day}. Edit that one.`
    );
  }
  // One teacher can't be in two rooms. Two batches in one class are fine.
  for (const other of others) {
    for (const theirs of other.courses) {
      const clash = courses.find(
        (mine) =>
          theirs.start &&
          mine.start < theirs.end &&
          theirs.start < mine.end &&
          sameName(mine.instructor, theirs.instructor) &&
          !(
            mine.start === theirs.start &&
            sameName(mine.courseName, theirs.courseName)
          )
      );
      if (clash) {
        throw httpError(
          409,
          `${theirs.instructor} already has ${theirs.courseName} with ` +
            `${other.batch} on ${day}, ${theirs.period}`
        );
      }
    }
  }
};

// Tells the students of the routine's batch. Old routines tell nobody.
const tellBatch = ({ department, batch, day }, isNew) =>
  department &&
  notifyStudents(
    { department },
    `${isNew ? "New class routine" : "Class routine changed"} for ${day}`,
    "/buI/classes",
    (student) => sameName(student.batch, batch)
  );

module.exports.addClassRoutine = async (req, res) => {
  const result = await ClassRoutine.create(
    await readRoutine(req.body, req.user)
  );
  await tellBatch(result, true);
  res.status(201).json({
    status: true,
    message: "Class routine added successfully",
    data: result,
  });
};

module.exports.getClassRoutine = async (req, res) => {
  const routines = await readRoutines(ClassRoutine, req.user, ({ batch }) =>
    sameName(batch, req.user.batch)
  );
  routines.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));
  res.status(200).json({ status: true, data: routines });
};

module.exports.updateClassRoutine = async (req, res) => {
  const routine = await ClassRoutine.findOne(
    ownRoutine(checkId(req.params.id), req.user)
  );
  if (!routine) throw httpError(404, "Class routine not found");
  routine.set(await readRoutine(req.body, req.user, routine));
  await routine.save();
  await tellBatch(routine, false);
  res.status(200).json({
    status: true,
    message: "Class routine updated successfully",
    data: routine,
  });
};

module.exports.removeClassRoutine = async (req, res) => {
  const routine = await ClassRoutine.findOneAndDelete(
    ownRoutine(checkId(req.params.id), req.user)
  ).lean();
  if (!routine) throw httpError(404, "Class routine not found");
  res.status(200).json({
    status: true,
    message: "Class routine deleted successfully",
    data: { _id: routine._id },
  });
};
