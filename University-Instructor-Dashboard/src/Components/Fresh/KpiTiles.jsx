/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import {
  LuBookOpen,
  LuGitBranch,
  LuGraduationCap,
  LuTrendingDown,
  LuTrendingUp,
  LuUsers,
} from "react-icons/lu";
import { useCountUp } from "../../hooks/useCountUp";
import { RANGES, totalsOf } from "../../helpers/periods";
import { SHEET } from "../../helpers/ui";

const Count = ({ value }) => {
  const shown = useCountUp(value);
  return typeof value === "number" ? shown : "–";
};

// "+3 this week" with an arrow; green when more came than last time.
const Change = ({ items, range }) => {
  const { now, before } = totalsOf(items, range);
  const isUp = now >= before;
  return (
    <span
      title={`${before} ${RANGES[range].before.toLowerCase()}`}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
        now === 0 && before === 0
          ? "bg-slate-100 text-slate-500"
          : isUp
            ? "bg-[#E3F6EB] text-[#0F6B40]"
            : "bg-red-50 text-red-700"
      }`}
    >
      {isUp ? (
        <LuTrendingUp size={12} aria-hidden="true" />
      ) : (
        <LuTrendingDown size={12} aria-hidden="true" />
      )}
      +{now} {RANGES[range].now.toLowerCase()}
    </span>
  );
};

// The four totals on top of the overview.
const KpiTiles = ({ students, teachers, courses, faculties, range }) => {
  const batches =
    faculties?.reduce((sum, item) => sum + (item.batchlist?.length || 0), 0) ??
    undefined;
  const tiles = [
    {
      label: "Total Students",
      value: students?.length,
      to: "/UI/students",
      Icon: LuUsers,
      tone: "bg-[#E3F6EB] text-[#17803F]",
      extra: <Change items={students || []} range={range} />,
    },
    {
      label: "Teachers",
      value: teachers?.length,
      to: "/UI/teachers",
      Icon: LuGraduationCap,
      tone: "bg-[#EDE9FE] text-[#6D4FD8]",
      extra: <Change items={teachers || []} range={range} />,
    },
    {
      label: "Courses",
      value: courses?.length,
      to: "/UI/courses",
      Icon: LuBookOpen,
      tone: "bg-[#E4F0FB] text-[#1F5F99]",
      extra: (
        <span className="text-[11px] font-semibold text-slate-500">
          {courses?.reduce(
            (sum, item) => sum + (Number(item.credits) || 0),
            0
          ) || 0}{" "}
          credits in all
        </span>
      ),
    },
    {
      label: "Batches",
      value: batches,
      to: "/UI/batch",
      Icon: LuGitBranch,
      tone: "bg-[#FDF1E3] text-[#B45309]",
      extra: (
        <span className="text-[11px] font-semibold text-slate-500">
          in {faculties?.length || 0} faculties
        </span>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {tiles.map(({ label, value, to, Icon, tone, extra }) => (
        <Link
          key={label}
          to={to}
          className={`${SHEET} group flex flex-col gap-3 p-4 transition hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-20px_rgba(16,40,28,0.4)] sm:p-5`}
        >
          <span className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold text-slate-600">
              {label}
            </span>
            <span
              aria-hidden="true"
              className={`grid h-9 w-9 place-items-center rounded-xl ${tone}`}
            >
              <Icon size={18} />
            </span>
          </span>
          <span className="text-[28px] font-extrabold leading-none tracking-tight text-[#0B1F14]">
            <Count value={value} />
          </span>
          <span>{extra}</span>
        </Link>
      ))}
    </div>
  );
};

export default KpiTiles;
