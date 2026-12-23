/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import {
  LuCalendarCheck,
  LuChevronRight,
  LuClipboardList,
  LuDroplet,
  LuMail,
  LuSmile,
  LuUserX,
} from "react-icons/lu";
import { SHEET } from "../../helpers/ui";

// The things that wait for someone in the dashboard, each one a link.
// items: [{ key, count, title, note, to, kind }]
const TONES = {
  mail: ["bg-[#EAF2FD]", "bg-[#2E8BD8] text-white", LuMail],
  blood: ["bg-[#FDECEC]", "bg-[#D64545] text-white", LuDroplet],
  profile: ["bg-[#FDF4E3]", "bg-[#C98410] text-white", LuUserX],
  event: ["bg-[#E8F6EC]", "bg-[#2E9E5B] text-white", LuCalendarCheck],
  exam: ["bg-[#F1EDFE]", "bg-[#7C5CE0] text-white", LuClipboardList],
};

const Attention = ({ items }) => {
  const shown = items.filter((item) => item.count > 0);
  const total = shown.reduce((sum, item) => sum + item.count, 0);
  return (
    <section aria-labelledby="h-attention" className={`${SHEET} p-5`}>
      <div className="flex items-center justify-between gap-2">
        <h3 id="h-attention" className="text-base font-bold text-[#0B1F14]">
          Needs attention
        </h3>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
          {total}
        </span>
      </div>
      {shown.length ? (
        <ul className="mt-3 space-y-2">
          {shown.map(({ key, kind, title, note, to }) => {
            const [bg, dot, Icon] = TONES[kind] || TONES.event;
            return (
              <li key={key}>
                <Link
                  to={to}
                  className={`group flex items-center gap-3 rounded-2xl p-3 transition hover:brightness-[0.97] ${bg}`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${dot}`}
                  >
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-[#0B1F14]">
                      {title}
                    </span>
                    <span className="block truncate text-xs text-slate-600">
                      {note}
                    </span>
                  </span>
                  <LuChevronRight
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-3 flex flex-col items-center gap-2 rounded-2xl bg-[#F3F8F5] px-4 py-6 text-center">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#E3F6EB] text-[#17803F]">
            <LuSmile size={22} aria-hidden="true" />
          </span>
          <p className="text-sm font-bold text-[#0B1F14]">All clear</p>
          <p className="text-xs text-slate-500">Nothing is waiting for you.</p>
        </div>
      )}
    </section>
  );
};

export default Attention;
