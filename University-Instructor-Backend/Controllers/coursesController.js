const { Courses } = require("../Models/coursesModel");
const { CompleteCourse } = require("../Models/completeCourseModel");
const { httpError } = require("../middleware/errors");
const {
  pick,
  checkId,
  checkDepartment,
  sameName,
  checkOwnDepartment,
} = require("../Utils/validate");
const {
  updateRoutineCourse,
  checkCourseIsFree,
} = require("../Utils/routines");
const { courseFilter } = require("../Utils/courseFilter");

const FIELDS = [
  "courseName",
  "teacherName",
  "credits",
  "hours",
  "courseCode",
  "department",
  "batch",
  "type",
  "relatedBooks",
];

// Checks the batches and that the course is not already there.
const checkCourse = async (course) => {
  course.batch = course.batch.filter(
    (batch, i, all) => !all.slice(0, i).some((other) => sameName(other, batch))
  );
  if (!course.batch.length) throw httpError(400, "Please select a batch");
  await checkDepartment(course.department, course.batch);

  const others = await Courses.find({
    _id: { $ne: course._id },
    department: course.department,
    type: course.type,
  })
    .select("courseCode batch")
    .lean();
  const isRepeated = others.some(
    (other) =>
      sameName(other.courseCode, course.courseCode) &&
      other.batch.some((a) => course.batch.some((b) => sameName(a, b)))
  );
  if (isRepeated) {
    throw httpError(409, "This course is already added for this batch");
  }
};

const ONLY_HOURS = "Teachers can change only the hours and books of their courses";

module.exports.addCourses = async (req, res) => {
  if (req.user.role === "teacher") throw httpError(403, ONLY_HOURS);
  const course = new Courses(pick(req.body, FIELDS));
  checkOwnDepartment(req.user, course.department);
  await checkCourse(course);
  await course.save();
  res.status(201).json({
    status: true,
    message: "New Course added successfully",
    data: course,
  });
};

module.exports.getCourses = async (req, res) => {
  const courses = await Courses.find(await courseFilter(req.user))
    .select("-__v")
    .lean();
  res.status(200).json({ status: true, data: courses });
};

module.exports.getBatchCourse = async (req, res) => {
  const { department, batch } = req.params;
  const courses = await Courses.find({ department }).select("-__v").lean();
  res.status(200).json({
    status: true,
    data: courses.filter((course) =>
      course.batch?.some((item) => sameName(item, batch))
    ),
  });
};

module.exports.updateCourse = async (req, res) => {
  const course = await Courses.findOne({
    $and: [{ _id: checkId(req.params.id) }, await courseFilter(req.user)],
  });
  if (!course) throw httpError(404, "Course not found");
  const old = course.toObject();
  if (req.user.role === "teacher") {
    // A teacher can change only these two in their own course.
    course.set(pick(req.body, ["hours", "relatedBooks"]));
  } else {
    checkOwnDepartment(req.user, req.body?.department);
    course.set(pick(req.body, FIELDS));
    const keys = ["department", "batch", "courseCode", "type"];
    // Old courses may have an old batch name; check only when it changes.
    if (keys.some((key) => course.isModified(key))) await checkCourse(course);
  }
  const isRenamed = ["courseName", "courseCode", "teacherName", "type"].some(
    (key) => course.isModified(key)
  );
  await course.save();
  if (isRenamed) {
    // Another batch can have the same course as a separate one.
    const { department, courseCode, courseName } = old;
    const isShared = await Courses.exists({ department, courseCode, courseName });
    await updateRoutineCourse(old, course, isShared);
  }
  // The results of the students show the corrected course.
  await CompleteCourse.updateMany(
    { course: course._id },
    { $set: pick(course, ["courseName", "courseCode", "credits", "type"]) }
  );
  res.status(200).json({
    status: true,
    message: "Course updated successfully",
    data: course,
  });
};

module.exports.removeCourse = async (req, res) => {
  if (req.user.role === "teacher") throw httpError(403, ONLY_HOURS);
  const course = await Courses.findOne({
    _id: checkId(req.params.id),
    ...(req.user.role !== "admin" && { department: req.user.department }),
  }).lean();
  if (!course) throw httpError(404, "Course not found");
  await checkCourseIsFree(course);
  await Courses.deleteOne({ _id: course._id });
  res.status(200).json({
    status: true,
    message: "Course deleted successfully",
    data: { _id: course._id },
  });
};
