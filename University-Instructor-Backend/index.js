require("dotenv").config();
const http = require("http");
const path = require("path");
const express = require("express");
const cors = require("cors");
const { connectDB, requireDB } = require("./config/db");
const { startRealtime } = require("./config/realtime");
const {
  asyncHandler,
  notFound,
  errorHandler,
} = require("./middleware/errors");
const { getImage } = require("./Controllers/fileUploadController");
const authRoute = require("./routers/v1/authRoute");
const userRouter = require("./routers/v1/userRouter");
const teachersRoute = require("./routers/v1/teachersRoute");
const classRoutineRoute = require("./routers/v1/classRoutinrRoute");
const completeCourseRoute = require("./routers/v1/completeCourseRoute");
const courseRoute = require("./routers/v1/coursesRoute");
const facultyRoute = require("./routers/v1/facultyRoute");
const examRoute = require("./routers/v1/examRoute");
const fileUploadRoute = require("./routers/v1/fileUploadRoute");
const accountRoute = require("./routers/v1/accountRoute");
const chatRoute = require("./routers/v1/chatRoute");
const staffChatRoute = require("./routers/v1/staffChatRoute");
const mediaRoute = require("./routers/v1/mediaRoute");
const campusRoute = require("./routers/v1/campusRoute");
const newsRoute = require("./routers/v1/newsRoute");
const gameRoute = require("./routers/v1/gameRoute");
const pulseRoute = require("./routers/v1/pulseRoute");
const slideRoute = require("./routers/v1/slideRoute");
const callRoute = require("./routers/v1/callRoute");

if (!process.env.JWT_SEC) {
  throw new Error("JWT_SEC is missing. Add it to .env (see .env.example).");
}

const app = express();

const port = process.env.PORT || 8000;

app.use(
  cors({
    origin: "*", // Allow access from any origin
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    maxAge: 86400, // the browser asks for permission once a day, not every time
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.send("University Instructor Backend is running");
});

// Images: first the old files in this folder, then the ones in the database.
app.use(
  "/images",
  express.static(path.join(__dirname, "middleware/uploader/upload/images"), {
    maxAge: "30d",
  })
);
app.get("/images/:filename", requireDB, asyncHandler(getImage));

// News does not use the database, so it works even when the database is slow.
app.use("/api/v1/news", newsRoute);
app.use("/api/v1", requireDB);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/teachers", teachersRoute);
app.use("/api/v1/courses", courseRoute);
app.use("/api/v1/faculty", facultyRoute);
app.use("/api/v1/classes", classRoutineRoute);
app.use("/api/v1/completeCourse", completeCourseRoute);
app.use("/api/v1/examSchedules", examRoute);
app.use("/api/v1/file-upload", fileUploadRoute);
app.use("/api/v1/accounts", accountRoute);
app.use("/api/v1/chats", chatRoute);
app.use("/api/v1/staffChats", staffChatRoute);
app.use("/api/v1/media", mediaRoute);
app.use("/api/v1/games", gameRoute);
app.use("/api/v1/pulse", pulseRoute);
app.use("/api/v1/slides", slideRoute);
app.use("/api/v1/calls", callRoute);
app.use("/api/v1", campusRoute);

// must be last
app.use(notFound);
app.use(errorHandler);

// The same server answers the requests and the real-time chat.
const server = http.createServer(app);
startRealtime(server);

// Vercel imports the server; on a computer it starts by itself.
if (require.main === module) {
  server.listen(port, () => {
    console.log(`University Instructor Backend runnig ${port}`);
    connectDB().catch((error) => console.error("mongoDB error:", error.message));
  });
}

module.exports = server;
