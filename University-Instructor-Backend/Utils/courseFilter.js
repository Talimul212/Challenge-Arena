const { Teachers } = require("../Models/teacherModel");

// A teacher works with their own courses, staff with those of their department.
const courseFilter = async (user) => {
  if (user.role === "staff") return { department: user.department };
  if (user.role !== "teacher") return {};
  const teacher = await Teachers.findById(user.teacher).lean();
  if (!teacher) return { _id: null };
  return { teacherName: teacher.name, department: teacher.department };
};

module.exports = { courseFilter };
