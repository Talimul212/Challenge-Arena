// Takes away the sample students of addSampleStudents.js and everything they
// posted. Only students with an ID from 90001 to 90999 AND an @example.com
// email are touched, so real students are never removed.
// Usage: node scripts/removeSampleStudents.js
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const { Users } = require("../Models/userModel");
const { Images } = require("../Models/imageModel");
const { CompleteCourse } = require("../Models/completeCourseModel");
const {
  Tuitions,
  BloodRequests,
  Ads,
  Posts,
  Donors,
  Notifications,
} = require("../Models/campusModel");

(async () => {
  await mongoose.connect(process.env.MONGO, { serverSelectionTimeoutMS: 15000 });
  const samples = await Users.find({
    studentId: { $gte: 90001, $lte: 90999 },
    email: /@example\.com$/,
  })
    .select("_id")
    .lean();
  const ids = samples.map((user) => user._id);
  await Promise.all([
    ...[Tuitions, BloodRequests, Ads, Posts].map((Model) =>
      Model.deleteMany({ author: { $in: ids } })
    ),
    Donors.deleteMany({ user: { $in: ids } }),
    CompleteCourse.deleteMany({ student: { $in: ids } }),
    Notifications.deleteMany({ user: { $in: ids } }),
    Images.deleteMany({ owner: { $in: ids } }),
  ]);
  const { deletedCount } = await Users.deleteMany({ _id: { $in: ids } });
  console.log(`${deletedCount} sample students removed.`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
