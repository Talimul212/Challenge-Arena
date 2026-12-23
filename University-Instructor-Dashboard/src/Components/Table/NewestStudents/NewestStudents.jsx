import { useSelector } from "react-redux";
import { LuPlus } from "react-icons/lu";
import StudentAvatar from "../../Common/StudentAvatar";
import { CardHead, PillLink } from "../../Home/parts";
import { shortDept } from "../../../helpers/students";
import { SHEET } from "../../../helpers/ui";

const joined = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

// What the student still has to add in the app.
const statusOf = (student) => {
  const photo = !!student?.photoURL?.filename;
  const gender = !!student?.gender;
  if (photo && gender) return { text: "Profile full", dot: "bg-emerald-500" };
  if (!photo && !gender) return { text: "Just joined", dot: "bg-sky-500" };
  return {
    text: photo ? "No gender yet" : "No photo yet",
    dot: "bg-amber-500",
  };
};

// The five students who joined last, on the overview.
const NewestStudents = () => {
  const { totalUser } = useSelector((state) => state?.user);
  const rows = [...(totalUser || [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <section
      aria-labelledby="h-newest"
      className={`${SHEET} flex h-full flex-col overflow-hidden`}
    >
      <div className="p-5 pb-3">
        <CardHead
          id="h-newest"
          title="Newest students"
          note="The last 5 who joined"
        >
          <div className="flex gap-2">
            <PillLink to="/UI/students?add=1" Icon={LuPlus}>
              Add student
            </PillLink>
            <PillLink to="/UI/students">See all students</PillLink>
          </div>
        </CardHead>
      </div>
      {!totalUser ? (
        <div className="mx-5 mb-5 h-48 animate-pulse rounded-2xl bg-slate-100" />
      ) : rows.length === 0 ? (
        <p className="px-5 pb-6 text-sm text-slate-600">No students yet.</p>
      ) : (
        <div className="overflow-x-auto px-3 pb-3">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-slate-600">
                <th
                  scope="col"
                  className="rounded-l-full bg-[#F3F6F4] px-3 py-2.5"
                >
                  Student
                </th>
                <th scope="col" className="bg-[#F3F6F4] px-3 py-2.5">
                  Department
                </th>
                <th scope="col" className="bg-[#F3F6F4] px-3 py-2.5">
                  Joined
                </th>
                <th
                  scope="col"
                  className="rounded-r-full bg-[#F3F6F4] px-3 py-2.5"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((student) => {
                const status = statusOf(student);
                return (
                  <tr
                    key={student._id}
                    className="border-b border-slate-900/5 last:border-0"
                  >
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-3">
                        <StudentAvatar
                          student={student}
                          className="h-9 w-9 text-sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-bold text-[#0B1F14]">
                            {student.name}
                          </p>
                          <p className="truncate text-xs text-slate-600">
                            ID {student.studentId} · {student.batch}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-medium text-slate-700">
                      {shortDept(student.department)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                      {joined(student.createdAt)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5">
                      <span className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                        <span
                          aria-hidden="true"
                          className={`h-2 w-2 rounded-full ${status.dot}`}
                        />
                        {status.text}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default NewestStudents;
