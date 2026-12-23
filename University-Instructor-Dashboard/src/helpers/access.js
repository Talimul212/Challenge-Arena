import { sideBarData } from "../demoData";

const LEVELS = ["none", "view", "edit"];

// What the person may do in one area: "view" or "edit". Admins can do
// everything. The server checks the same rights again.
export const can = (session, area, level = "view") =>
  session?.role === "admin" ||
  LEVELS.indexOf(session?.permissions?.[area] || "none") >=
    LEVELS.indexOf(level);

// Pages outside the menu, and who can open them.
const FORMS = [
  {
    test: (path) => path === "/UI/teacherForm",
    check: (session) => can(session, "teachers", "edit"),
  },
  {
    test: (path) => /^\/UI\/[^/]+\/coursesForm\//.test(path),
    check: (session) =>
      session.role !== "teacher" && can(session, "courses", "edit"),
  },
];

// Who can open which page. A new password asked by an admin comes first.
export const canOpen = (session, path) => {
  if (path === "/UI/profile") return true;
  if (!session?.role || session.mustChangePassword) return false;
  const page = sideBarData.find((item) => item.route === path);
  if (page) {
    return page.areas
      ? page.areas.some((area) => can(session, area))
      : session.role === "admin";
  }
  const form = FORMS.find((item) => item.test(path));
  return form ? form.check(session) : session.role === "admin";
};

// The first page this person can open.
export const homeOf = (session) =>
  sideBarData.find((item) => canOpen(session, item.route))?.route ||
  "/UI/profile";
