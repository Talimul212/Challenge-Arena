/* eslint-disable react/prop-types */
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { LuArrowUpRight } from "react-icons/lu";
import { useMyFaculty } from "../../../hooks/useMyFaculty";
import { useCountUp } from "../../../hooks/useCountUp";
import { ACCENT, CARD, shortDept } from "../../../helpers/students";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const isNew = (item) =>
  item?.createdAt && Date.now() - new Date(item.createdAt) < 30 * 86400000;

const Count = ({ value }) => {
  const shown = useCountUp(value);
  return typeof value === "number" ? shown : "–";
};

// The four total cards at the top of the overview. The first one stands out.
const HomeCard = () => {
  const { totalUser, isLoading } = useSelector((state) => state?.user);
  const { data: teachers } = useSelector((state) => state?.teachersList);
  const faculties = useMyFaculty();

  if (isLoading && !totalUser) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className={`${CARD} h-[150px] animate-pulse`} />
        ))}
      </div>
    );
  }

  const totalBatches =
    faculties?.reduce((sum, item) => sum + (item.batchlist?.length || 0), 0) ||
    0;
  const newStudents = totalUser?.filter(isNew).length || 0;
  const newTeachers = teachers?.filter(isNew).length || 0;
  const byDept = (totalUser || []).reduce((acc, student) => {
    acc[student.department] = (acc[student.department] || 0) + 1;
    return acc;
  }, {});
  const biggest = Object.entries(byDept).sort((a, b) => b[1] - a[1])[0];

  const cards = [
    {
      label: "Total Students",
      value: totalUser?.length,
      chip: `+${newStudents}`,
      note: "joined in 30 days",
      to: "/UI/students",
      accent: true,
    },
    {
      label: "Total Teachers",
      value: teachers?.length,
      chip: `+${newTeachers}`,
      note: "added in 30 days",
      to: "/UI/teachers",
    },
    {
      label: "Total Batches",
      value: totalBatches,
      chip: plural(faculties?.length || 0, "faculty", "faculties"),
      note: "hold them",
      to: "/UI/batch",
    },
    {
      label: "Total Faculties",
      value: faculties?.length,
      chip: biggest ? shortDept(biggest[0]) : "–",
      note: biggest ? "has the most students" : "no students yet",
      to: "/UI/faculty",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map(({ label, value, chip, note, to, accent }) => (
        <Link
          key={label}
          to={to}
          className={`${
            accent ? ACCENT : CARD
          } group relative block overflow-hidden p-4 transition sm:p-5 motion-safe:hover:-translate-y-1 hover:shadow-[0_20px_40px_-18px_rgba(16,40,28,0.45)]`}
        >
          {accent && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/15 blur-2xl"
            />
          )}
          <div className="relative flex items-start justify-between gap-2">
            <p
              className={`text-[13px] font-semibold sm:text-sm ${
                accent ? "text-white/95" : "text-slate-700"
              }`}
            >
              {label}
            </p>
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition duration-300 group-hover:rotate-45 ${
                accent
                  ? "bg-white/20 text-white ring-1 ring-white/30"
                  : "bg-white text-[#0B1F14] ring-1 ring-slate-900/5 group-hover:bg-[#0B1F14] group-hover:text-white"
              }`}
            >
              <LuArrowUpRight size={16} aria-hidden="true" />
            </span>
          </div>
          <p
            className={`relative mt-3 text-[30px] font-bold leading-none tracking-tight tabular-nums sm:text-[38px] ${
              accent ? "text-white" : "text-[#0B1F14]"
            }`}
          >
            <Count value={value} />
          </p>
          <p
            className={`relative mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${
              accent ? "text-white/90" : "text-slate-600"
            }`}
          >
            <span
              className={`rounded-md px-1.5 py-0.5 font-bold ${
                accent
                  ? "bg-white/20 text-white"
                  : "bg-[#DDF5E7] text-[#0B6B42]"
              }`}
            >
              {chip}
            </span>
            {note}
          </p>
        </Link>
      ))}
    </div>
  );
};

export default HomeCard;
