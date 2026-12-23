/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { LuClipboardCheck, LuX } from "react-icons/lu";
import { send } from "../../../helpers/send";
import { useData } from "../../../hooks/useData";
import { BTN_DARK, BTN_GHOST } from "../../../helpers/ui";
import { can } from "../../../helpers/access";
import { useSession } from "../../../hooks/useSession";

const COLUMNS = {
  midtermMark: "Midterm",
  finalTermMark: "Final",
  teacherHandMark: "Class",
};
const MARKS = Object.keys(COLUMNS);
const isEmpty = (value) => value === undefined || value === "";
const INPUT =
  "h-9 w-16 rounded-xl border border-slate-200 bg-white text-center text-sm tabular-nums outline-none transition focus:border-[#00bf63] focus:ring-4 focus:ring-[#00bf63]/15 invalid:border-red-300 invalid:bg-red-50";

// The color of a grade: F is red, A grades green, the rest amber.
const gradeColor = (grade) =>
  !grade
    ? "text-slate-400"
    : grade === "F"
      ? "bg-red-50 text-red-700"
      : grade.startsWith("A")
        ? "bg-[#E3F6EB] text-[#0F6B40]"
        : "bg-amber-50 text-amber-800";

// The mark sheet of one course. The parent shows it only while it is open.
const MarksModal = ({ course, onClose }) => {
  const path = `/completeCourse/course/${course._id}`;
  const canEdit = can(useSession(), "marks", "edit");
  const { data, error } = useData(path);
  const [changes, setChanges] = useState({}); // { [student]: { midtermMark } }
  const [isSaving, setIsSaving] = useState(false);
  const isSending = useRef(false); // blocks a second tap while saving

  const rows = data?.students.map((row) => ({
    ...row,
    ...changes[row.student],
  }));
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
  const done = rows?.filter((row) => resultOf(row)).length || 0;
  const changed = Object.keys(changes).length;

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
    <div
      className="modal modal-open bg-[#0B1F14]/40"
      role="dialog"
      aria-modal="true"
      aria-label="Marks"
    >
      <div className="modal-box max-h-[90vh] max-w-5xl whitespace-normal rounded-[28px] bg-white p-0 text-left shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] ring-1 ring-slate-100">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-slate-100 bg-white px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47]">
              <LuClipboardCheck size={20} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold tracking-tight text-[#0B1F14]">
                Marks: {course.courseName} ({course.courseCode})
              </h3>
              {rows?.length > 0 && (
                <p className="text-xs text-slate-500">
                  {done} of {rows.length} students have all three marks
                  {changed > 0 && ` · ${changed} changed, not saved yet`}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            title="Close"
            aria-label="Close"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>
        {rows?.length > 0 && (
          <div
            role="progressbar"
            aria-label="Students with marks"
            aria-valuemin={0}
            aria-valuemax={rows.length}
            aria-valuenow={done}
            className="mx-6 mt-4 h-2 overflow-hidden rounded-full bg-[#EFF4F1]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#13A86F] to-[#0A6E46] transition-all duration-500"
              style={{ width: `${(done / rows.length) * 100}%` }}
            />
          </div>
        )}
        {!rows?.length ? (
          <p className="px-6 py-12 text-center text-sm text-slate-500">
            {error || (data ? "No students in this course yet" : "Loading...")}
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="px-6 pb-6 pt-4">
            <div className="overflow-x-auto rounded-2xl ring-1 ring-slate-200/70">
              <table className="w-full min-w-[760px] bg-white text-sm">
                <thead>
                  <tr className="bg-[#EFF4F1] text-left text-xs font-bold text-slate-600">
                    <th className="px-3 py-2.5">ID</th>
                    <th className="px-3 py-2.5">Name</th>
                    <th className="px-3 py-2.5">Batch</th>
                    <th className="px-3 py-2.5 text-center">Semester</th>
                    {MARKS.map((key) => (
                      <th key={key} className="px-3 py-2.5 text-center">
                        {COLUMNS[key]}{" "}
                        <span className="font-semibold text-slate-400">
                          /{data.limits[key]}
                        </span>
                      </th>
                    ))}
                    <th className="px-3 py-2.5 text-center">Total</th>
                    <th className="px-3 py-2.5 text-center">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const result = resultOf(row);
                    // All three marks, or none of them.
                    const isStarted = MARKS.some((key) => !isEmpty(row[key]));
                    return (
                      <tr
                        key={row.student}
                        className={`border-t border-slate-100 ${
                          changes[row.student] ? "bg-[#F6FBF8]" : ""
                        }`}
                      >
                        <td className="px-3 py-2 font-semibold tabular-nums text-slate-600">
                          {row.studentId}
                        </td>
                        <td className="px-3 py-2 font-semibold text-[#0B1F14]">
                          {row.name}
                        </td>
                        <td className="px-3 py-2 text-xs text-slate-500">
                          {row.batch}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <input
                            type="number"
                            aria-label={`Semester of ${row.name}`}
                            className={INPUT}
                            disabled={!canEdit}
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
                          <td key={key} className="px-3 py-2 text-center">
                            <input
                              type="number"
                              aria-label={`${COLUMNS[key]} of ${row.name}`}
                              className={INPUT}
                              disabled={!canEdit}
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
                        <td className="px-3 py-2 text-center font-bold tabular-nums text-[#0B1F14]">
                          {result?.total ?? "-"}
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span
                            className={`inline-block min-w-[2.25rem] rounded-full px-2 py-0.5 text-xs font-bold ${gradeColor(
                              result?.grade
                            )}`}
                          >
                            {result?.grade ?? "-"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              {canEdit
                ? "Students see their marks after you save. To remove the marks of a student, empty all three."
                : "You can see these marks. Ask an admin if you need to change them."}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button type="button" onClick={onClose} className={BTN_GHOST}>
                {canEdit ? "Cancel" : "Close"}
              </button>
              {canEdit && (
                <button
                  type="submit"
                  disabled={isSaving || !changed}
                  className={BTN_DARK}
                >
                  {isSaving
                    ? "Saving..."
                    : changed
                      ? `Save marks (${changed})`
                      : "Save marks"}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default MarksModal;
