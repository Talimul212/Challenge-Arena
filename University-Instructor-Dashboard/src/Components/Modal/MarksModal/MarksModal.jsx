/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { send } from "../../../helpers/send";
import { useData } from "../../../hooks/useData";

const COLUMNS = {
  midtermMark: "Midterm",
  finalTermMark: "Final",
  teacherHandMark: "Class",
};
const MARKS = Object.keys(COLUMNS);
const isEmpty = (value) => value === undefined || value === "";
const INPUT =
  "focus:outline-none border-b-[1px] w-16 text-center border-gray-400 bg-transparent";

// The mark sheet of one course. The parent shows it only while it is open.
const MarksModal = ({ course, onClose }) => {
  const path = `/completeCourse/course/${course._id}`;
  const { data, error } = useData(path);
  const [changes, setChanges] = useState({}); // { [student]: { midtermMark } }
  const [isSaving, setIsSaving] = useState(false);
  const isSending = useRef(false); // blocks a second tap while saving

  const rows = data?.students.map((row) => ({ ...row, ...changes[row.student] }));
  const set = (student, name, value) =>
    setChanges((old) => ({
      ...old,
      [student]: { ...old[student], [name]: value },
    }));

  // The total and the grade while typing. The server counts them again.
  const resultOf = (row) => {
    if (MARKS.some((key) => isEmpty(row[key]))) return null;
    const total = MARKS.reduce((sum, key) => sum + Number(row[key]), 0);
    const mark = Math.round(total * 100) / 100;
    const grade = data.grades.find((item) => mark >= item.from);
    return { total: mark, grade: grade?.cgpa };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    setIsSaving(true);
    const marks = rows
      .filter((row) => changes[row.student])
      .map((row) => ({
        student: row.student,
        semester: row.semester,
        ...Object.fromEntries(MARKS.map((key) => [key, row[key]])),
      }));
    const isSaved = await send("put", path, { marks });
    isSending.current = false;
    if (isSaved) onClose();
    else setIsSaving(false);
  };

  return (
    <div className="modal modal-open" role="dialog" aria-label="Marks">
      <div className="modal-box max-w-4xl text-left whitespace-normal">
        <button
          type="button"
          title="Close"
          onClick={onClose}
          className="bg-[#00bf63] hover:text-black text-white rounded-full text-sm w-5 absolute right-2 top-2"
        >
          ✕
        </button>
        <h3 className="font-bold text-lg mb-4">
          Marks: {course.courseName} ({course.courseCode})
        </h3>
        {!rows?.length ? (
          <p className="p-6 text-center text-gray-400">
            {error || (data ? "No students in this course yet" : "Loading...")}
          </p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-[#00bf63] text-sm text-left">
                    <th className="p-2">S.ID</th>
                    <th className="p-2">Name</th>
                    <th className="p-2">Batch</th>
                    <th className="p-2 text-center">Semester</th>
                    {MARKS.map((key) => (
                      <th key={key} className="p-2 text-center">
                        {COLUMNS[key]} ({data.limits[key]})
                      </th>
                    ))}
                    <th className="p-2 text-center">Total</th>
                    <th className="p-2 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const result = resultOf(row);
                    // All three marks, or none of them.
                    const isStarted = MARKS.some((key) => !isEmpty(row[key]));
                    return (
                      <tr key={row.student} className="border-t-[1px]">
                        <td className="p-2">{row.studentId}</td>
                        <td className="p-2">{row.name}</td>
                        <td className="p-2 text-sm">{row.batch}</td>
                        <td className="p-2 text-center">
                          <input
                            type="number"
                            aria-label={`Semester of ${row.name}`}
                            className={INPUT}
                            min={1}
                            max={12}
                            required={isStarted}
                            value={row.semester ?? ""}
                            onChange={(e) =>
                              set(row.student, "semester", e.target.value)
                            }
                          />
                        </td>
                        {MARKS.map((key) => (
                          <td key={key} className="p-2 text-center">
                            <input
                              type="number"
                              aria-label={`${COLUMNS[key]} of ${row.name}`}
                              className={INPUT}
                              min={0}
                              max={data.limits[key]}
                              step="any"
                              required={isStarted}
                              value={row[key] ?? ""}
                              onChange={(e) =>
                                set(row.student, key, e.target.value)
                              }
                            />
                          </td>
                        ))}
                        <td className="p-2 text-center font-semibold">
                          {result?.total ?? "-"}
                        </td>
                        <td className="p-2 text-center font-semibold text-[#38b6ff]">
                          {result?.grade ?? "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-gray-400 text-sm mt-3">
              Students see their marks after you save. To remove the marks of a
              student, empty all three.
            </p>
            <button
              type="submit"
              disabled={isSaving || !Object.keys(changes).length}
              className="bg-[#00bf63] disabled:bg-gray-400 mt-2 text-white font-semibold px-5 py-1 rounded shadow-lg"
            >
              {isSaving ? "Saving..." : "SAVE"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default MarksModal;
