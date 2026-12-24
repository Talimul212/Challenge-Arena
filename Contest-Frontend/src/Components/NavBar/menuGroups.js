// The pages of the app, in groups: the phone's side menu and the desktop
// sidebar use the same list.
import {
  LuBookOpen,
  LuBuilding2,
  LuCalculator,
  LuCalendarDays,
  LuClipboardList,
  LuDroplet,
  LuFileText,
  LuGamepad2,
  LuGlobe,
  LuGraduationCap,
  LuHome,
  LuInfo,
  LuLineChart,
  LuMail,
  LuStar,
  LuMessageSquare,
  LuNewspaper,
  LuShieldCheck,
  LuShoppingCart,
  LuUsers,
} from "react-icons/lu";

export const MENU_GROUPS = [
  {
    items: [
      { to: "/", title: "Home", Icon: LuHome },
      { to: "/buI/newsfeed", title: "Newsfeed", Icon: LuNewspaper },
      { to: "/buI/messages", title: "Messages", Icon: LuMessageSquare },
      { to: "/buI/classmate", title: "Classmates", Icon: LuUsers },
    ],
  },
  {
    title: "Campus life",
    items: [
      { to: "/buI/tuition", title: "Tuition", Icon: LuGraduationCap },
      { to: "/buI/bloodBank", title: "Blood bank", Icon: LuDroplet },
      { to: "/buySell", title: "Buy & Sell", Icon: LuShoppingCart },
      { to: "/buI/games", title: "Games", Icon: LuGamepad2 },
      { to: "/buI/news", title: "News", Icon: LuGlobe },
    ],
  },
  {
    title: "Study",
    items: [
      { to: "/buI/course", title: "Courses", Icon: LuBookOpen },
      { to: "/buI/examSchedules", title: "Exams", Icon: LuClipboardList },
      { to: "/buI/classes", title: "Class routine", Icon: LuCalendarDays },
      { to: "/buI/faculty", title: "Faculty", Icon: LuBuilding2 },
      { to: "/buI/cgpa", title: "CGPA calculator", Icon: LuCalculator },
      { to: "/buI/cgpaAnalyzer", title: "CGPA analyzer", Icon: LuLineChart },
    ],
  },
  {
    title: "Help",
    items: [
      { to: "/buI/feedback", title: "Feedback", Icon: LuStar },
      { to: "/buI/contact", title: "Contact us", Icon: LuMail },
      {
        to: "/buI/privacyPolicy",
        title: "Privacy policy",
        Icon: LuShieldCheck,
      },
      { to: "/buI/termsConditions", title: "Terms", Icon: LuFileText },
      { to: "/buI/about", title: "About", Icon: LuInfo },
    ],
  },
];
