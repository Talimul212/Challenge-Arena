const { FacultyList } = require("../Models/facultyModel");
const { Users } = require("../Models/userModel");
const { Teachers } = require("../Models/teacherModel");
const { Courses } = require("../Models/coursesModel");
const { Staffs } = require("../Models/staffModel");
const { ClassRoutine } = require("../Models/classRoutineModel");
const { ExamRoutine } = require("../Models/examRoutineModel");
const { httpError } = require("../middleware/errors");
const { pick, checkId, sameName } = require("../Utils/validate");
const { usePhoto, removePhoto } = require("../Utils/photos");
const { renameDepartment, renameBatch } = require("../Utils/renames");

const FIELDS = ["facultyName", "totalCredits"];

const checkName = async (facultyName, id) => {
  const others = await FacultyList.find({ _id: { $ne: id } })
    .select("facultyName")
    .lean();
  if (others.some((item) => sameName(item.facultyName, facultyName))) {
    throw httpError(409, "This faculty is already added");
  }
};

// Staff can change only the batches of their own faculty.
const findFaculty = async (req) => {
  const faculty = await FacultyList.findById(checkId(req.params.id));
  const { role, department } = req.user;
  if (!faculty || (role !== "admin" && faculty.facultyName !== department)) {
    throw httpError(404, "Faculty not found");
  }
  return faculty;
};

const reply = (res, message, data, status = 200) =>
  res.status(status).json({ status: true, message, data });

module.exports.addFaculty = async (req, res) => {
  const faculty = new FacultyList(pick(req.body, FIELDS));
  await faculty.validate();
  await checkName(faculty.facultyName, null);
  faculty.photoURL = await usePhoto(req.body.photoURL, req.user, null, "faculties");
  await faculty.save();
  reply(res, "New Faculty added successfully", faculty, 201);
};

module.exports.getFaculty = async (req, res) => {
  res.status(200).json({ status: true, data: await FacultyList.find().lean() });
};

module.exports.updateFaculty = async (req, res) => {
  const faculty = await findFaculty(req);
  const { facultyName: oldName, photoURL } = faculty.toObject();
  faculty.set(pick(req.body, FIELDS));
  await faculty.validate();
  const isRenamed = faculty.facultyName !== oldName;
  if (isRenamed) await checkName(faculty.facultyName, faculty._id);

  const photo = await usePhoto(req.body.photoURL, req.user, photoURL, "faculties");
  if (photo) faculty.photoURL = photo;
  await faculty.save();
  if (photo) await removePhoto(photoURL);
  if (isRenamed) await renameDepartment(oldName, faculty.facultyName);
  reply(res, "Faculty updated successfully", faculty);
};

module.exports.removeFaculty = async (req, res) => {
  const faculty = await findFaculty(req);
  const filter = { department: faculty.facultyName };
  const [students, teachers, courses, accounts] = await Promise.all([
    Users.countDocuments({ ...filter, studentId: { $exists: true } }),
    Teachers.countDocuments(filter),
    Courses.countDocuments(filter),
    Staffs.countDocuments(filter),
  ]);
  if (students || teachers || courses || accounts) {
    throw httpError(
      409,
      `This faculty still has ${students} student(s), ${teachers} teacher(s), ` +
        `${courses} course(s) and ${accounts} account(s). Move or delete them first.`
    );
  }
  await faculty.deleteOne();
  await Promise.all([
    ClassRoutine.deleteMany(filter), // nobody is left to read them
    ExamRoutine.deleteMany(filter),
    removePhoto(faculty.photoURL),
  ]);
  reply(res, "Faculty deleted successfully", { _id: faculty._id });
};

// ---- Batches
const readBatch = (faculty, name, current) => {
  const batch = String(name ?? "").trim();
  if (batch.length < 2) throw httpError(400, "Please enter the batch name");
  if (batch.length > 60) throw httpError(400, "Batch name is too long");
  const isUsed = faculty.batchlist.some(
    (item) => item !== current && sameName(item, batch)
  );
  if (isUsed) throw httpError(409, `${batch} is already added`);
  return batch;
};

const findBatch = (faculty, name) => {
  const index = faculty.batchlist.findIndex((item) => item === name);
  if (index < 0) throw httpError(404, "Batch not found");
  return index;
};

module.exports.addBatch = async (req, res) => {
  const faculty = await findFaculty(req);
  faculty.batchlist.push(readBatch(faculty, req.body?.name));
  await faculty.save();
  reply(res, "Batch added successfully", faculty, 201);
};

module.exports.updateBatch = async (req, res) => {
  const faculty = await findFaculty(req);
  const from = String(req.body?.from ?? "");
  const index = findBatch(faculty, from);
  const to = readBatch(faculty, req.body?.to, from);
  faculty.batchlist.set(index, to);
  await faculty.save();
  await renameBatch(faculty.facultyName, from, to);
  reply(res, "Batch updated successfully", faculty);
};

module.exports.removeBatch = async (req, res) => {
  const faculty = await findFaculty(req);
  const { name } = req.params;
  const index = findBatch(faculty, name);
  const department = faculty.facultyName;
  const [students, courses] = await Promise.all([
    Users.distinct("batch", { department, studentId: { $exists: true } }),
    Courses.distinct("batch", { department }),
  ]);
  if ([...students, ...courses].some((item) => sameName(item, name))) {
    throw httpError(
      409,
      "This batch still has students or courses. Move or delete them first."
    );
  }
  faculty.batchlist.splice(index, 1);
  await faculty.save();
  const routines = await ClassRoutine.distinct("batch", { department });
  await ClassRoutine.deleteMany({
    department,
    batch: { $in: routines.filter((item) => sameName(item, name)) },
  });
  reply(res, "Batch deleted successfully", faculty);
};
