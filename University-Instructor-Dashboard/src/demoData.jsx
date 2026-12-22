import { MdOutlineViewCompactAlt } from "react-icons/md";
import { FaCodeBranch } from "react-icons/fa6";
import { LiaChalkboardTeacherSolid } from "react-icons/lia";
import { SiGoogleclassroom } from "react-icons/si";
import { MdOutlineGroups } from "react-icons/md";
import { PiNewspaperClipping } from "react-icons/pi";
import { IoMdNotifications } from "react-icons/io";
import { PiExamFill } from "react-icons/pi";
import { MdOutlineEvent } from "react-icons/md";
import { LiaDatabaseSolid } from "react-icons/lia";
import { IoIosImages } from "react-icons/io";
import { MdOutlineManageAccounts } from "react-icons/md";
import { MdBloodtype } from "react-icons/md";
// "roles" says who sees the page in the menu and can open it.
export const sideBarData = [
  {
    id: 1,
    route: "/",
    roles: ["admin", "staff"],
    title: "Over view",
    icon: <MdOutlineViewCompactAlt size={24} />,
  },
  {
    id: 5,
    route: "/UI/faculty",
    roles: ["admin", "staff"],
    title: "Faculty",
    icon: <MdOutlineGroups size={24} />,
  },
  {
    id: 2,
    route: "/UI/batch",
    roles: ["admin", "staff"],
    title: "Batch",
    icon: <FaCodeBranch size={24} />,
  },
  {
    id: 3,
    route: "/UI/teachers",
    roles: ["admin", "staff"],
    title: "Teachers",
    icon: <LiaChalkboardTeacherSolid size={24} />,
  },
  {
    id: 4,
    route: "/UI/courses",
    roles: ["admin", "staff", "teacher"],
    title: "Courses",
    icon: <LiaDatabaseSolid size={24} />,
  },
  {
    id: 5,
    route: "/UI/classes",
    roles: ["admin", "staff", "teacher"],
    title: "Classes Routine",
    icon: <SiGoogleclassroom size={24} />,
  },
  {
    id: 6,
    route: "/UI/newsfeed",
    roles: ["admin", "staff", "teacher"],
    title: "Newsfeed",
    icon: <PiNewspaperClipping size={24} />,
  },
  {
    id: 7,
    route: "/UI/notifications",
    roles: ["admin"],
    title: "Notifications",
    icon: <IoMdNotifications size={24} />,
  },
  {
    id: 6,
    route: "/UI/examSchedules",
    roles: ["admin", "staff", "teacher"],
    title: "Exam Schedules ",
    icon: <PiExamFill size={24} />,
  },
  {
    id: 8,
    route: "/UI/gallery",
    roles: ["admin", "staff", "teacher"],
    title: "Gallery",
    icon: <IoIosImages size={24} />,
  },
  {
    id: 9,
    route: "/UI/noticeEvent",
    roles: ["admin", "staff", "teacher"],
    title: "Notice & Event",
    icon: <MdOutlineEvent size={24} />,
  },
  {
    id: 11,
    route: "/UI/bloodBank",
    roles: ["admin", "staff"],
    title: "Blood Bank",
    icon: <MdBloodtype size={24} />,
  },
  {
    id: 10,
    route: "/UI/accounts",
    roles: ["admin"],
    title: "Accounts",
    icon: <MdOutlineManageAccounts size={24} />,
  },
];
