// Lets a student be added without an email.
// The users collection had a rule "every email is different" that also
// counted a missing email, so only one user could ever have none. This
// script makes the rule count only filled-in emails: two students can still
// never share an email, but many can have none.
// It first adds the new rule, then removes the old one, so emails are
// checked the whole time. Running it again changes nothing.
// Usage: node scripts/emailOptional.js            (the database in .env)
//        node scripts/emailOptional.js <uri>      (another database)
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");

const OLD = "email_1";
const NEW = "email_1_when_set";

(async () => {
  await mongoose.connect(process.argv[2] || process.env.MONGO, {
    serverSelectionTimeoutMS: 15000,
  });
  const users = mongoose.connection.db.collection("users");
  const names = () =>
    users.indexes().then((list) => list.map((index) => index.name));

  console.log("Rules before:", (await names()).join(", "));
  if (!(await names()).includes(NEW)) {
    await users.createIndex(
      { email: 1 },
      {
        name: NEW,
        unique: true,
        partialFilterExpression: { email: { $type: "string" } },
      }
    );
    console.log("Added the rule: filled-in emails must all be different.");
  }
  if ((await names()).includes(OLD)) {
    await users.dropIndex(OLD);
    console.log("Removed the old rule that counted missing emails.");
  }
  console.log("Rules after:", (await names()).join(", "));
  await mongoose.disconnect();
})().catch(async (error) => {
  console.error("Stopped:", error.message);
  await mongoose.disconnect();
  process.exit(1);
});
