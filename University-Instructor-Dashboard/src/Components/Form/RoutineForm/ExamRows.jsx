/* eslint-disable react/prop-types */
import { LuX } from "react-icons/lu";
import Checks from "../../Common/Checks";
import { SEMESTERS } from "../../../helpers/routine";
import { INPUT } from "../../../helpers/ui";
import Dropdown from "../../Common/Dropdown";

const nameOf = ({ courseCode, courseName }) =>
  courseCode ? `${courseCode} - ${courseName}` : "";

// The exams of one day. courses: the courses of the department.
const ExamRows = ({ value = [], onChange, courses }) => {
  const set = (index, change) =>
    onChange(
      value.map((row, i) => (i === index ? { ...row, ...change } : row))
    );

  return (
    <div className="space-y-2">
      {value.map((row, index) => {
        // An exam from an old routine stays until it is changed.
        const choices = new Map([row, ...courses].map((c) => [nameOf(c), c]));
        choices.delete("");
        return (
          <div
            key={index}
            className="rounded-2xl bg-[#F7FAF8] p-3 ring-1 ring-slate-200/70"
          >
            <div className="flex items-center gap-2">
              <Dropdown
                aria-label="Course"
                className={INPUT}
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
              </Dropdown>
              <button
                type="button"
                title="Remove exam"
                aria-label="Remove exam"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-slate-500 ring-1 ring-slate-200 hover:bg-red-50 hover:text-red-700"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              >
                <LuX size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-xs font-semibold text-slate-600">
              Semester
            </p>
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
        className="inline-flex items-center rounded-full px-1 text-sm font-semibold text-[#0F7A47] hover:underline"
        onClick={() =>
          onChange([...value, { courseCode: "", courseName: "", semester: [] }])
        }
      >
        + Add an exam
      </button>
      {!courses.length && (
        <p className="text-sm text-slate-500">
          This department has no courses yet. Add them on the Courses page.
        </p>
      )}
    </div>
  );
};

export default ExamRows;
