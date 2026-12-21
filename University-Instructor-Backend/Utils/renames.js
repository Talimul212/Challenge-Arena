const { Users } = require("../Models/userModel");
const { Teachers } = require("../Models/teacherModel");
const { Courses } = require("../Models/coursesModel");
const { ClassRoutine } = require("../Models/classRoutineModel");
const { ExamRoutine } = require("../Models/examRoutineModel");
const { CompleteCourse } = require("../Models/completeCourseModel");
const { Staffs } = require("../Models/staffModel");
const { Ads, Notices, Notifications } = require("../Models/campusModel");
const { Conversations } = require("../Models/chatModel");
const { rooms, reconnect } = require("../config/realtime");
const { forgetAccount } = require("../middleware/auth");
const { sameName } = require("./validate");

// Students, courses and so on hold the department and batch by name.
// When a name changes, it must change everywhere.
const refresh = () => {
  forgetAccount();
  reconnect(); // the class chats have a new name
};

const renameDepartment = async (from, to) => {
  const filter = { department: from };
  const change = { $set: { department: to } };
  const prefix = rooms.class({ department: from, batch: "" });
  const chats = await Conversations.find({ kind: "class" }).select("key").lean();
  await Promise.all([
    Users.updateMany({ ...filter, studentId: { $exists: true } }, change),
    ...[
      Teachers,
      Courses,
      Staffs,
      Ads,
      Notices,
      Notifications,
      ClassRoutine,
      ExamRoutine,
      CompleteCourse,
    ].map((Model) => Model.updateMany(filter, change)),
    ...chats
      .filter((chat) => chat.key.startsWith(prefix))
      .map((chat) =>
        Conversations.updateOne(
          { _id: chat._id },
          {
            $set: {
              key:
                rooms.class({ department: to, batch: "" }) +
                chat.key.slice(prefix.length),
            },
          }
        )
      ),
  ]);
  refresh();
};

const renameBatch = async (department, from, to) => {
  const [students, courses, routines] = await Promise.all([
    Users.distinct("batch", { department, studentId: { $exists: true } }),
    Courses.find({ department }).select("batch").lean(),
    ClassRoutine.distinct("batch", { department }),
  ]);
  const old = (names) => names.filter((name) => sameName(name, from));
  await Promise.all([
    Users.updateMany(
      { department, studentId: { $exists: true }, batch: { $in: old(students) } },
      { $set: { batch: to } }
    ),
    ClassRoutine.updateMany(
      { department, batch: { $in: old(routines) } },
      { $set: { batch: to } }
    ),
    ...courses
      .filter((course) => old(course.batch).length)
      .map((course) =>
        Courses.updateOne(
          { _id: course._id },
          {
            $set: {
              batch: course.batch.map((name) =>
                sameName(name, from) ? to : name
              ),
            },
          }
        )
      ),
    Conversations.updateOne(
      { key: rooms.class({ department, batch: from }) },
      { $set: { key: rooms.class({ department, batch: to }), title: to } }
    ),
  ]);
  refresh();
};

module.exports = { renameDepartment, renameBatch };
