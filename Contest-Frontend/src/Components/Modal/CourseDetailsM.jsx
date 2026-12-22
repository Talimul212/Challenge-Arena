/* eslint-disable react/prop-types */
import Sheet from "../Common/Sheet";

export const Row = ({ label, children }) => (
  <p className="flex justify-between gap-4 py-3 border-b border-[#E3E9E6] last:border-0 text-[15px]">
    <span className="ui-muted">{label}</span>
    <span className="font-semibold text-right">{children}</span>
  </p>
);

const CourseDetailsM = ({ isOpen, handleClose, course }) => (
  <Sheet isOpen={isOpen} handleClose={handleClose} title={course.courseName}>
    <div className="rounded-2xl bg-[#F4F7F5] px-4">
      <Row label="Teacher">{course.teacherName}</Row>
      <Row label="Course code">{course.courseCode}</Row>
      <Row label="Credits">{course.credits}</Row>
      <Row label="Hours">{course.hours} hours (weekly 2 days)</Row>
    </div>
    {!!course.relatedBooks?.length && (
      <>
        <h3 className="text-[15px] font-bold mt-5 mb-2">Related books</h3>
        <div className="flex flex-col gap-2">
          {course.relatedBooks.map((book, i) => (
            <div key={i} className="rounded-2xl border border-[#E3E9E6] p-3">
              <p className="text-[15px] font-semibold">{book.title}</p>
              <p className="text-[13px] ui-muted">Authors: {book.author}</p>
            </div>
          ))}
        </div>
      </>
    )}
  </Sheet>
);

export default CourseDetailsM;
