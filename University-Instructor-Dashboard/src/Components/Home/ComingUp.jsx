/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { LuArrowRight, LuMegaphone } from "react-icons/lu";
import { CARD } from "../../helpers/students";
import { daysLeft, timeAgo, whenText } from "../../helpers/home";
import { CardHead } from "./parts";

const LOOK = {
  exam: {
    tile: "bg-violet-100/80 text-violet-900",
    chip: "bg-violet-100 text-violet-800",
    emoji: "📝",
    word: "Exam",
    to: "/UI/examSchedules",
    open: "Open the exam schedule",
  },
  event: {
    tile: "bg-amber-100/80 text-amber-900",
    chip: "bg-amber-100 text-amber-900",
    emoji: "🎉",
    word: "Event",
    to: "/UI/noticeEvent",
    open: "Open notices and events",
  },
};

const longDate = (day) =>
  new Date(`${day}T00:00`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

const DateTile = ({ day, kind }) => {
  const date = new Date(`${day}T00:00`);
  return (
    <span
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-center ${LOOK[kind].tile}`}
    >
      <span>
        <span className="block text-[10px] font-bold uppercase leading-none tracking-wide">
          {date.toLocaleDateString("en-US", { month: "short" })}
        </span>
        <span className="mt-0.5 block text-base font-bold leading-none">
          {date.getDate()}
        </span>
      </span>
    </span>
  );
};

// What happens next on campus: the nearest exam day or event big, the next
// ones small, then the last notices.
const ComingUp = ({ items, notices, loading }) => {
  const [first, ...next] = items;
  const latest = (notices || [])
    .filter((notice) => notice.kind !== "event")
    .slice(0, 2);

  return (
    <section
      aria-labelledby="h-coming"
      className={`${CARD} flex h-full flex-col p-5`}
    >
      <CardHead id="h-coming" title="Coming up" note="Exam days and events" />

      {loading ? (
        <div className="mt-4 space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-14 animate-pulse rounded-2xl bg-white/60"
            />
          ))}
        </div>
      ) : !first ? (
        <div className="mt-4 rounded-[20px] bg-white/60 px-5 py-6 text-center ring-1 ring-white">
          <p className="text-3xl" aria-hidden="true">
            🌤️
          </p>
          <p className="mt-2 font-bold text-[#0B1F14]">A calm week ahead</p>
          <p className="text-sm text-slate-600">
            No exams or events are planned yet.
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Link
              to="/UI/examSchedules"
              className="flex h-8 items-center rounded-full bg-[#0B1F14] px-3.5 text-xs font-bold text-white hover:bg-[#13301F]"
            >
              Add an exam day
            </Link>
            <Link
              to="/UI/noticeEvent"
              className="flex h-8 items-center rounded-full bg-white px-3.5 text-xs font-bold text-[#0B1F14] ring-1 ring-slate-900/5 hover:bg-slate-50"
            >
              Add an event
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-[20px] bg-white/70 p-4 ring-1 ring-white">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  LOOK[first.kind].chip
                }`}
              >
                <span aria-hidden="true">{LOOK[first.kind].emoji} </span>
                {LOOK[first.kind].word}
              </span>
              <span className="text-xs font-bold text-[#0B6B42]">
                {whenText(daysLeft(first.day))}
              </span>
            </div>
            <p className="mt-2.5 line-clamp-2 text-xl font-bold leading-snug tracking-tight text-[#0B1F14]">
              {first.title}
            </p>
            <p className="mt-1 truncate text-sm text-slate-600">
              {longDate(first.day)} · {first.note}
            </p>
            <Link
              to={LOOK[first.kind].to}
              className="group mt-4 flex h-10 items-center justify-center gap-2 rounded-full bg-[#0B1F14] text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(11,31,20,0.8)] hover:bg-[#13301F]"
            >
              {LOOK[first.kind].open}
              <LuArrowRight
                size={15}
                aria-hidden="true"
                className="transition group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {next.length > 0 && (
            <ul className="mt-2">
              {next.slice(0, 3).map((item) => {
                const look = LOOK[item.kind];
                return (
                  <li key={`${item.kind}-${item.id}`}>
                    <Link
                      to={look.to}
                      className="flex items-center gap-3 rounded-2xl px-1 py-2 transition hover:bg-white/70"
                    >
                      <DateTile day={item.day} kind={item.kind} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#0B1F14]">
                          <span aria-hidden="true">{look.emoji} </span>
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-slate-600">
                          {look.word} · {item.note}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${look.chip}`}
                      >
                        {whenText(daysLeft(item.day))}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {latest.length > 0 && (
        <div className="mt-auto pt-3">
          <p className="px-1 pb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
            Latest notices
          </p>
          <ul>
            {latest.map((notice) => (
              <li key={notice._id}>
                <Link
                  to="/UI/noticeEvent"
                  className="flex items-center gap-3 rounded-2xl px-1 py-1.5 transition hover:bg-white/70"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-800">
                    <LuMegaphone size={15} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                    {notice.title}
                  </span>
                  <span className="shrink-0 text-xs text-slate-600">
                    {timeAgo(notice.createdAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default ComingUp;
