/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link } from "react-router-dom";
import { LuArrowDown, LuArrowUp } from "react-icons/lu";
import { facultyShort } from "../../helpers/students";
import { SHEET } from "../../helpers/ui";

const COLUMNS = [
  { key: "name", label: "Faculty" },
  { key: "batches", label: "Batches" },
  { key: "students", label: "Students" },
  { key: "courses", label: "Courses" },
];

// Each faculty with its batches, students and courses. A click on a column
// name sorts by it; the faculty with the most students is green.
const FacultyTable = ({ faculties, students, courses }) => {
  const [sort, setSort] = useState({ key: "students", up: false });
  const rows = (faculties || []).map((item) => ({
    id: item._id,
    full: item.facultyName,
    name: facultyShort(item.facultyName),
    batches: item.batchlist?.length || 0,
    students: (students || []).filter((s) => s.department === item.facultyName)
      .length,
    courses: (courses || []).filter((c) => c.department === item.facultyName)
      .length,
  }));
  const top = Math.max(0, ...rows.map((row) => row.students));
  rows.sort((a, b) => {
    const x = a[sort.key];
    const y = b[sort.key];
    const order = typeof x === "string" ? x.localeCompare(y) : x - y;
    return sort.up ? order : -order;
  });
  const sortBy = (key) =>
    setSort((old) => ({ key, up: old.key === key ? !old.up : key === "name" }));

  return (
    <section aria-labelledby="h-faculty-table" className={`${SHEET} p-5`}>
      <div className="flex items-center justify-between gap-2">
        <h3 id="h-faculty-table" className="text-base font-bold text-[#0B1F14]">
          Faculties
        </h3>
        <Link
          to="/UI/faculty"
          className="text-xs font-semibold text-[#17803F] hover:underline"
        >
          See all
        </Link>
      </div>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-slate-500">
              {COLUMNS.map(({ key, label }) => (
                <th
                  key={key}
                  scope="col"
                  aria-sort={
                    sort.key === key
                      ? sort.up
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className={`pb-2 font-semibold ${key === "name" ? "" : "text-right"}`}
                >
                  <button
                    type="button"
                    onClick={() => sortBy(key)}
                    className={`inline-flex items-center gap-1 hover:text-[#0B1F14] ${
                      sort.key === key ? "text-[#0B1F14]" : ""
                    }`}
                  >
                    {label}
                    {sort.key === key &&
                      (sort.up ? (
                        <LuArrowUp size={12} aria-hidden="true" />
                      ) : (
                        <LuArrowDown size={12} aria-hidden="true" />
                      ))}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isTop = top > 0 && row.students === top;
              return (
                <tr
                  key={row.id}
                  className={`[&>td:first-child]:rounded-l-xl [&>td:last-child]:rounded-r-xl ${
                    isTop ? "bg-[#E8F6EC]" : "hover:bg-slate-50"
                  }`}
                >
                  <td className="px-2 py-2.5 font-semibold text-[#0B1F14]">
                    <span title={row.full}>{row.name}</span>
                  </td>
                  <td className="px-2 py-2.5 text-right tabular-nums text-slate-700">
                    {row.batches}
                  </td>
                  <td className="px-2 py-2.5 text-right font-bold tabular-nums text-[#0B1F14]">
                    {row.students}
                  </td>
                  <td className="px-2 py-2.5 text-right tabular-nums text-slate-700">
                    {row.courses}
                  </td>
                </tr>
              );
            })}
            {!rows.length && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-slate-400">
                  No faculties yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default FacultyTable;
