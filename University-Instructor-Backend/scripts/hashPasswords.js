// Hashes every password that is still stored in plain text.
// Usage: node scripts/hashPasswords.js
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Users } = require("../Models/userModel");

(async () => {
  await mongoose.connect(process.env.MONGO);
  const users = await Users.find({ password: { $not: /^\$2[aby]\$/ } }).select(
    "+password"
  );
  let count = 0;
  for (const user of users) {
    if (!user.password) continue;
    await Users.updateOne(
      { _id: user._id },
      { $set: { password: await bcrypt.hash(user.password, 10) } }
    );
    count++;
  }
  console.log(`Hashed ${count} password(s).`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
