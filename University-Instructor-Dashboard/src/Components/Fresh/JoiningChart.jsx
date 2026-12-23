/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  LuBarChart3,
  LuLineChart,
  LuTrendingDown,
  LuTrendingUp,
} from "react-icons/lu";
import ChartTip from "./ChartTip";
import { RANGES, compare } from "../../helpers/periods";
import { SHEET, plural } from "../../helpers/ui";

// Checked for color-blind readers: green for now, violet for before.
const NOW = "#2E9E5B";
const BEFORE = "#8B6CF0";
const AXIS = { fontSize: 11, fill: "#64748B" };

// New students in this period against the one before, as lines or bars.
const JoiningChart = ({ students, range }) => {
  const [form, setForm] = useState("line");
  const words = RANGES[range];
  const rows = useMemo(() => compare(students || [], range), [students, range]);
  const sum = (key) => rows.reduce((all, row) => all + (row[key] || 0), 0);
  const now = sum("now");
  const before = sum("before");
  const change = before ? Math.round(((now - before) / before) * 100) : null;
  const isUp = now >= before;
  const series = [
    { key: "now", name: words.now, color: NOW },
    { key: "before", name: words.before, color: BEFORE },
  ];
  const tick = range === "month" ? 4 : 0; // every 5th day in a month

  return (
    <section aria-labelledby="h-joining" className={`${SHEET} p-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="h-joining" className="text-base font-bold text-[#0B1F14]">
            Students joining
          </h3>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
            <span>
              <b className="text-[#0B1F14]">{plural(now, "student")}</b>{" "}
              {words.now.toLowerCase()}
            </span>
            {change !== null && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  isUp
                    ? "bg-[#E3F6EB] text-[#0F6B40]"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {isUp ? (
                  <LuTrendingUp size={12} aria-hidden="true" />
                ) : (
                  <LuTrendingDown size={12} aria-hidden="true" />
                )}
                {change > 0 ? "+" : ""}
                {change}% vs {words.before.toLowerCase()}
              </span>
            )}
          </p>
        </div>
        <div
          role="group"
          aria-label="Chart type"
          className="inline-flex rounded-full bg-slate-100 p-1"
        >
          {[
            ["line", "Line", LuLineChart],
            ["bars", "Bars", LuBarChart3],
          ].map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={form === key}
              onClick={() => setForm(key)}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                form === key
                  ? "bg-white text-[#0B1F14] shadow-sm"
                  : "text-slate-500 hover:text-[#0B1F14]"
              }`}
            >
              <Icon size={13} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
        {series.map((item) => (
          <li key={item.key} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={
                form === "line"
                  ? "h-0.5 w-4 rounded-full"
                  : "h-2.5 w-2.5 rounded-[3px]"
              }
              style={{
                background: item.color,
                ...(item.key === "before" && form === "line"
                  ? {
                      background: `repeating-linear-gradient(90deg, ${item.color} 0 4px, transparent 4px 7px)`,
                    }
                  : {}),
              }}
            />
            {item.name}
            <span className="text-slate-400">
              ({item.key === "now" ? now : before})
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-2 h-[220px]" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          {form === "line" ? (
            <ComposedChart
              data={rows}
              margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
            >
              <defs>
                <linearGradient id="joining-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={NOW} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={NOW} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#EEF2EF" />
              <XAxis
                dataKey="label"
                tick={AXIS}
                tickLine={false}
                axisLine={false}
                interval={tick}
              />
              <YAxis
                allowDecimals={false}
                tick={AXIS}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ stroke: "#94A3B8", strokeDasharray: "3 3" }}
                content={(props) => <ChartTip {...props} />}
              />
              <Line
                type="monotone"
                dataKey="before"
                name={words.before}
                stroke={BEFORE}
                strokeWidth={2}
                strokeDasharray="5 4"
                dot={false}
                activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
                connectNulls={false}
              />
              <Area
                type="monotone"
                dataKey="now"
                name={words.now}
                stroke={NOW}
                strokeWidth={2}
                fill="url(#joining-fill)"
                dot={
                  rows.length <= 12
                    ? { r: 4, fill: "#fff", stroke: NOW, strokeWidth: 2 }
                    : false
                }
                activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2, fill: NOW }}
                connectNulls={false}
              />
            </ComposedChart>
          ) : (
            <BarChart
              data={rows}
              barGap={2}
              margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
            >
              <CartesianGrid vertical={false} stroke="#EEF2EF" />
              <XAxis
                dataKey="label"
                tick={AXIS}
                tickLine={false}
                axisLine={false}
                interval={tick}
              />
              <YAxis
                allowDecimals={false}
                tick={AXIS}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                cursor={{ fill: "rgba(46,158,91,0.06)" }}
                content={(props) => <ChartTip {...props} />}
              />
              <Bar
                dataKey="now"
                name={words.now}
                fill={NOW}
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
              />
              <Bar
                dataKey="before"
                name={words.before}
                fill={BEFORE}
                radius={[4, 4, 0, 0]}
                maxBarSize={18}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* The same numbers for screen readers. */}
      <table className="sr-only">
        <caption>
          Students joining, {words.now.toLowerCase()} and{" "}
          {words.before.toLowerCase()}
        </caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">{words.now}</th>
            <th scope="col">{words.before}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.full}</th>
              <td>{row.now ?? "-"}</td>
              <td>{row.before ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default JoiningChart;
