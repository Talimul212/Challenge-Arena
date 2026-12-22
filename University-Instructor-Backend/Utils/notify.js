const { Notifications } = require("../Models/campusModel");
const { Users } = require("../Models/userModel");
const { send, rooms } = require("../config/realtime");

// One line, at most 300 letters.
const short = (text) => {
  const line = String(text ?? "").replace(/\s+/g, " ").trim();
  return line.length > 300 ? `${line.slice(0, 299)}…` : line;
};

// Tells some students. A failed notification must not stop the real work.
const notifyUsers = async (users, text, link) => {
  if (!users.length) return;
  try {
    const items = await Notifications.insertMany(
      users.map((user) => ({ user, text: short(text), link }))
    );
    items.forEach((item) =>
      send(rooms.user(String(item.user)), "notification", item)
    );
  } catch (error) {
    console.error("notify:", error.message);
  }
};

// Tells a department, or everyone when there is no department.
// "from" is the student who did it: they don't get it.
const notifyAll = async (department, text, link, from = null) => {
  try {
    const item = await Notifications.create({
      department: department || null,
      text: short(text),
      link,
      from,
    });
    send(department ? rooms.department(department) : null, "notification", item);
  } catch (error) {
    console.error("notify:", error.message);
  }
};

// Tells the students that match a filter, like one department and semester.
// isMine can check more, like the same batch name.
const notifyStudents = async (filter, text, link, isMine = () => true) => {
  try {
    const users = await Users.find({ ...filter, isAdmin: { $ne: true } })
      .select("_id batch")
      .limit(5000)
      .lean();
    await notifyUsers(
      users.filter(isMine).map((user) => user._id),
      text,
      link
    );
  } catch (error) {
    console.error("notify:", error.message);
  }
};

module.exports = { notifyUsers, notifyAll, notifyStudents };
