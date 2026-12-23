/* eslint-disable react/prop-types */
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { LuArrowUpRight } from "react-icons/lu";
import ChartTip from "./ChartTip";
import { useCountUp } from "../../hooks/useCountUp";
import { growthOf, totalsOf } from "../../helpers/periods";
import { hasFullProfile } from "../../helpers/students";

// The big green card: all students, and how the number grew month by month.
const StudentsHero = ({ students }) => {
  const list = students || [];
  const total = useCountUp(list.length);
  const rows = useMemo(() => growthOf(list, 12), [list]);
  const month = totalsOf(list, "month").now;
  const done = list.length
    ? Math.round((list.filter(hasFullProfile).length / list.length) * 100)
    : 0;

  return (
    <section
      aria-labelledby="h-all-students"
      className="relative overflow-hidden rounded-[24px] bg-[#2E8B57] bg-gradient-to-br from-[#52B86E] via-[#379A62] to-[#1D7452] text-white shadow-[0_22px_40px_-22px_rgba(20,95,60,0.9)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1.2px)] bg-[length:16px_16px] [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
      />
      <div className="relative flex items-start justify-between gap-3 p-5 pb-0">
        <h3 id="h-all-students" className="text-sm font-bold text-white/90">
          All students
        </h3>
        <Link
          to="/UI/students"
          aria-label="Open the students"
          className="grid h-8 w-8 place-items-center rounded-full bg-white/15 ring-1 ring-white/25 transition hover:bg-white/25"
        >
          <LuArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      <div className="relative grid grid-cols-2 divide-x divide-white/20 px-5 pt-3">
        <div className="pe-4">
          <p className="text-2xl font-bold leading-tight">{done}%</p>
          <p className="text-xs text-white/75">profiles done</p>
        </div>
        <div className="ps-4">
          <p className="text-2xl font-bold leading-tight">+{month}</p>
          <p className="text-xs text-white/75">joined this month</p>
        </div>
      </div>

      <div className="relative mt-2 h-[150px]" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={rows}
            margin={{ top: 18, right: 0, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="hero-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fff" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#fff" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" hide />
            <Tooltip
              cursor={{
                stroke: "rgba(255,255,255,0.6)",
                strokeDasharray: "3 3",
              }}
              content={(props) => <ChartTip {...props} />}
            />
            <Area
              type="monotone"
              dataKey="count"
              name="students in all"
              stroke="#fff"
              strokeWidth={2}
              fill="url(#hero-fill)"
              activeDot={{
                r: 5,
                fill: "#fff",
                stroke: "#1D7452",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center">
          <p className="text-4xl font-extrabold tracking-tight drop-shadow-sm">
            {total}
          </p>
          <p className="text-xs font-semibold text-white/85">
            students · last 12 months
          </p>
        </div>
      </div>

      <table className="sr-only">
        <caption>Students in all at the end of each month</caption>
        <tbody>
          {rows.map((row) => (
            <tr key={row.full}>
              <th scope="row">{row.full}</th>
              <td>{row.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default StudentsHero;
