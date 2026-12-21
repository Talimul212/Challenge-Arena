const { Teachers } = require("../Models/teacherModel");
const { Courses } = require("../Models/coursesModel");
const { Staffs } = require("../Models/staffModel");
const { ClassRoutine } = require("../Models/classRoutineModel");
const { CompleteCourse } = require("../Models/completeCourseModel");
const { httpError } = require("../middleware/errors");
const { forgetAccount } = require("../middleware/auth");
const { pick, checkId, checkDepartment } = require("../Utils/validate");
const { usePhoto, removePhoto } = require("../Utils/photos");
const { updateRoutineTeacher } = require("../Utils/routines");

const FIELDS = [
  "name",
  "gender",
  "email",
  "position",
  "department",
  "courseList",
  "whatsappNumber",
];

const readTeacher = async (body, id) => {
  const data = pick(body, FIELDS);
  if (data.department !== undefined || !id) {
    await checkDepartment(data.department);
  }
  if (data.email !== undefined) {
    data.email = String(data.email).trim().toLowerCase();
    if (await Teachers.exists({ email: data.email, _id: { $ne: id } })) {
      throw httpError(409, "A teacher with this email is already added");
    }
  }
  return data;
};

module.exports.addTeacher = async (req, res) => {
  const teacher = new Teachers(await readTeacher(req.body, null));
  await teacher.validate();
  teacher.photoURL = await usePhoto(req.body.photoURL, req.user.id);
  await teacher.save();
  res.status(201).json({
    status: true,
    message: "New Teacher added successfully",
    data: teacher,
  });
};

// Students see all teachers. Staff and teachers see their own department.
module.exports.getTeachers = async (req, res) => {
  const { role, department } = req.user;
  const filter = ["staff", "teacher"].includes(role) ? { department } : {};
  res
    .status(200)
    .json({ status: true, data: await Teachers.find(filter).lean() });
};

module.exports.updateTeacher = async (req, res) => {
  const teacher = await Teachers.findById(checkId(req.params.id));
  if (!teacher) throw httpError(404, "Teacher not found");
  const { name, department, photoURL } = teacher.toObject();

  teacher.set(await readTeacher(req.body, teacher._id));
  await teacher.validate();
  const photo = await usePhoto(req.body.photoURL, req.user.id, photoURL);
  if (photo) teacher.photoURL = photo;
  await teacher.save();
  if (photo) await removePhoto(photoURL);

  // Courses, routines, results and the account hold the teacher's name.
  if (teacher.name !== name) {
    await Courses.updateMany(
      { teacherName: name, department },
      { $set: { teacherName: teacher.name } }
    );
    await updateRoutineTeacher(department, name, teacher.name);
    await CompleteCourse.updateMany(
      { teacherName: name, department },
      { $set: { teacherName: teacher.name } }
    );
  }
  const account = await Staffs.findOneAndUpdate(
    { teacher: teacher._id },
    { $set: { name: teacher.name, department: teacher.department } }
  );
  if (account) forgetAccount(account._id);

  res.status(200).json({
    status: true,
    message: "Teacher updated successfully",
    data: teacher,
  });
};

module.exports.removeTeacher = async (req, res) => {
  const teacher = await Teachers.findById(checkId(req.params.id)).lean();
  if (!teacher) throw httpError(404, "Teacher not found");
  const { name: teacherName, department } = teacher;
  const courses = await Courses.countDocuments({ teacherName, department });
  if (courses) {
    throw httpError(
      409,
      `${teacherName} has ${courses} course(s). Give them to another teacher first.`
    );
  }
  const routine = await ClassRoutine.findOne({
    department,
    "courses.instructor": teacherName,
  }).lean();
  if (routine) {
    throw httpError(
      409,
      `${teacherName} is in the class routine of ${routine.batch} (${routine.day}). Change it there first.`
    );
  }
  await Teachers.deleteOne({ _id: teacher._id });
  const account = await Staffs.findOneAndDelete({ teacher: teacher._id });
  if (account) forgetAccount(account._id);
  await removePhoto(teacher.photoURL);
  res.status(200).json({
    status: true,
    message: "Teacher deleted successfully",
    data: { _id: teacher._id },
  });
};
