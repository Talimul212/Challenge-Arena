import { useSelector } from "react-redux";
import { LuTrophy } from "react-icons/lu";
import { shortDept } from "../../../helpers/students";
import { SHEET } from "../../../helpers/ui";

const MEDAL = [
  "bg-amber-100 text-amber-800",
  "bg-slate-200 text-slate-700",
  "bg-orange-100 text-orange-800",
];

// The ten students with the best CGPA.
const ExamTopper = () => {
  const { totalUser } = useSelector((state) => state?.user);
  const rows = [...(totalUser || [])]
    .filter((student) => Number(student.cgpa) > 0)
    .sort((a, b) => Number(b.cgpa) - Number(a.cgpa))
    .slice(0, 10);

  return (
    <section
      aria-labelledby="h-toppers"
      className={`${SHEET} h-full overflow-hidden`}
    >
      <div className="flex items-center gap-3 p-5 pb-4">
        <span className="grid h-10 w-10 place-items-center rounded-2xl bg-amber-100 text-amber-800">
          <LuTrophy size={20} aria-hidden="true" />
        </span>
        <div>
          <h2
            id="h-toppers"
            className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
          >
            Top students
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">The 10 best CGPAs</p>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="px-5 pb-6 text-sm text-slate-500">No results yet.</p>
      ) : (
        <div className="px-3 pb-3">
          <table className="w-full table-fixed text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-600 [&>th]:bg-[#F3F6F4] [&>th:first-child]:rounded-l-full [&>th:last-child]:rounded-r-full">
                <th scope="col" className="w-14 px-5 py-2.5">
                  Rank
                </th>
                <th scope="col" className="px-3 py-2.5">
                  Student
                </th>
                <th scope="col" className="w-20 px-5 py-2.5 text-right">
                  CGPA
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((student, index) => (
                <tr
                  key={student._id}
                  className="border-b border-slate-900/5 last:border-0"
                >
                  <td className="px-5 py-2.5">
                    <span
                      className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${
                        MEDAL[index] || "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {index + 1}
                    </span>
                  </td>
                  <th scope="row" className="px-3 py-2.5 text-left font-normal">
                    <span className="block truncate font-bold text-[#0B1F14]">
                      {student.name}
                    </span>
                    <span
                      className="block truncate text-xs text-slate-600"
                      title={student.department}
                    >
                      {shortDept(student.department)} · ID {student.studentId}
                    </span>
                  </th>
                  <td className="px-5 py-2.5 text-right font-bold tabular-nums text-[#0B1F14]">
                    {Number(student.cgpa).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default ExamTopper;
