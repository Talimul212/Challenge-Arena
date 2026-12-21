/* eslint-disable react/prop-types */
const INPUT =
  "focus:outline-none border-b-[1px] mb-2 w-full border-gray-400 bg-transparent";

const Select = ({ label, options, value, onChange }) => (
  <select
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
  </select>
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
    <div>
      {value.map((row, index) => (
        <div key={index} className="flex items-center gap-3">
          {["start", "end"].map((name) => (
            <input
              key={name}
              type="time"
              aria-label={name === "start" ? "Start time" : "End time"}
              className={`${INPUT} max-w-[110px]`}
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
            className="text-[#d33]"
            onClick={() => onChange(value.filter((_, i) => i !== index))}
          >
            ✕
          </button>
        </div>
      ))}
      <button
        type="button"
        className="text-[#00bf63] text-sm font-semibold"
        onClick={add}
      >
        + Add a class
      </button>
      {!courses.length && (
        <p className="text-gray-400 text-sm">
          Select a batch that has courses. Courses are added on the Courses page.
        </p>
      )}
    </div>
  );
};

export default ClassRows;
