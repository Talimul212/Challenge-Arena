/* eslint-disable react/prop-types */
import Checks from "../../Common/Checks";
import { SEMESTERS } from "../../../helpers/routine";

const nameOf = ({ courseCode, courseName }) =>
  courseCode ? `${courseCode} - ${courseName}` : "";

// The exams of one day. courses: the courses of the department.
const ExamRows = ({ value = [], onChange, courses }) => {
  const set = (index, change) =>
    onChange(
      value.map((row, i) => (i === index ? { ...row, ...change } : row))
    );

  return (
    <div>
      {value.map((row, index) => {
        // An exam from an old routine stays until it is changed.
        const choices = new Map([row, ...courses].map((c) => [nameOf(c), c]));
        choices.delete("");
        return (
          <div key={index} className="border-b-[1px] border-gray-400 mb-3">
            <div className="flex items-center gap-3">
              <select
                aria-label="Course"
                className="focus:outline-none w-full bg-transparent"
                required
                value={nameOf(row)}
                onChange={(e) => {
                  const course = choices.get(e.target.value);
                  set(index, {
                    courseCode: course.courseCode,
                    courseName: course.courseName,
                  });
                }}
              >
                <option value="" disabled>
                  Course
                </option>
                {[...choices.keys()].sort().map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
              <button
                type="button"
                title="Remove exam"
                className="text-[#d33]"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              >
                ✕
              </button>
            </div>
            <p className="text-gray-400 text-sm mt-2">Semester</p>
            <Checks
              options={SEMESTERS}
              value={row.semester}
              onChange={(semester) => set(index, { semester })}
            />
          </div>
        );
      })}
      <button
        type="button"
        className="text-[#00bf63] text-sm font-semibold"
        onClick={() =>
          onChange([...value, { courseCode: "", courseName: "", semester: [] }])
        }
      >
        + Add an exam
      </button>
      {!courses.length && (
        <p className="text-gray-400 text-sm">
          This department has no courses yet. Add them on the Courses page.
        </p>
      )}
    </div>
  );
};

export default ExamRows;
