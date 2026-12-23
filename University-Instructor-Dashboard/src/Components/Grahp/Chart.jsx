/* eslint-disable react/prop-types */
import { useState } from "react";
import { useSelector } from "react-redux";
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { CARD, sessionOf } from "../../helpers/students";

const SEASON_ORDER = { Spring: 0, Summer: 1, Fall: 2 };

const VIEWS = [
  {
    id: "session",
    tab: "By session",
    title: "Students by session",
    note: "When each batch started",
  },
  {
    id: "semester",
    tab: "By semester",
    title: "Students by semester",
    note: "Where the students are now",
  },
];

const bySession = (students) => {
  const counts = students.reduce((acc, student) => {
    const session = sessionOf(student?.batch);
    acc[session] = (acc[session] || 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts)
    .map(([label, students]) => {
      const [season, year] = label.split(" ");
      return { label, students, season, year: Number(year) || 9999 };
    })
    .sort(
      (a, b) =>
        a.year - b.year ||
        (SEASON_ORDER[a.season] ?? 9) - (SEASON_ORDER[b.season] ?? 9)
    );
};

const bySemester = (students) => {
  const counts = students.reduce((acc, student) => {
    const semester = Number(student?.semseter) || 0;
    acc[semester] = (acc[semester] || 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts)
    .map(([semester, students]) => ({
      label: Number(semester) ? `Sem ${semester}` : "Not set",
      order: Number(semester) || 99,
      students,
    }))
    .sort((a, b) => a.order - b.order);
};

// The number over each bar; the bar in focus gets a dark bubble.
const BarLabel = ({ x, y, width, value, index, active }) => {
  const cx = x + width / 2;
  if (index === active) {
    const w = Math.max(30, String(value).length * 8 + 18);
    return (
      <g>
        <rect
          x={cx - w / 2}
          y={y - 32}
          width={w}
          height={24}
          rx={12}
          fill="#0B1F14"
        />
        <text
          x={cx}
          y={y - 16}
          textAnchor="middle"
          fill="#fff"
          fontSize={12}
          fontWeight={700}
        >
          {value}
        </text>
      </g>
    );
  }
  return (
    <text
      x={cx}
      y={y - 10}
      textAnchor="middle"
      fill="#475569"
      fontSize={12}
      fontWeight={600}
    >
      {value}
    </text>
  );
};

// How many students joined in each session, or are in each semester.
// The biggest bar is in focus until the mouse points at another one.
const Chart = () => {
  const { totalUser } = useSelector((state) => state?.user);
  const [viewId, setViewId] = useState("session");
  const [hover, setHover] = useState(null);
  const view = VIEWS.find((item) => item.id === viewId);
  const data =
    viewId === "session"
      ? bySession(totalUser || [])
      : bySemester(totalUser || []);
  const biggest = data.reduce(
    (best, item, index) =>
      item.students > (data[best]?.students ?? -1) ? index : best,
    0
  );
  const active = hover ?? biggest;

  return (
    <section
      aria-labelledby="h-admissions"
      className={`${CARD} flex h-full flex-col p-5`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="h-admissions"
            className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
          >
            {view.title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">{view.note}</p>
        </div>
        <div
          role="tablist"
          aria-label="Group the students"
          className="flex rounded-full bg-slate-900/5 p-1"
        >
          {VIEWS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={viewId === item.id}
              aria-controls="students-chart"
              onClick={() => {
                setViewId(item.id);
                setHover(null);
              }}
              className={`h-8 rounded-full px-3.5 text-xs font-bold transition ${
                viewId === item.id
                  ? "bg-white text-[#0B1F14] shadow-sm"
                  : "text-slate-600 hover:text-[#0B1F14]"
              }`}
            >
              {item.tab}
            </button>
          ))}
        </div>
      </div>

      <div
        id="students-chart"
        role="tabpanel"
        aria-labelledby="h-admissions"
        className="flex-1"
      >
        {!totalUser ? (
          <div className="mt-4 h-[250px] animate-pulse rounded-2xl bg-white/60" />
        ) : data.length === 0 ? (
          <p className="mt-4 grid h-[250px] place-items-center text-sm text-slate-600">
            No students yet.
          </p>
        ) : (
          <>
            <div className="mt-4 h-[250px]" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 36, right: 8, left: 8, bottom: 0 }}
                  onMouseMove={(state) =>
                    state?.activeTooltipIndex != null &&
                    setHover(state.activeTooltipIndex)
                  }
                  onMouseLeave={() => setHover(null)}
                >
                  <defs>
                    <pattern
                      id="bar-stripes"
                      width="8"
                      height="8"
                      patternUnits="userSpaceOnUse"
                      patternTransform="rotate(45)"
                    >
                      <rect width="8" height="8" fill="#E2F3E8" />
                      <rect width="3.5" height="8" fill="#9ED7B5" />
                    </pattern>
                    <linearGradient id="bar-solid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#13A86F" />
                      <stop offset="100%" stopColor="#0A6E46" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "#475569", fontWeight: 600 }}
                    dy={6}
                  />
                  <Tooltip cursor={false} content={() => null} />
                  <Bar
                    dataKey="students"
                    radius={[14, 14, 14, 14]}
                    maxBarSize={28}
                    animationDuration={600}
                  >
                    {data.map((entry, index) => (
                      <Cell
                        key={entry.label}
                        fill={
                          index === active
                            ? "url(#bar-solid)"
                            : "url(#bar-stripes)"
                        }
                        className="transition-[fill]"
                      />
                    ))}
                    <LabelList
                      dataKey="students"
                      content={(props) => (
                        <BarLabel {...props} active={active} />
                      )}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <table className="sr-only">
              <caption>{view.title}</caption>
              <thead>
                <tr>
                  <th scope="col">
                    {viewId === "session" ? "Session" : "Semester"}
                  </th>
                  <th scope="col">Students</th>
                </tr>
              </thead>
              <tbody>
                {data.map((entry) => (
                  <tr key={entry.label}>
                    <th scope="row">{entry.label}</th>
                    <td>{entry.students}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </section>
  );
};

export default Chart;
