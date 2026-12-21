// Gives an existing, registered user access to the dashboard.
// Usage: node scripts/makeAdmin.js 10001   (student ID or email)
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const { Users } = require("../Models/userModel");

(async () => {
  const input = process.argv[2]?.trim().toLowerCase();
  if (!input) throw new Error("Please give a student ID or email address");
  const filter = /^\d+$/.test(input)
    ? { studentId: Number(input) }
    : { email: input };
  await mongoose.connect(process.env.MONGO);
  const user = await Users.findOneAndUpdate(
    filter,
    { $set: { isAdmin: true } },
    { new: true, collation: { locale: "en", strength: 2 } }
  );
  if (!user) throw new Error(`No user found for ${input}`);
  console.log(`${user.name} (${user.email}) is now an admin.`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
