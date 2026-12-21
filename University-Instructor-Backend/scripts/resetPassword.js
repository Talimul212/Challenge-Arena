// Gives a student a new password. The new password is asked for, not typed in the command.
// Usage: node scripts/resetPassword.js 10001   (student ID)
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const readline = require("readline");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Users } = require("../Models/userModel");

(async () => {
  const studentId = Number(process.argv[2]);
  if (!studentId) throw new Error("Please give the student ID");
  await mongoose.connect(process.env.MONGO, { serverSelectionTimeoutMS: 15000 });
  const user = await Users.findOne({ studentId });
  if (!user) throw new Error(`No student found with ID ${studentId}`);

  console.log(`Changing the password of ${user.name} (${user.email})`);
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const password = await new Promise((resolve) => {
    rl.once("close", () => resolve(""));
    rl.question("New password (6 or more characters): ", resolve);
  });
  rl.close();
  if (password.length < 6) {
    throw new Error("The password must be 6 or more characters");
  }
  await Users.updateOne(
    { _id: user._id },
    { $set: { password: await bcrypt.hash(password, 10) } }
  );
  console.log("Password changed.");
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
