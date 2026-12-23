/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { LuChevronRight, LuClipboardList, LuPartyPopper } from "react-icons/lu";
import { daysLeft, whenText } from "../../helpers/home";
import { SHEET } from "../../helpers/ui";

const SHOWN = 3;

// Exam days are violet and events are green, here and in "Needs attention".
const KIND = {
  exam: {
    name: "Exam day",
    Icon: LuClipboardList,
    date: "bg-[#EDE9FE] text-[#5B3FC4]",
    to: "/UI/examSchedules",
  },
  event: {
    name: "Event",
    Icon: LuPartyPopper,
    date: "bg-[#E3F6EB] text-[#0F6B40]",
    to: "/UI/noticeEvent",
  },
};

// One coming exam day or event: the date, what it is and how soon.
const Row = ({ item }) => {
  const kind = KIND[item.kind] || KIND.event;
  const date = new Date(`${item.day}T00:00`);
  const days = daysLeft(item.day);
  return (
    <li>
      <Link
        to={kind.to}
        className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E9E5B]/40"
      >
        <span
          className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-center leading-none ${kind.date}`}
        >
          <span>
            <span className="block text-lg font-extrabold">
              {date.getDate()}
            </span>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-wide">
              {date.toLocaleDateString("en-US", { month: "short" })}
            </span>
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-[#0B1F14]">
            {item.title}
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
            <kind.Icon size={12} aria-hidden="true" className="shrink-0" />
            <span className="truncate">
              {kind.name} · {item.note}
            </span>
          </span>
        </span>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
            days <= 1
              ? "bg-amber-50 text-amber-800"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {whenText(days)}
        </span>
        <LuChevronRight
          size={16}
          aria-hidden="true"
          className="shrink-0 text-slate-300 transition group-hover:text-[#17603D]"
        />
      </Link>
    </li>
  );
};

// The next exam days and events on campus.
const NextUp = ({ items, loading }) => {
  const shown = (items || []).slice(0, SHOWN);
  const more = (items?.length || 0) - shown.length;
  return (
    <section aria-labelledby="h-next-up" className={`${SHEET} p-5`}>
      <div className="flex items-center justify-between gap-2">
        <h3 id="h-next-up" className="text-base font-bold text-[#0B1F14]">
          Coming up
        </h3>
        <Link
          to="/UI/noticeEvent"
          className="text-xs font-semibold text-[#17803F] hover:underline"
        >
          See all
        </Link>
      </div>
      {shown.length ? (
        <>
          <ul className="-mx-2 mt-2 space-y-0.5">
            {shown.map((item) => (
              <Row key={`${item.kind}-${item.id}`} item={item} />
            ))}
          </ul>
          {more > 0 && (
            <p className="mt-2 text-xs font-medium text-slate-500">
              And {more} more after these
            </p>
          )}
        </>
      ) : (
        <div className="mt-3 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center">
          <p className="text-sm font-bold text-[#0B1F14]">
            {loading ? "Loading..." : "Nothing planned yet"}
          </p>
          {!loading && (
            <p className="mt-1 text-xs text-slate-500">
              Exam days and events show here.
            </p>
          )}
        </div>
      )}
    </section>
  );
};

export default NextUp;
