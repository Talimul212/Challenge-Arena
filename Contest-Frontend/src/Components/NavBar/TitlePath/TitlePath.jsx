import { useLocation } from "react-router-dom";
import bulb from "../../../assets/logo/bulb.png";

// The title in the top bar, one per page.
const titles = {
  "/buI/course": "Courses",
  "/buySell": "Buy & Sell",
  "/buI/classmate": "Classmates",
  "/buI/classes": "Classes",
  "/buI/completeCourse": "Completed courses",
  "/buI/teacher": "Course teachers",
  "/buI/examSchedules": "Exam schedules",
  "/buI/noticeEvent": "Notices & events",
  "/buI/notifications": "Notifications",
  "/buI/newsfeed": "Newsfeed",
  "/buI/messages": "Messages",
  "/buI/createPoll": "Create poll",
  "/buI/faculty": "Faculties",
  "/buI/schedules": "Schedules",
  "/buI/tuition": "Tuition",
  "/buI/cgpa": "CGPA calculator",
  "/buI/cgpaAnalyzer": "CGPA analyzer",
  "/buI/gellary": "Gallery",
  "/buI/about": "About us",
  "/buI/contact": "Contact us",
  "/buI/feedback": "Feedback",
  "/buI/privacyPolicy": "Privacy Policy",
  "/buI/termsConditions": "Terms & Conditions",
  "/buI/bloodBank": "Blood bank",
  "/buI/games": "Games",
  "/buI/news": "News",
};

const TitlePath = () => {
  const { pathname } = useLocation();

  if (pathname === "/") {
    return (
      <>
        <h1 className="hidden min-[769px]:block text-[22px] font-bold tracking-tight">
          Home
        </h1>
        <div className="flex items-center gap-2 min-w-0 min-[769px]:hidden">
          <img
            src={bulb}
            alt=""
            className="w-9 h-9 rounded-lg object-cover shrink-0"
          />
          {/* Two short lines, so the name is never cut off. */}
          <span className="flex flex-col text-[14px] font-bold leading-[17px] tracking-tight">
            <span className="text-[#00703B]">University</span>
            <span>Instructor</span>
          </span>
        </div>
      </>
    );
  }
  const title = titles[pathname];
  if (!title) return null;
  return (
    <h1 className="text-lg font-bold tracking-tight truncate min-w-0 min-[769px]:text-[22px]">
      {title}
    </h1>
  );
};

export default TitlePath;
