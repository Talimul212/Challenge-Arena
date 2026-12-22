/* eslint-disable react/prop-types */
import { useState } from "react";
import { LuChevronRight } from "react-icons/lu";
import CourseDetailsM from "../Modal/CourseDetailsM";

const CourseCard = ({ course }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isLab = course.type === "Lab";

  return (
    <li className="list-none">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`${course.courseName}: details`}
        className="relative w-full text-left ui-card !p-3.5 flex items-center gap-3 active:scale-[0.99] duration-150"
      >
        <span
          className={`absolute left-0 top-4 bottom-4 w-1 rounded-r-full ${
            isLab ? "bg-[#2E8BD8]" : "bg-[#1FB36B]"
          }`}
          aria-hidden="true"
        />
        <span
          className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center text-[22px] ${
            isLab ? "bg-[#E8F5FF]" : "bg-[#E7F8EF]"
          }`}
          aria-hidden="true"
        >
          {isLab ? "🧪" : "📘"}
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-semibold leading-5">
            {course.courseName}
          </span>
          <span className="block text-[13px] ui-muted truncate mt-0.5">
            👩‍🏫 {course.teacherName}
          </span>
          <span className="flex flex-wrap gap-1.5 mt-1.5">
            {course.courseCode && (
              <span className="text-[11px] font-semibold text-[#2B3A33] bg-[#F0F2F1] rounded-full px-2 py-0.5">
                {course.courseCode}
              </span>
            )}
            {course.type && (
              <span
                className={`text-[11px] font-semibold rounded-full px-2 py-0.5 ${
                  isLab
                    ? "bg-[#E8F5FF] text-[#0A6AA8]"
                    : "bg-[#E7F8EF] text-[#00703B]"
                }`}
              >
                {course.type}
              </span>
            )}
            {course.credits > 0 && (
              <span className="text-[11px] font-semibold text-[#9A5B00] bg-[#FFF1DB] rounded-full px-2 py-0.5">
                ⭐ {course.credits} credit{course.credits === 1 ? "" : "s"}
              </span>
            )}
          </span>
        </span>
        <LuChevronRight
          size={20}
          className="text-[#5B6B63] shrink-0"
          aria-hidden="true"
        />
      </button>

      <CourseDetailsM
        course={course}
        handleClose={() => setIsOpen(false)}
        isOpen={isOpen}
      />
    </li>
  );
};

export default CourseCard;
