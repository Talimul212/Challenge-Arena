const { httpError } = require("../middleware/errors");

// What a dashboard account may do, area by area. Admins can do everything.
// Staff and teachers start with the defaults of their role, and an admin can
// change each area for one person. Only the changes are saved, so a person
// without changes follows the defaults of the role.
const LEVELS = ["none", "view", "edit"];
const rank = (level) => Math.max(0, LEVELS.indexOf(level));

const AREAS = [
  {
    key: "overview",
    label: "Overview",
    note: "The home page with the numbers and charts.",
    levels: ["none", "view"],
  },
  {
    key: "faculties",
    label: "Faculties",
    note: "The departments. Only admins add, rename or delete them.",
    levels: ["none", "view"],
  },
  {
    key: "batches",
    label: "Batches",
    note: "Change: add, rename and remove batches of the own department.",
  },
  {
    key: "students",
    label: "Students",
    note: "Profiles and results. Change: edit and remove students.",
  },
  {
    key: "teachers",
    label: "Teachers",
    note: "Change: add, edit and remove teachers of the own department.",
  },
  {
    key: "courses",
    label: "Courses",
    note: "Change: add, edit and remove courses. Teachers change only hours and books.",
  },
  {
    key: "marks",
    label: "Marks",
    note: "Mark sheets of the courses. Change: enter marks.",
  },
  {
    key: "classes",
    label: "Class routine",
    note: "Change: add, edit and remove classes.",
  },
  {
    key: "exams",
    label: "Exam schedules",
    note: "Change: add, edit and remove exams.",
  },
  {
    key: "newsfeed",
    label: "Newsfeed",
    note: "Posts of the students. Change: delete posts and comments.",
  },
  {
    key: "notices",
    label: "Notices and events",
    note: "Change: write, edit and delete notices.",
  },
  {
    key: "gallery",
    label: "Gallery",
    note: "Change: add photos and delete their own photos.",
  },
  {
    key: "blood",
    label: "Blood bank",
    note: "Change: close requests and remove donors.",
  },
  {
    key: "chat",
    label: "Student chat",
    note: "Write to the students of the own department.",
    levels: ["none", "edit"],
    names: { edit: "Can use" },
  },
  {
    key: "inbox",
    label: "Messages",
    note: "Contact messages and reports. Change: delete them.",
  },
].map((area) => ({ levels: LEVELS, ...area }));

const AREA = Object.fromEntries(AREAS.map((area) => [area.key, area]));
const top = (area) => area.levels[area.levels.length - 1];

// The same rights the roles had before the functions could be changed.
const DEFAULTS = {
  staff: {
    overview: "view",
    faculties: "view",
    batches: "edit",
    students: "edit",
    teachers: "view",
    courses: "view",
    marks: "edit",
    classes: "edit",
    exams: "edit",
    newsfeed: "view",
    notices: "edit",
    gallery: "edit",
    blood: "view",
    chat: "none",
    inbox: "none",
  },
  teacher: {
    courses: "edit",
    marks: "edit",
    classes: "view",
    exams: "view",
    newsfeed: "view",
    notices: "view",
    gallery: "view",
  },
};

const plain = (saved) =>
  saved instanceof Map ? Object.fromEntries(saved) : saved || {};

// Every area with its level for this person.
const resolve = (role, saved) => {
  const changes = plain(saved);
  const base = DEFAULTS[role] || {};
  return Object.fromEntries(
    AREAS.map((area) => {
      if (role === "admin") return [area.key, top(area)];
      const level = changes[area.key] ?? base[area.key] ?? "none";
      return [area.key, area.levels.includes(level) ? level : "none"];
    })
  );
};

// Checks what the admin sent and keeps only what differs from the role.
const cleanPermissions = (role, input) => {
  if (role === "admin" || input == null) return {};
  if (typeof input !== "object" || Array.isArray(input)) {
    throw httpError(400, "Please send the functions as a list");
  }
  const base = resolve(role, {});
  const changes = {};
  Object.entries(input).forEach(([key, level]) => {
    const area = AREA[key];
    if (!area) return;
    if (!area.levels.includes(level)) {
      throw httpError(400, `Please pick a valid choice for ${area.label}`);
    }
    if (level !== base[key]) changes[key] = level;
  });
  return changes;
};

const hasChanges = (saved) => Object.keys(plain(saved)).length > 0;

// user.permissions is already resolved by the login check.
const can = (user, area, level = "view") =>
  user?.role === "admin" || rank(user?.permissions?.[area]) >= rank(level);

const LEVEL_NAMES = { none: "No access", view: "Can see", edit: "Can change" };
const nameOf = (area, level) => area.names?.[level] || LEVEL_NAMES[level];

// "Students: Can see → Can change" for the activity log.
const describeChanges = (before, after) =>
  AREAS.filter((area) => before[area.key] !== after[area.key]).map(
    (area) =>
      `${area.label}: ${nameOf(area, before[area.key])} → ${nameOf(
        area,
        after[area.key]
      )}`
  );

module.exports = {
  LEVELS,
  AREAS,
  DEFAULTS,
  LEVEL_NAMES,
  resolve,
  cleanPermissions,
  hasChanges,
  can,
  describeChanges,
};
