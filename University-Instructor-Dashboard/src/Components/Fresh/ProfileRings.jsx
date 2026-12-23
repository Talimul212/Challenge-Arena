/* eslint-disable react/prop-types */
import { facultyShort, hasFullProfile } from "../../helpers/students";
import { SHEET } from "../../helpers/ui";

const R = 26;
const LONG = 2 * Math.PI * R;

// A ring that fills up to a percent, with a word in the middle.
const Ring = ({ percent, label }) => (
  <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden="true">
    <circle
      cx="32"
      cy="32"
      r={R}
      fill="none"
      stroke="#E6EEE9"
      strokeWidth="6"
    />
    <circle
      cx="32"
      cy="32"
      r={R}
      fill="none"
      stroke={percent >= 50 ? "#2E9E5B" : "#E0A030"}
      strokeWidth="6"
      strokeLinecap="round"
      strokeDasharray={`${(percent / 100) * LONG} ${LONG}`}
      transform="rotate(-90 32 32)"
      className="transition-[stroke-dasharray] duration-700"
    />
    <text
      x="32"
      y="36"
      textAnchor="middle"
      className="fill-[#0B1F14] text-[12px] font-bold"
    >
      {label}
    </text>
  </svg>
);

// How many students of each faculty added a photo and gender in the app.
const ProfileRings = ({ faculties, students }) => {
  const rows = (faculties || [])
    .map((item) => {
      const mine = (students || []).filter(
        (s) => s.department === item.facultyName
      );
      return {
        id: item._id,
        full: item.facultyName,
        name: facultyShort(item.facultyName),
        count: mine.length,
        percent: mine.length
          ? Math.round((mine.filter(hasFullProfile).length / mine.length) * 100)
          : 0,
      };
    })
    .filter((row) => row.count > 0)
    .slice(0, 4);

  return (
    <section aria-labelledby="h-rings" className={`${SHEET} p-5`}>
      <h3 id="h-rings" className="text-base font-bold text-[#0B1F14]">
        Profiles done
      </h3>
      <p className="mt-0.5 text-xs text-slate-500">
        Students with a photo and gender, by faculty
      </p>
      {rows.length ? (
        <ul className="mt-4 grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
          {rows.map((row) => (
            <li
              key={row.id}
              title={`${row.full}: ${row.percent}% of ${row.count}`}
              className="flex flex-col items-center gap-1 text-center"
            >
              <Ring percent={row.percent} label={`${row.percent}%`} />
              <span className="max-w-full truncate text-xs font-semibold text-slate-700">
                {row.name}
              </span>
              <span className="text-[11px] text-slate-500">of {row.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-slate-400">No students yet</p>
      )}
    </section>
  );
};

export default ProfileRings;
