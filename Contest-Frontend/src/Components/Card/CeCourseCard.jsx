/* eslint-disable react/prop-types */
import { useState } from "react";
import { LuChevronRight } from "react-icons/lu";
import CeCourseM from "../Modal/CeCourseM";

// Colors of a grade: A green, B blue, C and D amber, F red.
const lookOf = (grade = "") => {
  if (grade === "F") return ["😕", "bg-[#FDECEC] text-[#B42318]"];
  if (grade.startsWith("A")) {
    return [grade === "A+" ? "🏅" : "🌟", "bg-[#E7F8EF] text-[#00703B]"];
  }
  if (grade.startsWith("B")) return ["👍", "bg-[#E8F5FF] text-[#0A6AA8]"];
  return ["🙂", "bg-[#FFF1DB] text-[#9A5B00]"];
};

const CeCourseCard = ({ course }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [emoji, color] = lookOf(course.cgpa);
  return (
    <li className="list-none">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={`${course.courseName}: result`}
        className="w-full text-left ui-card !p-3.5 flex items-center gap-3 active:scale-[0.99] duration-150"
      >
        <span
          className={`w-12 h-12 shrink-0 rounded-2xl flex flex-col items-center justify-center leading-none ${color}`}
        >
          <span className="text-[17px] font-bold">{course.cgpa}</span>
          <span className="text-[10px] font-semibold mt-0.5">
            {Number(course.cgpaPoint ?? 0).toFixed(2)}
          </span>
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-semibold leading-5">
            {course.courseName}
          </span>
          <span className="block text-[13px] ui-muted truncate mt-0.5">
            {course.teacherName}
            {course.type ? ` · ${course.type}` : ""}
            {course.credits ? ` · ${course.credits} credits` : ""}
          </span>
        </span>
        <span className="text-[22px] shrink-0" aria-hidden="true">
          {emoji}
        </span>
        <LuChevronRight
          size={20}
          className="text-[#5B6B63] shrink-0"
          aria-hidden="true"
        />
      </button>

      <CeCourseM
        course={course}
        handleClose={() => setIsOpen(false)}
        isOpen={isOpen}
      />
    </li>
  );
};

export default CeCourseCard;
