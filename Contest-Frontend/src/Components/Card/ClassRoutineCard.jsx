/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
// One class of a day in the class routine: the time on the left, the class
// on the right. Today's classes say "Now", "Up next" or "Done".

// "9:00 AM", "9.00 am" or "13:30"
const TIME = /(\d{1,2})[:.](\d{2})\s*([ap]\.?m\.?)?/gi;
const toMinutes = ([, hour, minute, half]) => {
  let h = Number(hour);
  if (half) h = (h % 12) + (/p/i.test(half) ? 12 : 0);
  else if (h < 8) h += 12; // "1.30" without am or pm is after noon
  return h * 60 + Number(minute);
};
const clock = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  return `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`;
};
// "9:00 AM - 10:30 AM" or "1st Period (9.00 am – 10.30 am)" -> [540, 630]
const spanOf = (period = "") => [...period.matchAll(TIME)].map(toMinutes);
export const minutesOf = (period) => spanOf(period)[0];

const statusOf = (period) => {
  const [start, end] = spanOf(period);
  if (start === undefined) return null;
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes < start) return start - minutes <= 60 ? "soon" : null;
  if (end !== undefined && minutes < end) return "now";
  return "done";
};
const STATUS = {
  now: ["🔴 Now", "bg-[#FDECEC] text-[#B42318]"],
  soon: ["⏰ Up next", "bg-[#FFF1DB] text-[#9A5B00]"],
  done: ["✓ Done", "bg-[#F0F2F1] text-[#5B6B63]"],
};

const ClassRoutineCard = ({ course, isToday, showBatch }) => {
  const isLab = course.type === "Lab";
  const [start, end] = spanOf(course.period);
  const name = (course.period || "").split("(")[0].trim(); // "1st Period"
  const hasName = start !== undefined && name && !TIME.test(name);
  TIME.lastIndex = 0;
  const status = isToday ? statusOf(course.period) : null;
  return (
    <li
      className={`flex gap-3 ${status === "done" ? "opacity-60" : ""}`}
      data-class
    >
      <div className="w-[62px] shrink-0 text-right pt-2">
        {start !== undefined ? (
          <>
            <p className="text-[13px] font-bold leading-4">{clock(start)}</p>
            {end !== undefined && (
              <p className="text-[11px] ui-muted mt-0.5">{clock(end)}</p>
            )}
          </>
        ) : (
          <p className="text-[18px]" aria-hidden="true">
            {isLab ? "🧪" : "📘"}
          </p>
        )}
      </div>
      <div
        className={`flex-1 min-w-0 rounded-2xl p-3 border-l-4 ${
          isLab
            ? "bg-[#F1F8FF] border-[#2E8BD8]"
            : "bg-[#F1FAF5] border-[#1FB36B]"
        } ${status === "now" ? "ring-2 ring-[#F3B4B0]" : ""}`}
      >
        <div className="flex items-start gap-2">
          <p className="flex-1 min-w-0 text-[15px] font-semibold leading-5">
            {course.courseName}
          </p>
          {status && (
            <span
              className={`shrink-0 text-[11px] font-semibold rounded-full px-2 py-0.5 ${STATUS[status][1]}`}
            >
              {STATUS[status][0]}
            </span>
          )}
        </div>
        <p className="text-[13px] ui-muted mt-0.5">
          {course.instructor}
          {course.type ? ` · ${course.type}` : ""}
        </p>
        <p className="text-[11px] ui-muted mt-1">
          {hasName && (
            <span className="inline-block me-1 font-semibold text-[#2B3A33] bg-white/80 rounded-full px-1.5">
              {name}
            </span>
          )}
          {course.period}
          {showBatch && course.batch ? ` · ${course.batch}` : ""}
        </p>
      </div>
    </li>
  );
};

export default ClassRoutineCard;
