const { Server } = require("socket.io");
const { connectDB } = require("./db");
const { readAccount } = require("../middleware/auth");
const { can } = require("../Utils/permissions");
const { clean } = require("../Utils/validate");

let io = null;

const rooms = {
  user: (id) => `user:${id}`,
  // A dashboard person: kept apart from user:, because an admin can also be
  // a student in the app with the same id.
  desk: (id) => `desk:${id}`,
  department: (name) => `department:${name}`,
  // Dashboard people who can open one function, like "inbox".
  area: (name) => `area:${name}`,
  // Also the unique key of the class chat.
  class: ({ department, batch }) => `class:${department}:${clean(batch)}`,
};

// Messages are saved with normal requests. The socket only tells the others.
const startRealtime = (server) => {
  io = new Server(server, {
    cors: { origin: "*" },
    transports: ["websocket"], // Vercel supports only this one
    serveClient: false,
    maxHttpBufferSize: 10000,
  });
  io.use(async (socket, next) => {
    try {
      await connectDB();
      const user = await readAccount(socket.handshake.auth?.token);
      // Dashboard people need the "Student chat" or the "Messages" function.
      if (user.role !== "student" && !can(user, "chat") && !can(user, "inbox")) {
        throw new Error("Not allowed");
      }
      socket.data.user = user;
      next();
    } catch (error) {
      next(new Error("Please log in"));
    }
  });
  io.on("connection", (socket) => {
    const { user } = socket.data;
    if (user.role !== "student") {
      socket.join(rooms.desk(user.id));
      if (can(user, "inbox")) socket.join(rooms.area("inbox"));
      return;
    }
    socket.join([
      rooms.user(user.id),
      rooms.department(user.department),
      rooms.class(user),
    ]);
  });
};

// room = null sends to everyone.
const send = (room, event, data) => {
  if (io) (room ? io.to(room) : io).emit(event, data);
};

// After a new batch or a removed account the student must connect again.
// Without an id, everyone connects again.
const reconnect = (userId) =>
  (userId ? io?.in(rooms.user(userId)) : io)?.disconnectSockets(true);

module.exports = { startRealtime, send, reconnect, rooms };
