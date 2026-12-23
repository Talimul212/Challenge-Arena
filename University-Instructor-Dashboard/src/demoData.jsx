import {
  LuBookOpen,
  LuBuilding2,
  LuCalendarClock,
  LuClipboardList,
  LuDroplet,
  LuFolderOpen,
  LuGitBranch,
  LuGraduationCap,
  LuImage,
  LuLayoutDashboard,
  LuMail,
  LuMegaphone,
  LuGalleryHorizontal,
  LuGamepad2,
  LuMessagesSquare,
  LuNewspaper,
  LuUserCog,
  LuUsers,
} from "react-icons/lu";

// The side menu groups, in order.
export const menuGroups = ["Main", "Academics", "Campus life", "Admin"];

// "areas" are the functions (see Accounts) that open the page: one is
// enough. A page without areas is only for admins.
export const sideBarData = [
  {
    route: "/",
    areas: ["overview"],
    title: "Overview",
    group: "Main",
    Icon: LuLayoutDashboard,
  },
  {
    route: "/UI/faculty",
    areas: ["faculties"],
    title: "Faculties",
    group: "Academics",
    Icon: LuBuilding2,
  },
  {
    route: "/UI/batch",
    areas: ["batches"],
    title: "Batches",
    group: "Academics",
    Icon: LuGitBranch,
  },
  {
    route: "/UI/students",
    areas: ["students"],
    title: "Students",
    group: "Academics",
    Icon: LuUsers,
  },
  {
    route: "/UI/teachers",
    areas: ["teachers"],
    title: "Teachers",
    group: "Academics",
    Icon: LuGraduationCap,
  },
  {
    route: "/UI/courses",
    areas: ["courses", "marks"],
    title: "Courses",
    group: "Academics",
    Icon: LuBookOpen,
  },
  {
    route: "/UI/classes",
    areas: ["classes"],
    title: "Class routine",
    group: "Academics",
    Icon: LuCalendarClock,
  },
  {
    route: "/UI/examSchedules",
    areas: ["exams"],
    title: "Exam schedules",
    group: "Academics",
    Icon: LuClipboardList,
  },
  {
    route: "/UI/newsfeed",
    areas: ["newsfeed"],
    title: "Newsfeed",
    group: "Campus life",
    Icon: LuNewspaper,
  },
  {
    route: "/UI/noticeEvent",
    areas: ["notices"],
    title: "Notices & events",
    group: "Campus life",
    Icon: LuMegaphone,
  },
  {
    route: "/UI/homeSlider",
    areas: ["notices"],
    title: "Home slider",
    group: "Campus life",
    Icon: LuGalleryHorizontal,
  },
  {
    // Only the admin (no areas): how students use the games.
    route: "/UI/games",
    title: "Games",
    group: "Campus life",
    Icon: LuGamepad2,
  },
  {
    route: "/UI/gallery",
    areas: ["gallery"],
    title: "Gallery",
    group: "Campus life",
    Icon: LuImage,
  },
  {
    route: "/UI/studentChat",
    areas: ["chat"],
    title: "Student chat",
    group: "Campus life",
    Icon: LuMessagesSquare,
  },
  {
    route: "/UI/bloodBank",
    areas: ["blood"],
    title: "Blood bank",
    group: "Campus life",
    Icon: LuDroplet,
  },
  {
    route: "/UI/notifications",
    areas: ["inbox"],
    title: "Messages",
    group: "Admin",
    Icon: LuMail,
  },
  {
    route: "/UI/media",
    title: "Media",
    group: "Admin",
    Icon: LuFolderOpen,
  },
  {
    route: "/UI/accounts",
    title: "Accounts",
    group: "Admin",
    Icon: LuUserCog,
  },
];

// The title shown in the top bar for a page.
export const pageTitle = (path) => {
  const page = sideBarData.find((item) => item.route === path);
  if (page) return page.title;
  if (path === "/UI/profile") return "Profile";
  if (path === "/UI/teacherForm") return "Add teacher";
  if (path.includes("/coursesForm/")) return "Course form";
  return "Dashboard";
};
