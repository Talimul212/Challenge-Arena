import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuCalendarCheck, LuCheck } from "react-icons/lu";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import { getExamRoutine } from "../../../../features/examRoutine/serviceApi";

// Dates are saved as "2026-12-20" or, in old routines, "20/12/2026".
const isoDate = (date) => {
  const [day, month, year] = String(date).split("/");
  return year ? `${year}-${month}-${day}` : String(date);
};
const showDate = (date) => isoDate(date).split("-").reverse().join("/");
const dateOf = (date) => new Date(`${isoDate(date)}T00:00:00`);
const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const WEEKDAYS = "Sun Mon Tue Wed Thu Fri Sat".split(" ");

const startOfToday = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
};
// 0 today, 1 tomorrow, -2 two days ago
const daysFromToday = (date) =>
  Math.round((dateOf(date) - startOfToday()) / 864e5);
const whenText = (days) =>
  days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`;

const ExamRoutine = () => {
  const { data } = useSelector((state) => state?.examRoutine);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  useEffect(() => {
    getExamRoutine(dispatch);
  }, [dispatch]);

  if (!data) return <LoaderHub type={"examRoutine"} />;

  // A batch is in one semester, so the student sees only the exams of their
  // own semester ("5th" and "5th (special)" are both semester 5). The server
  // already sends only these; this also keeps an older server right.
  const semester = Number(currentUser?.semseter);
  const isMineName = (name) => parseInt(name) === semester;
  const days = [...data]
    .sort((a, b) => isoDate(a.date).localeCompare(isoDate(b.date)))
    .map((day) => ({
      ...day,
      courses: day.courses.filter((course) => course.semester.some(isMineName)),
    }))
    .filter((day) => day.courses.length);

  const nextExam = days.find((day) => daysFromToday(day.date) >= 0);
  const done = days.filter((day) => daysFromToday(day.date) < 0).length;
  const left = nextExam ? daysFromToday(nextExam.date) : null;
  const whose = [currentUser?.batch, semester && `Semester ${semester}`]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="mt-2 flex flex-col gap-3">
      {nextExam ? (
        <section className="rounded-[20px] bg-[#0F7A47] text-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-white/85">Next exam</p>
              <p className="text-[34px] font-bold leading-[40px] tracking-[-0.02em] mt-0.5">
                {whenText(left)}
              </p>
              <p className="text-[14px] text-white/90">
                {left > 1 ? "left · " : ""}
                {nextExam.day}
              </p>
            </div>
            <div className="shrink-0 w-16 rounded-2xl bg-white text-[#13201A] text-center overflow-hidden">
              <p className="bg-[#D92D20] text-white text-[11px] font-bold py-1">
                {MONTHS[dateOf(nextExam.date).getMonth()].toUpperCase()}
              </p>
              <p className="text-[26px] font-bold leading-8 pt-1">
                {dateOf(nextExam.date).getDate()}
              </p>
              <p className="text-[11px] font-medium text-[#5B6B63] pb-1.5">
                {WEEKDAYS[dateOf(nextExam.date).getDay()]}
              </p>
            </div>
          </div>
          <ul className="mt-4 flex flex-col gap-1.5">
            {nextExam.courses.map((course) => (
              <li
                key={course._id}
                className="flex items-center gap-2 rounded-xl bg-[rgba(255,255,255,0.12)] px-3 py-2 text-[14px]"
              >
                <span className="font-semibold">{course.courseCode}</span>
                <span className="text-white/90 truncate">
                  {course.courseName}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="ui-card flex items-center gap-3">
          <span className="w-11 h-11 rounded-full bg-[#EBF4EF] text-[#0F7A47] flex items-center justify-center shrink-0">
            <LuCalendarCheck size={22} aria-hidden="true" />
          </span>
          <div>
            <p className="text-[16px] font-semibold">
              You have no upcoming exam
            </p>
            <p className="text-[13px] ui-muted">
              Exams for your batch show here when the office adds them.
            </p>
          </div>
        </section>
      )}

      {!!days.length && (
        <div className="ui-card !py-3.5">
          <div className="flex justify-between gap-3 text-[13px]">
            <div className="min-w-0">
              <p className="font-semibold">Your exams</p>
              {whose && (
                <p className="text-[12px] text-[#6B7A72] truncate">{whose}</p>
              )}
            </div>
            <span className="ui-muted shrink-0">
              {done} of {days.length} done
            </span>
          </div>
          <div
            className="mt-2 h-2 rounded-full bg-[#EDF0EE] overflow-hidden"
            role="progressbar"
            aria-label="Exams done"
            aria-valuemin={0}
            aria-valuemax={days.length}
            aria-valuenow={done}
          >
            <div
              className="h-full rounded-full bg-[#0F7A47] duration-500"
              style={{ width: `${(done / days.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      <ol className="relative">
        {days.map((day, index) => {
          const away = daysFromToday(day.date);
          const isPast = away < 0;
          const isNext = nextExam?._id === day._id;
          const date = dateOf(day.date);
          return (
            <li key={day._id} className="relative flex gap-3 pb-4">
              {index < days.length - 1 && (
                <span
                  className="absolute left-[27px] top-16 bottom-0 w-0.5 bg-[#E3E9E6]"
                  aria-hidden="true"
                />
              )}
              <div
                className={`relative w-14 h-16 shrink-0 rounded-2xl flex flex-col items-center justify-center leading-none ${
                  away === 0
                    ? "bg-[#0F7A47] text-white"
                    : isPast
                      ? "bg-[#EDF0EE] text-[#6B7A72]"
                      : "bg-white text-[#13201A] shadow-[0_0_0_1px_#E3E9E6]"
                }`}
              >
                <span className="text-[11px] font-semibold">
                  {WEEKDAYS[date.getDay()].toUpperCase()}
                </span>
                <span className="text-[22px] font-bold mt-1">
                  {date.getDate()}
                </span>
                <span className="text-[11px] font-medium mt-0.5">
                  {MONTHS[date.getMonth()]}
                </span>
                {isPast && (
                  <span className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full bg-[#5B6B63] text-white flex items-center justify-center ring-2 ring-[#F4F7F5]">
                    <LuCheck size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="flex items-center gap-2 h-6 text-[13px]">
                  <span
                    className={`font-semibold ${isPast ? "text-[#6B7A72]" : "text-[#13201A]"}`}
                  >
                    {showDate(day.date)} · {day.day}
                  </span>
                  {isPast ? (
                    <span className="ui-muted">Done</span>
                  ) : isNext && away > 1 ? (
                    <span className="text-[#00703B] font-semibold">
                      in {away} days
                    </span>
                  ) : null}
                </p>
                <div className="flex flex-col gap-2 mt-1">
                  {day.courses.map((course) => (
                    <div
                      key={course._id}
                      className={`bg-white rounded-2xl px-3.5 py-3 shadow-[0_0_0_1px_#E3E9E6] ${
                        isPast ? "opacity-70" : ""
                      }`}
                    >
                      <p className="text-[15px] font-semibold leading-5">
                        {course.courseName}
                      </p>
                      <p className="text-[13px] ui-muted mt-0.5">
                        {course.courseCode} · Semester{" "}
                        {course.semester.filter(isMineName).join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export default ExamRoutine;
