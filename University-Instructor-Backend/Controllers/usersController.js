const bcrypt = require("bcryptjs");
const { Users } = require("../Models/userModel");
const { Images } = require("../Models/imageModel");
const { CompleteCourse } = require("../Models/completeCourseModel");
const {
  Tuitions,
  BloodRequests,
  Donors,
  Ads,
  Posts,
  Notifications,
} = require("../Models/campusModel");
const { signToken, forgetAccount } = require("../middleware/auth");
const { httpError } = require("../middleware/errors");
const {
  pick,
  checkDepartment,
  checkId,
  checkPassword,
  sameName,
} = require("../Utils/validate");
const { usePhoto, removePhoto } = require("../Utils/photos");
const { removeFilesOf } = require("../Utils/storage");
const { reconnect } = require("../config/realtime");

const PROFILE_FIELDS = [
  "name",
  "gender",
  "department",
  "batch",
  "credits",
  "cgpa",
  "semseter",
];

// The frontend sends the user as a JSON string in `userData`.
const readUserData = (body) => {
  let data = body?.userData;
  if (typeof data === "string") {
    try {
      data = JSON.parse(data);
    } catch (error) {
      data = null;
    }
  }
  if (!data || typeof data !== "object") {
    throw httpError(400, "userData is required");
  }
  return data;
};

const studentFilter = (user) => ({
  studentId: { $exists: true },
  ...(user.role !== "admin" && { department: user.department }),
});

// The photo is added after this: uploading needs an account.
module.exports.addUser = async (req, res) => {
  const data = readUserData(req.body);
  const email = String(data.email || "").trim().toLowerCase();
  const studentId = Number(data.studentId);

  if (!Number.isSafeInteger(studentId) || studentId < 1) {
    throw httpError(400, "A valid student ID is required");
  }
  checkPassword(data.password);
  // The email is optional; an empty one is not saved at all.
  const [emailUsed, idUsed] = await Promise.all([
    email ? Users.exists({ email }) : null,
    Users.exists({ studentId }),
    checkDepartment(data.department, [data.batch ?? ""]),
  ]);
  if (emailUsed) throw httpError(409, "Email is already in use");
  if (idUsed) throw httpError(409, "Student ID is already registered");

  const user = await new Users({
    ...pick(data, PROFILE_FIELDS),
    ...(email && { email }),
    studentId,
    password: await bcrypt.hash(data.password, 10),
  }).save();

  res.status(201).json({
    success: true,
    status: true,
    message: "user added successfully",
    data: { ...user.toJSON(), accessToken: signToken(user) },
  });
};

module.exports.getUser = async (req, res) => {
  // The database is shared with another app whose users have no student ID.
  // Staff see only the students of their own department.
  const students = await Users.find(studentFilter(req.user)).lean();
  res.status(200).json({ status: true, data: students });
};

// Classmates come from the caller's saved profile, not from the URL, so a
// student cannot list other batches. Only non-private fields are returned.
module.exports.GetClassMate = async (req, res) => {
  const me = await Users.findById(req.params.id).lean();
  if (!me) throw httpError(404, "User not found");

  const users = await Users.find({
    _id: { $ne: me._id },
    department: me.department,
    semseter: me.semseter,
  })
    .select("name studentId photoURL batch")
    .lean();
  res.status(200).json({
    status: true,
    data: users.filter((user) => sameName(user.batch, me.batch)),
  });
};

// Saves the changed fields of a student after checking them.
const saveStudent = async (current, changes) => {
  const department = changes.department ?? current.department;
  const batch = changes.batch ?? current.batch;
  const isMoved =
    department !== current.department || !sameName(batch, current.batch);
  // Old profiles may have an old batch name; check only when it changes.
  if (isMoved) await checkDepartment(department, [batch]);

  const updated = await Users.findByIdAndUpdate(
    current._id,
    { $set: changes },
    { new: true, runValidators: true }
  );
  if (!updated) throw httpError(404, "Student not found");
  forgetAccount(current._id);
  if (isMoved) reconnect(String(current._id)); // joins the new class chat
  return updated;
};

module.exports.updateUser = async (req, res) => {
  const data = readUserData(req.body);
  const current = await Users.findById(req.params.id).lean();
  if (!current) throw httpError(404, "Student not found");

  const changes = pick(data, PROFILE_FIELDS);
  const photo = await usePhoto(data.photoURL, req.user, current.photoURL, "profiles");
  if (photo) changes.photoURL = photo;
  const updated = await saveStudent(current, changes);
  // Remove the replaced photo, so old photos do not fill the database.
  if (photo) await removePhoto(current.photoURL);

  res.status(200).json({
    status: true,
    message: "User updated successfully",
    data: updated,
  });
};

// ---- Dashboard: admin, and staff for their own department
const findStudent = async (req) => {
  const student = await Users.findOne({
    ...studentFilter(req.user),
    _id: checkId(req.params.id),
  }).lean();
  if (!student) throw httpError(404, "Student not found");
  return student;
};

module.exports.editStudent = async (req, res) => {
  const current = await findStudent(req);
  const changes = pick(req.body, PROFILE_FIELDS);
  const { department = current.department } = changes;
  if (req.user.role !== "admin" && department !== current.department) {
    throw httpError(403, "Only an admin can change the department");
  }
  if (req.body?.password) {
    // The admin account of this person must not be taken over by staff.
    if (current.isAdmin && req.user.role !== "admin") {
      throw httpError(403, "Only an admin can change this password");
    }
    changes.password = await bcrypt.hash(checkPassword(req.body.password), 10);
  }
  const updated = await saveStudent(current, changes);
  res.status(200).json({
    status: true,
    message: "Student updated successfully",
    data: updated,
  });
};

// Removes the student and everything they posted. Chat messages stay, because
// they also belong to the other student.
module.exports.removeStudent = async (req, res) => {
  const student = await findStudent(req);
  const { _id } = student;
  if (student.isAdmin) {
    throw httpError(400, "This student is an admin and can't be deleted here");
  }
  await Users.deleteOne({ _id });
  forgetAccount(_id);
  reconnect(String(_id));
  await Promise.all([
    ...[Tuitions, BloodRequests, Ads, Posts].map((Model) =>
      Model.deleteMany({ author: _id })
    ),
    Donors.deleteMany({ user: _id }),
    CompleteCourse.deleteMany({ student: _id }),
    Notifications.deleteMany({ user: _id }),
    Images.deleteMany({ owner: _id }),
    removeFilesOf(_id),
  ]);
  res.status(200).json({
    status: true,
    message: "Student deleted successfully",
    data: { _id },
  });
};
