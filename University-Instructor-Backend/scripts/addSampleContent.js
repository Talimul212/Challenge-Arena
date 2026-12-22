// Adds sample content written by the sample students (90001-90035), so every
// page shows what it looks like: Buy & Sell items with pictures, tuition
// posts, blood donors and requests, and newsfeed posts with photos, polls,
// reactions, comments and replies. Run addSampleStudents.js first.
// Everything it adds has `sample: true`, so it is easy to take away again,
// and running it twice adds nothing twice.
// The phone numbers start with 010: no real Bangladeshi number does.
// Usage:  node scripts/addSampleContent.js
//         node scripts/addSampleContent.js --remove   (takes it all away)
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const { Users } = require("../Models/userModel");
const {
  Ads,
  Tuitions,
  BloodRequests,
  Donors,
  Posts,
} = require("../Models/campusModel");
const { Images } = require("../Models/imageModel");

const PICTURES = path.join(__dirname, "sample-content");
const CLUB = path.join(__dirname, "../../Contest-Frontend/src/assets/gallery/club");
const HOUR = 36e5;
const DAY = 24 * HOUR;
const ago = (days) => new Date(Date.now() - days * DAY);
const daysAhead = (days, hour) => {
  const date = new Date(Date.now() + days * DAY);
  date.setHours(hour, 0, 0, 0);
  return date;
};
const phone = (n) => `010${String(70000000 + n)}`;

// [student, title, category, option, price, description, picture, days ago]
const ADS = [
  ["Tanvir Ahmed", "Introduction to Algorithms (CLRS), 3rd edition", "Books", "Sell", 650, "Good condition, a few pencil notes in the first chapters. Great for the Algorithms course. Pick up from the CSE building.", "algorithms-book.jpg", 1],
  ["Sadia Islam", "Engineering Mathematics by B.S. Grewal", "Books", "Sell", 400, "Used for one semester only. No torn pages.", "grewal-math.jpg", 2],
  ["Rakibul Hasan", "Redmi Note 12 (6/128 GB)", "Phones", "Sell", 14500, "One year used, with box and charger. The battery is good and the screen has no scratches.", "redmi-phone.jpg", 0.2],
  ["Ayesha Siddika", "Casio fx-991ES Plus calculator", "Electiones", "Sell", 900, "Works perfectly. Allowed in exams.", "casio-calculator.jpg", 3],
  ["Mong Sing Marma", "Arduino Uno starter kit", "Electiones", "Sell", 1800, "Arduino Uno, breadboard, sensors, LEDs and wires. Good for the microprocessor lab and projects.", "arduino-kit.jpg", 4],
  ["Imran Hossain", "HP laptop charger, 65 W", "Electiones", "Sell", 700, "Original HP charger, fits most HP laptops.", "laptop-charger.jpg", 5],
  ["Lamia Hoque", "Seat for a girl in a flat near campus", "Apartment", "Sell", 2500, "One seat in a shared room, 10 minutes from campus. The rent is per month, water and gas included. Call after 5 pm.", "flat-seat.jpg", 1.5],
  ["Nusrat Jahan", "Lab notes for semesters 1-4 (free)", "Education", "Donate", 0, "My handwritten lab notes and reports for CSE semesters 1 to 4. Free for juniors, just message me.", "lab-notes.jpg", 2.5],
  ["Tahmina Sultana", "Spoken English book set (3 books)", "Books", "Exchange", 0, "I want to exchange these for any Python programming book.", "english-books.jpg", 6],
  ["Shuvo Barua", "Phoenix bicycle, 26 inch", "Others", "Sell", 4500, "Good brakes and new tyres. Perfect for coming to campus.", "bicycle.jpg", 3.5],
  ["Rafiq Uddin", "Study table and chair", "Others", "Sell", 1500, "Wooden table and chair. I am leaving the mess, so selling it cheap.", "study-table.jpg", 7],
  ["Priya Tripura", "Acoustic guitar with bag", "Others", "Sell", 3200, "Acoustic guitar with new strings. Comes with a bag and a capo.", "guitar.jpg", 8],
];

// [student, kind, description, location, days ago]
const TUITIONS = [
  ["Arif Hossain", "tutor", "I teach Math and Physics for class 9-10 (SSC). 3 days a week in the evening. 2 years of experience.", "Balaghata, Bandarban", 0.5],
  ["Hla Ching Marma", "tutorNeed", "Looking for a tutor for my younger sister in class 8, all subjects, 4 days a week.", "Kalaghata, Bandarban", 0.3],
  ["Sumaiya Afrin", "tutor", "English and ICT for HSC students. I can also help with spoken English.", "Bandarban Sadar", 1],
  ["Kawsar Ahmed", "tutorNeed", "Need a female tutor for a class 5 student, Bangla and English.", "Uzanipara, Bandarban", 1.2],
  ["Mehedi Hasan Rafi", "tutor", "Programming for beginners: C and Python. Online or at your home.", "Online or Bandarban town", 2],
  ["Sabbir Rahman", "tutorNeed", "Need help with Calculus before the final exam, about 2 weeks.", "Campus", 2.2],
  ["Mim Akter", "tutor", "Accounting and Finance for HSC business students.", "Near Bandarban University", 3],
  ["Nayeem Islam", "tutor", "University admission test help: Math and English, in small groups.", "Online", 4],
];

// [student, blood group, location, ready to donate]
const DONORS = [
  ["Tanvir Ahmed", "B+", "Bandarban Sadar", true],
  ["Nusrat Jahan", "O+", "Balaghata", true],
  ["Arif Hossain", "A+", "Campus hostel", true],
  ["Jannatul Ferdous", "AB+", "Bandarban Sadar", false],
  ["Shahriar Kabir", "O-", "Kalaghata", true],
  ["Rumana Begum", "B-", "Bandarban town", true],
  ["Fahim Shahriar", "A-", "Campus hostel", true],
  ["Sohel Rana", "O+", "Uzanipara", true],
  ["Habibur Rahman", "AB-", "Bandarban Sadar", true],
];

// [student, blood group, bags, place, [days ahead, hour], note, found, days ago]
const BLOOD_REQUESTS = [
  ["Farhana Akter", "O+", 2, "Bandarban Sadar Hospital", [1, 10], "For my aunt's operation. Please call if you can donate.", false, 0.2],
  ["Joynal Abedin", "B+", 1, "Bandarban Sadar Hospital", [2, 15], "A friend's father needs blood after an accident.", false, 0.6],
  ["Uchenu Chakma", "A-", 1, "Chattogram Medical College Hospital", [3, 11], "Rare group, any help is welcome.", false, 1.1],
  ["Rasel Mia", "AB+", 1, "Bandarban Sadar Hospital", [-2, 9], "Donor found, thank you all!", true, 3],
];

// Reactions: [kind, how many]. Comments: [student, text, reply to (index)].
const POSTS = [
  {
    by: "Rakibul Hasan",
    text: "Does anyone have the Algorithms class notes from Monday? I missed the class 🙏",
    days: 0.25,
    reactions: [["like", 4], ["care", 1]],
    comments: [
      ["Sadia Islam", "I have them, I will send you a photo 📸"],
      ["Rakibul Hasan", "Thank you so much! 🙏", 0],
      ["Arif Hossain", "Send me too please 😅", 0],
    ],
  },
  {
    by: "Sadia Islam",
    poll: ["Saturday", "Sunday", "Thursday evening"],
    votes: [9, 5, 7],
    text: "Which day is best for the CSE study circle? 📚",
    days: 0.4,
    reactions: [["like", 6]],
    comments: [["Nusrat Jahan", "Thursday evening works best after classes"]],
  },
  {
    by: "Tanvir Ahmed",
    photo: "club-27.webp",
    text: "Throwback to the CSE Fest 2025 prize giving 🏆 What a day! Who is ready for this year?",
    days: 0.8,
    reactions: [["like", 9], ["love", 6], ["care", 2]],
    comments: [
      ["Nusrat Jahan", "Best day of the year! 🎉"],
      ["Arif Hossain", "We will win again this time 💪"],
      ["Tanvir Ahmed", "Inshallah! Start practising now 😄", 1],
      ["Mehedi Hasan Rafi", "Count me in for the team", 1],
    ],
  },
  {
    by: "Mehedi Hasan Rafi",
    poll: ["Nilgiri", "Nilachal", "Meghla", "Boga Lake"],
    votes: [11, 4, 3, 8],
    text: "Where should our batch go for the picnic? 🌄",
    days: 1.1,
    reactions: [["like", 7], ["love", 3]],
    comments: [
      ["Farhana Akter", "Nilgiri for sure, the view is amazing"],
      ["Mong Sing Marma", "Boga Lake is far, but worth it!"],
    ],
  },
  {
    by: "Mong Sing Marma",
    photo: "club-31.webp",
    text: "Our football team is ready for the inter-department tournament ⚽ Come and support us!",
    days: 1.6,
    reactions: [["like", 12], ["love", 4], ["angry", 1]],
    comments: [
      ["Shuvo Barua", "Good luck team! ⚽"],
      ["Imran Hossain", "When is the first match?"],
      ["Mong Sing Marma", "Sunday at 4 pm on the BU field", 1],
    ],
  },
  {
    by: "Shahriar Kabir",
    poll: ["Python", "JavaScript", "C++", "Java"],
    votes: [12, 9, 6, 2],
    text: "Which language should the club teach next?",
    days: 2.4,
    reactions: [["like", 5]],
    comments: [],
  },
  {
    by: "Ayesha Siddika",
    photo: "club-4.webp",
    text: "Morning view from campus today ⛰️ Bandarban never gets old.",
    days: 2.6,
    reactions: [["love", 10], ["like", 5], ["care", 2]],
    comments: [
      ["Farhana Akter", "So beautiful 😍"],
      ["Kawsar Ahmed", "This is why I love our campus"],
    ],
  },
  {
    by: "Lamia Hoque",
    photo: "club-25.webp",
    text: "Reminder: the bdapps bootcamp registration closes on Friday. Don't miss it!",
    days: 3.2,
    reactions: [["like", 8], ["care", 1]],
    comments: [
      ["Mahmuda Khatun", "Is it free for everyone?"],
      ["Lamia Hoque", "Yes, it is free. Just bring your laptop.", 0],
    ],
  },
];

// Lists are sorted by _id, and an _id starts with its time: give it the date.
const idAt = (date) =>
  new mongoose.Types.ObjectId(
    Math.floor(date.getTime() / 1000).toString(16).padStart(8, "0") +
      crypto.randomBytes(8).toString("hex")
  );

// Saves a document as it is, with its own date, marked as a sample.
const insert = async (Model, data, createdAt) => {
  const doc = new Model({ ...data, _id: idAt(createdAt) });
  await doc.validate();
  const raw = doc.toObject({ depopulate: true });
  raw.createdAt = createdAt;
  raw.updatedAt = createdAt;
  raw.sample = true;
  await Model.collection.insertOne(raw);
  return raw;
};

const savePicture = async (file, owner) => {
  const ext = path.extname(file).toLowerCase();
  const mimetype = ext === ".webp" ? "image/webp" : "image/jpeg";
  const filename = `sample-${path.basename(file, ext)}${ext}`;
  const data = fs.readFileSync(file);
  await Images.updateOne(
    { filename },
    { $setOnInsert: { filename, contentType: mimetype, data, owner, inUse: true } },
    { upsert: true }
  );
  return { originalname: path.basename(file), mimetype, filename, size: data.length };
};

const remove = async () => {
  const [ads, tuitions, requests, donors, posts] = await Promise.all(
    [Ads, Tuitions, BloodRequests, Donors, Posts].map((Model) =>
      Model.deleteMany({ sample: true })
    )
  );
  const images = await Images.deleteMany({ filename: /^sample-/ });
  console.log(
    `Removed ${ads.deletedCount} items, ${tuitions.deletedCount} tuition posts, ` +
      `${requests.deletedCount} blood requests, ${donors.deletedCount} donors, ` +
      `${posts.deletedCount} posts and ${images.deletedCount} pictures.`
  );
};

const add = async () => {
  const students = await Users.find({ studentId: { $gte: 90001, $lte: 90035 } })
    .select("name department")
    .lean();
  if (students.length < 35) {
    throw new Error("Run scripts/addSampleStudents.js first.");
  }
  const who = new Map(students.map((s) => [s.name, s]));
  const person = (name) => {
    const found = who.get(name);
    if (!found) throw new Error(`No sample student called ${name}`);
    return found;
  };
  const others = (skip) => students.filter((s) => s.name !== skip);
  let added = 0;
  const isThere = async (Model, filter) =>
    !!(await Model.exists({ ...filter, sample: true }));

  for (const [name, title, category, option, price, description, picture, days] of ADS) {
    const author = person(name);
    if (await isThere(Ads, { author: author._id, title })) continue;
    const photoURL = await savePicture(path.join(PICTURES, picture), author._id);
    const data = { author: author._id, title, category, option, price, description, photoURL, department: author.department };
    await insert(Ads, data, ago(days));
    added += 1;
  }

  for (const [name, kind, description, location, days] of TUITIONS) {
    const author = person(name);
    if (await isThere(Tuitions, { author: author._id, description })) continue;
    await insert(Tuitions, { author: author._id, kind, description, location }, ago(days));
    added += 1;
  }

  for (const [index, [name, bloodGroup, location, isAvailable]] of DONORS.entries()) {
    const user = person(name);
    if (await Donors.exists({ user: user._id })) continue;
    const data = { user: user._id, bloodGroup, location, isAvailable, phone: phone(index + 1) };
    await insert(Donors, data, ago(10 + index));
    added += 1;
  }

  for (const [index, row] of BLOOD_REQUESTS.entries()) {
    const [name, bloodGroup, bags, location, [ahead, hour], note, isClosed, days] = row;
    const author = person(name);
    if (await isThere(BloodRequests, { author: author._id, note })) continue;
    const data = {
      author: author._id,
      bloodGroup,
      bags,
      location,
      neededAt: daysAhead(ahead, hour),
      note,
      phone: phone(50 + index),
      isClosed,
      ...(isClosed && { closedAt: ago(1) }),
    };
    await insert(BloodRequests, data, ago(days));
    added += 1;
  }

  for (const item of POSTS) {
    const author = person(item.by);
    if (await isThere(Posts, { author: author._id, text: item.text })) continue;
    const createdAt = ago(item.days);
    const crowd = others(item.by);
    // Different people react, in the order of the list.
    const reactions = [];
    let next = 0;
    item.reactions.forEach(([kind, count]) => {
      for (let i = 0; i < count; i += 1) {
        const user = crowd[next % crowd.length]._id;
        next += 1;
        reactions.push({ user, kind });
      }
    });
    const comments = [];
    item.comments.forEach(([name, text, replyTo], i) => {
      const at = new Date(createdAt.getTime() + (i + 1) * 17 * 60 * 1000);
      const _id = idAt(at);
      const parent = replyTo === undefined ? null : comments[replyTo];
      comments.push({
        _id,
        user: person(name)._id,
        text,
        createdAt: at,
        replyTo: parent ? parent.replyTo || parent._id : null,
        reactions: i % 2 ? [] : [{ user: crowd[(i + 3) % crowd.length]._id, kind: i % 4 ? "love" : "like" }],
      });
    });
    const data = {
      author: author._id,
      kind: item.poll ? "poll" : "post",
      text: item.text,
      likes: reactions.map((r) => r.user),
      reactions,
      comments,
    };
    if (item.poll) {
      let voter = 0;
      data.options = item.poll.map((text, i) => ({
        text,
        votes: Array.from({ length: item.votes[i] }, () => {
          const user = crowd[voter % crowd.length]._id;
          voter += 1;
          return user;
        }),
      }));
    }
    if (item.photo) {
      data.photoURL = await savePicture(path.join(CLUB, item.photo), author._id);
    }
    await insert(Posts, data, createdAt);
    added += 1;
  }

  console.log(`${added} sample things added (the rest were already there).`);
};

(async () => {
  await mongoose.connect(process.env.MONGO, { serverSelectionTimeoutMS: 15000 });
  if (process.argv.includes("--remove")) await remove();
  else await add();
  await mongoose.disconnect();
})().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
