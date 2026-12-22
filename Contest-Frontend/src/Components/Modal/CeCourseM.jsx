/* eslint-disable react/prop-types */
import Sheet from "../Common/Sheet";
import { Row } from "./CourseDetailsM";

const CeCourseM = ({ isOpen, handleClose, course }) => (
  <Sheet isOpen={isOpen} handleClose={handleClose} title={course.courseName}>
    <div className="flex items-center gap-4 rounded-2xl bg-[#0F7A47] text-white p-4 mb-3">
      <span className="text-[34px] font-bold leading-none">{course.cgpa}</span>
      <span>
        <span className="block text-[12px] font-semibold uppercase tracking-wide text-white/85">
          CGPA
        </span>
        <span className="block text-[18px] font-semibold">
          {course.cgpa} {course.cgpaPoint}
        </span>
      </span>
    </div>
    <div className="rounded-2xl bg-[#F4F7F5] px-4">
      <Row label="Teacher">{course.teacherName}</Row>
      <Row label="Course code">{course.courseCode}</Row>
      <Row label="Credits">{course.credits}</Row>
      <Row label="midterm Mark:">{course.midtermMark}</Row>
      <Row label="Final Exam Mark:">{course.finalTermMark}</Row>
      <Row label="Total Mark (with 20+):">{course.totalMark}</Row>
    </div>
  </Sheet>
);

export default CeCourseM;
