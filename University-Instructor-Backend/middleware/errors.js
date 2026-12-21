// Express 4 does not catch errors from async handlers; this passes them on.
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve()
    .then(() => handler(req, res, next))
    .catch(next);

const httpError = (status, message) =>
  Object.assign(new Error(message), { status });

const DATABASE_DOWN = [
  "MongooseServerSelectionError",
  "MongoServerSelectionError",
  "MongoNetworkError",
  "MongoNotConnectedError",
];

const notFound = (req, res, next) => next(httpError(404, "Not found"));

const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  let error = err.message;

  if (err.name === "ValidationError") {
    status = 400;
    error = Object.values(err.errors)
      .map((e) => (e.name === "CastError" ? `Invalid ${e.path}` : e.message))
      .map((message) => message.trim())
      .join(", ");
  } else if (err.name === "CastError") {
    status = 400;
    error = `Invalid ${err.path}`;
  } else if (err.name === "MulterError") {
    status = 400;
    if (err.code === "LIMIT_FILE_SIZE") error = "Image must be smaller than 4 MB";
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "record";
    error = `This ${field === "studentId" ? "student ID" : field} is already used`;
  } else if (DATABASE_DOWN.includes(err.name)) {
    status = 503;
    error = "The database is not reachable. Please try again.";
  }
  if (status >= 500) console.error(err.message);
  if (status === 500) error = "Something went wrong";
  res.status(status).json({ success: false, status: false, error });
};

module.exports = { asyncHandler, httpError, notFound, errorHandler };
