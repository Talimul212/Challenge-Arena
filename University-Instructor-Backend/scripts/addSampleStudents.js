// Adds 35 sample students, so the app does not look empty while testing:
// 12 batchmates in CSE Batch-1, 6 in CSE Batch-3, and 17 in other departments.
// They have student IDs 90001-90035 and @example.com emails, so they are easy
// to find. Running it again adds nobody twice.
// To take them all away again: node scripts/removeSampleStudents.js
// Usage: node scripts/addSampleStudents.js
//        (the password of every sample student is "sample1234",
//         or set SAMPLE_PASSWORD before the command for another one)
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Users } = require("../Models/userModel");

const CSE = "B.Sc. in Computer Science & Engineering (CSE)";
const GDS =
  "Bachelor of Social Science in Governance & Development Studies (GDS)";
const ENG = "Bachelor of English";
const BBA = "Bachelor of Business Administration (BBA)";
const HTM = "Bachelor of Hospitality &Tourism Management (HTM)";
const MBA = "Master of Business Administration (MBA)";

// [name, gender, department, batch, semester, cgpa]
const people = [
  ["Tanvir Ahmed", "male", CSE, "Batch-1(spring-2022)", 5, 3.62],
  ["Nusrat Jahan", "female", CSE, "Batch-1(spring-2022)", 5, 3.81],
  ["Rakibul Hasan", "male", CSE, "Batch-1(spring-2022)", 5, 3.25],
  ["Farhana Akter", "female", CSE, "Batch-1(spring-2022)", 5, 3.47],
  ["Mehedi Hasan Rafi", "male", CSE, "Batch-1(spring-2022)", 5, 3.08],
  ["Sadia Islam", "female", CSE, "Batch-1(spring-2022)", 5, 3.9],
  ["Arif Hossain", "male", CSE, "Batch-1(spring-2022)", 5, 2.96],
  ["Jannatul Ferdous", "female", CSE, "Batch-1(spring-2022)", 5, 3.55],
  ["Mong Sing Marma", "male", CSE, "Batch-1(spring-2022)", 5, 3.33],
  ["Ayesha Siddika", "female", CSE, "Batch-1(spring-2022)", 5, 3.71],
  ["Shahriar Kabir", "male", CSE, "Batch-1(spring-2022)", 5, 3.14],
  ["Uchenu Chakma", "female", CSE, "Batch-1(spring-2022)", 5, 3.4],
  ["Imran Hossain", "male", CSE, "Batch-3(Spring-2023)", 5, 3.28],
  ["Tasnim Rahman", "female", CSE, "Batch-3(Spring-2023)", 5, 3.66],
  ["Sabbir Rahman", "male", CSE, "Batch-3(Spring-2023)", 5, 3.02],
  ["Mahmuda Khatun", "female", CSE, "Batch-3(Spring-2023)", 5, 3.49],
  ["Aung Thowai Marma", "male", CSE, "Batch-3(Spring-2023)", 5, 3.18],
  ["Lamia Hoque", "female", CSE, "Batch-3(Spring-2023)", 5, 3.77],
  ["Shuvo Barua", "male", GDS, "Batch-2(Autumn-2022)", 6, 3.21],
  ["Rumana Begum", "female", GDS, "Batch-2(Autumn-2022)", 6, 3.58],
  ["Kawsar Ahmed", "male", GDS, "Batch-1(spring-2022)", 7, 3.11],
  ["Hla Ching Marma", "female", GDS, "Batch-1(spring-2022)", 7, 3.44],
  ["Tahmina Sultana", "female", ENG, "Batch-1 (spring-2022)", 7, 3.69],
  ["Rafiq Uddin", "male", ENG, "Batch-1 (spring-2022)", 7, 3.05],
  ["Sumaiya Afrin", "female", ENG, "Batch-2(Autumn-2022)", 6, 3.52],
  ["Nayeem Islam", "male", ENG, "Batch-2(Autumn-2022)", 6, 3.36],
  ["Fahim Shahriar", "male", BBA, "Batch-3(Spring-2023)", 7, 3.29],
  ["Mim Akter", "female", BBA, "Batch-3(Spring-2023)", 7, 3.74],
  ["Rasel Mia", "male", BBA, "Batch-2(Autumn-2022)", 8, 2.91],
  ["Sharmin Nahar", "female", BBA, "Batch-1(spring-2022)", 9, 3.63],
  ["Joynal Abedin", "male", HTM, "Batch-2(Autumn-2022)", 6, 3.16],
  ["Priya Tripura", "female", HTM, "Batch-2(Autumn-2022)", 6, 3.48],
  ["Sohel Rana", "male", HTM, "Batch-1(spring-2022)", 7, 3.22],
  ["Nafisa Anjum", "female", MBA, "Batch-1(spring-2022)", 2, 3.58],
  ["Habibur Rahman", "male", MBA, "Batch-1(spring-2022)", 2, 3.35],
];

const FIRST_ID = 90001;

(async () => {
  const password = process.env.SAMPLE_PASSWORD || "sample1234";
  await mongoose.connect(process.env.MONGO, { serverSelectionTimeoutMS: 15000 });
  const hash = await bcrypt.hash(password, 10);
  let added = 0;
  for (const [index, row] of people.entries()) {
    const [name, gender, department, batch, semseter, cgpa] = row;
    const studentId = FIRST_ID + index;
    const email = `${name.toLowerCase().replace(/[^a-z]+/g, ".")}.${studentId}@example.com`;
    // about 18 credits for every finished semester
    const credits = Math.min(250, (semseter - 1) * 18 + (index % 3) * 1.5);
    const result = await Users.updateOne(
      { studentId },
      {
        $setOnInsert: {
          name,
          gender,
          department,
          batch,
          semseter,
          cgpa,
          credits,
          email,
          studentId,
          password: hash,
          isAdmin: false,
        },
      },
      { upsert: true, runValidators: true }
    );
    if (result.upsertedCount) added += 1;
  }
  console.log(
    `${added} sample students added, ${people.length - added} were already there.`
  );
  console.log(`Student IDs ${FIRST_ID}-${FIRST_ID + people.length - 1}.`);
  await mongoose.disconnect();
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
