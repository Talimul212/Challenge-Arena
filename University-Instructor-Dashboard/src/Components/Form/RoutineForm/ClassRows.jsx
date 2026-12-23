/* eslint-disable react/prop-types */
import { LuX } from "react-icons/lu";
import { INPUT } from "../../../helpers/ui";
import Dropdown from "../../Common/Dropdown";

const Select = ({ label, options, value, onChange }) => (
  <Dropdown
    aria-label={label}
    className={INPUT}
    required
    value={value}
    onChange={(e) => onChange(e.target.value)}
  >
    <option value="" disabled>
      {label}
    </option>
    {/* Something from an old routine stays until it is changed. */}
    {[...new Set([...options, ...(value ? [value] : [])])].map((option) => (
      <option key={option}>{option}</option>
    ))}
  </Dropdown>
);

// The classes of one day. courses: the courses of the selected batch.
const ClassRows = ({ value = [], onChange, courses, teachers }) => {
  const set = (index, change) =>
    onChange(
      value.map((row, i) => (i === index ? { ...row, ...change } : row))
    );
  const setCourse = (index, courseName) => {
    const course = courses.find((item) => item.courseName === courseName);
    set(index, {
      courseName,
      instructor: course?.teacherName || value[index].instructor,
    });
  };
  // The next class starts when the last one ends.
  const add = () =>
    onChange([
      ...value,
      {
        start: value.at(-1)?.end || "",
        end: "",
        courseName: "",
        instructor: "",
      },
    ]);

  return (
    <div className="space-y-2">
      {value.map((row, index) => (
        <div
          key={index}
          className="grid gap-2 rounded-2xl bg-[#F7FAF8] p-2 ring-1 ring-slate-200/70 sm:grid-cols-[136px_136px_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center"
        >
          {["start", "end"].map((name) => (
            <input
              key={name}
              type="time"
              aria-label={name === "start" ? "Start time" : "End time"}
              className={`${INPUT} px-2`}
              required
              value={row[name]}
              onChange={(e) => set(index, { [name]: e.target.value })}
            />
          ))}
          <Select
            label="Course"
            options={courses.map((item) => item.courseName)}
            value={row.courseName}
            onChange={(courseName) => setCourse(index, courseName)}
          />
          <Select
            label="Teacher"
            options={teachers}
            value={row.instructor}
            onChange={(instructor) => set(index, { instructor })}
          />
          <button
            type="button"
            title="Remove class"
            aria-label="Remove class"
            className="grid h-10 w-10 place-items-center justify-self-end rounded-full text-slate-500 ring-1 ring-slate-200 hover:bg-red-50 hover:text-red-700"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            <LuX size={16} aria-hidden="true" />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="inline-flex items-center rounded-full px-1 text-sm font-semibold text-[#0F7A47] hover:underline"
        onClick={add}
      >
        + Add a class
      </button>
      {!courses.length && (
        <p className="text-sm text-slate-500">
          Select a batch that has courses. Courses are added on the Courses
          page.
        </p>
      )}
    </div>
  );
};

export default ClassRows;
