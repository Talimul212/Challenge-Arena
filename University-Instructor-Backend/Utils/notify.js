const { Notifications } = require("../Models/campusModel");
const { send, rooms } = require("../config/realtime");

// Tells some students. A failed notification must not stop the real work.
const notifyUsers = async (users, text, link) => {
  try {
    const items = await Notifications.insertMany(
      users.map((user) => ({ user, text: text.slice(0, 300), link }))
    );
    items.forEach((item) =>
      send(rooms.user(String(item.user)), "notification", item)
    );
  } catch (error) {
    console.error("notify:", error.message);
  }
};

// Tells a department, or everyone when there is no department.
const notifyAll = async (department, text, link) => {
  const item = await Notifications.create({
    department: department || null,
    text: text.slice(0, 300),
    link,
  });
  send(department ? rooms.department(department) : null, "notification", item);
};

module.exports = { notifyUsers, notifyAll };
