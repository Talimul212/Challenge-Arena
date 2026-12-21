const mongoose = require("mongoose");
const { httpError } = require("../middleware/errors");

mongoose.set("strictQuery", false);
mongoose.set("bufferTimeoutMS", 6000);

// One shared connection, reused between requests (also on Vercel).
let pending = null;

const connectDB = () => {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!pending) {
    pending = mongoose
      .connect(process.env.MONGO, {
        serverSelectionTimeoutMS: 6000, // give up before Vercel's time limit
        maxPoolSize: 10,
      })
      .then(() => console.log("Connected to mongoDB."))
      .catch((error) => {
        pending = null; // try again on the next request
        throw error;
      });
  }
  return pending;
};

mongoose.connection.on("disconnected", () => {
  pending = null;
  console.log("mongoDB disconnected!");
});

// Waits for the database, so a request never hangs without an answer.
const requireDB = (req, res, next) =>
  connectDB()
    .then(() => next())
    .catch((error) => {
      console.error("mongoDB error:", error.message);
      next(httpError(503, "The database is not reachable. Please try again."));
    });

module.exports = { connectDB, requireDB };
