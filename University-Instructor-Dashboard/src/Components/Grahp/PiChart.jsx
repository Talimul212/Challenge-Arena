/* eslint-disable react/prop-types */
import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Sector } from "recharts";
import { LuChevronRight } from "react-icons/lu";
import { CHART_COLORS, OTHER_COLOR, shortDept } from "../../helpers/students";
import { SHEET } from "../../helpers/ui";

const studentsOf = (name) =>
  `/UI/students?department=${encodeURIComponent(name)}`;

// The slice under the mouse grows a little.
const BigSlice = (props) => (
  <Sector {...props} outerRadius={props.outerRadius + 6} />
);

// How many students each department has. Pointing at a department lights it
// up; clicking it opens the students of that department.
const PiChart = () => {
  const { totalUser } = useSelector((state) => state?.user);
  const navigate = useNavigate();
  const [active, setActive] = useState(null);

  const counts = (totalUser || []).reduce((acc, student) => {
    const name = student?.department || "Other";
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});
  const total = totalUser?.length || 0;

  // Each department keeps its color: the order is by name, not by size.
  const all = Object.entries(counts).map(([name, value]) => ({
    name,
    short: shortDept(name),
    value,
  }));
  const big = [...all]
    .sort((a, b) => b.value - a.value)
    .slice(0, CHART_COLORS.length);
  const rest = all.filter((item) => !big.includes(item));
  const data = big
    .sort((a, b) => a.short.localeCompare(b.short))
    .map((item, index) => ({ ...item, color: CHART_COLORS[index] }));
  if (rest.length) {
    data.push({
      name: "",
      short: "Other",
      value: rest.reduce((sum, item) => sum + item.value, 0),
      color: OTHER_COLOR,
    });
  }

  const shown = active === null ? null : data[active];
  const percent = (value) => Math.round((value / total) * 100);

  return (
    <section aria-labelledby="h-departments" className={`${SHEET} h-full p-5`}>
      <h2
        id="h-departments"
        className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
      >
        Students by department
      </h2>
      <p className="mt-0.5 text-sm text-slate-600">
        Point at a department to see it, click to open its students
      </p>
      {!totalUser ? (
        <div className="mt-4 h-[260px] animate-pulse rounded-2xl bg-slate-100" />
      ) : total === 0 ? (
        <p className="mt-4 grid h-[260px] place-items-center text-sm text-slate-600">
          No students yet.
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-6">
          <div
            className="relative h-[212px] w-[212px] shrink-0"
            aria-hidden="true"
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="short"
                  innerRadius={68}
                  outerRadius={96}
                  cornerRadius={10}
                  paddingAngle={data.length > 1 ? 4 : 0}
                  stroke="none"
                  activeIndex={active ?? undefined}
                  activeShape={BigSlice}
                  animationDuration={600}
                  onMouseEnter={(_, index) => setActive(index)}
                  onMouseLeave={() => setActive(null)}
                  onClick={(entry) =>
                    entry?.name && navigate(studentsOf(entry.name))
                  }
                  className="cursor-pointer outline-none"
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={entry.short}
                      fill={entry.color}
                      opacity={active === null || active === index ? 1 : 0.35}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="text-[28px] font-bold leading-none tracking-tight text-[#0B1F14]">
                  {shown ? shown.value : total}
                </p>
                <p className="mt-1 max-w-[100px] truncate text-xs font-semibold text-slate-600">
                  {shown
                    ? `${shown.short} · ${percent(shown.value)}%`
                    : "students"}
                </p>
              </div>
            </div>
          </div>
          <ul className="min-w-[180px] flex-1 space-y-1">
            {data.map((entry, index) => {
              const row = (
                <>
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: entry.color }}
                  />
                  <span className="flex-1 truncate font-semibold text-slate-800">
                    {entry.short}
                  </span>
                  <span className="font-bold text-[#0B1F14]">
                    {entry.value}
                  </span>
                  <span className="w-11 rounded-full bg-slate-100 py-0.5 text-center text-xs font-semibold text-slate-700">
                    {percent(entry.value)}%
                  </span>
                </>
              );
              const rowClass = `flex items-center gap-2.5 rounded-full px-3 py-2 text-sm transition ${
                active === index ? "bg-white shadow-sm" : ""
              }`;
              const hover = {
                onMouseEnter: () => setActive(index),
                onMouseLeave: () => setActive(null),
                onFocus: () => setActive(index),
                onBlur: () => setActive(null),
              };
              return (
                <li key={entry.short} title={entry.name || "Other departments"}>
                  {entry.name ? (
                    <Link
                      to={studentsOf(entry.name)}
                      aria-label={`${entry.short}: ${entry.value} students, ${percent(entry.value)}%. Open the list`}
                      className={`group ${rowClass} hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00bf63]`}
                      {...hover}
                    >
                      {row}
                      <LuChevronRight
                        size={14}
                        aria-hidden="true"
                        className="text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#0F7A47]"
                      />
                    </Link>
                  ) : (
                    <div className={rowClass}>
                      {row}
                      <span className="w-3.5" />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
};

export default PiChart;
