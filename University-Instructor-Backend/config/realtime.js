const { Server } = require("socket.io");
const { connectDB } = require("./db");
const { readAccount } = require("../middleware/auth");
const { clean } = require("../Utils/validate");

let io = null;

const rooms = {
  user: (id) => `user:${id}`,
  department: (name) => `department:${name}`,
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
      if (user.role !== "student") throw new Error("Students only");
      socket.data.user = user;
      next();
    } catch (error) {
      next(new Error("Please log in"));
    }
  });
  io.on("connection", (socket) => {
    const { user } = socket.data;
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
