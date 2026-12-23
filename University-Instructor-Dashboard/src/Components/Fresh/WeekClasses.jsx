/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { DAYS } from "../../helpers/routine";
import { SHEET, plural } from "../../helpers/ui";

// How many classes each day of the week has, as round bars. Today's bar is
// dark; a bar shows its number when pointed at or focused.
const WeekClasses = ({ routines, departments }) => {
  const mine = (routines || []).filter(
    (item) =>
      !departments || !item.department || departments.includes(item.department)
  );
  const counts = DAYS.map((day) =>
    mine
      .filter((item) => item.day === day)
      .reduce((sum, item) => sum + (item.courses?.length || 0), 0)
  );
  const total = counts.reduce((a, b) => a + b, 0);
  const most = Math.max(0, ...counts);
  const busiest = most ? DAYS[counts.indexOf(most)] : null;
  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });

  return (
    <section aria-labelledby="h-week-classes" className={`${SHEET} p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3
            id="h-week-classes"
            className="text-base font-bold text-[#0B1F14]"
          >
            Classes in a week
          </h3>
          <p className="mt-1 text-2xl font-extrabold leading-none tracking-tight text-[#0B1F14]">
            {total}
            <span className="ms-1.5 text-sm font-semibold text-slate-500">
              {total === 1 ? "class" : "classes"}
            </span>
          </p>
        </div>
        {busiest && (
          <span className="rounded-full bg-[#E8F6EC] px-2.5 py-1 text-xs font-bold text-[#0F6B40]">
            Busiest: {busiest.slice(0, 3)}
          </span>
        )}
      </div>

      <ul className="mt-5 flex h-[150px] items-end justify-between gap-2">
        {DAYS.map((day, i) => {
          const value = counts[i];
          const isToday = day === todayName;
          const height = most ? Math.max(10, (value / most) * 100) : 10;
          return (
            <li
              key={day}
              className="flex h-full flex-1 flex-col items-center gap-2"
            >
              <Link
                to="/UI/classes"
                aria-label={`${day}: ${plural(value, "class")}`}
                className="group relative flex w-full flex-1 items-end justify-center focus-visible:outline-none"
              >
                <span
                  className={`pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-[#0B1F14] px-2 py-1 text-[11px] font-bold text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100 ${
                    isToday ? "opacity-100" : ""
                  }`}
                >
                  {value}
                </span>
                <span
                  className={`block w-full max-w-[30px] rounded-full transition group-hover:brightness-95 group-focus-visible:ring-4 group-focus-visible:ring-[#2E9E5B]/30 ${
                    isToday
                      ? "bg-[#23566B]"
                      : value
                        ? "bg-[#BFDCCB]"
                        : "bg-slate-100"
                  }`}
                  style={{ height: `${height}%` }}
                />
              </Link>
              <span
                className={`text-[11px] font-semibold ${isToday ? "text-[#0B1F14]" : "text-slate-500"}`}
              >
                {day.slice(0, 3)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default WeekClasses;
