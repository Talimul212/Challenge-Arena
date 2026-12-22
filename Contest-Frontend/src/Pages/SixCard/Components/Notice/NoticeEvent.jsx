import { useState } from "react";
import { LuCalendarClock, LuMegaphone } from "react-icons/lu";
import ListState from "../../../../Components/Common/ListState";
import PageHero, { HeroStat } from "../../../../Components/Common/PageHero";
import Tabs from "../../../../Components/Common/Tabs";
import { dateTime, timeAgo } from "../../../../helpers/format";
import { useList } from "../../../../hooks/useList";

const EMPTY = {
  icon: LuMegaphone,
  emoji: "📢",
  title: "No notices yet",
  text: "When your university posts a notice or an event, you will see it here first.",
  action: { label: "Open the newsfeed", to: "/buI/newsfeed" },
};

const DAY = 864e5;
const startOfDay = (date) => new Date(new Date(date).toDateString()).getTime();
const daysTo = (date) =>
  Math.round((startOfDay(date) - startOfDay(Date.now())) / DAY);
// "Today", "Tomorrow", "In 5 days" or "Ended", with its colors.
const whenOf = (date) => {
  const days = daysTo(date);
  if (days < 0) return ["Ended", "bg-[#F0F2F1] text-[#5B6B63]"];
  if (days === 0) return ["🔥 Today", "bg-[#FDECEC] text-[#B42318]"];
  if (days === 1) return ["⏰ Tomorrow", "bg-[#FFF1DB] text-[#9A5B00]"];
  return [`In ${days} days`, "bg-[#E8F5FF] text-[#0A6AA8]"];
};
const isNew = (item) => Date.now() - new Date(item.createdAt) < 2 * DAY;

const NoticeEvent = () => {
  const { items, isLoading } = useList("notices");
  const [filter, setFilter] = useState("all");
  const notices = items?.filter((item) => item.kind !== "event") || [];
  const events = items?.filter((item) => item.kind === "event") || [];
  const shown =
    filter === "notices" ? notices : filter === "events" ? events : items;
  const next = events
    .filter((item) => item.date && daysTo(item.date) >= 0)
    .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  const countOf = (some) => (some.length ? ` · ${some.length}` : "");

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        label="Campus board"
        theme="amber"
        emoji="📣"
        title="What's happening on campus"
        text={
          next
            ? `🎉 Next event: ${next.title}, ${whenOf(next.date)[0]
                .replace(/^\W+\s/, "")
                .toLowerCase()}`
            : "News and events from your university, first here."
        }
      >
        {items?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            <HeroStat>
              📢 {notices.length} notice{notices.length === 1 ? "" : "s"}
            </HeroStat>
            <HeroStat>
              🎉 {events.length} event{events.length === 1 ? "" : "s"}
            </HeroStat>
          </div>
        )}
      </PageHero>

      {items?.length > 0 && (
        <Tabs
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            ["all", "All"],
            ["notices", `Notices${countOf(notices)}`],
            ["events", `Events${countOf(events)}`],
          ]}
        />
      )}

      <ListState
        isLoading={isLoading}
        items={shown}
        empty={
          items?.length
            ? { ...EMPTY, title: `No ${filter} yet`, action: null }
            : EMPTY
        }
      >
        <ul className="flex flex-col gap-2.5" aria-label="Notices and events">
          {shown?.map((item) => {
            const isEvent = item.kind === "event";
            const date = item.date ? new Date(item.date) : null;
            const [when, whenColor] = isEvent && date ? whenOf(date) : [];
            return (
              <li
                key={item._id}
                className="relative ui-card !p-3.5 flex gap-3"
                data-notice={item.kind}
              >
                {isEvent && date ? (
                  <span
                    className="w-14 h-[62px] shrink-0 rounded-2xl overflow-hidden bg-white shadow-[0_0_0_1px_#E3E9E6] flex flex-col text-center"
                    aria-hidden="true"
                  >
                    <span className="bg-[#E0564A] text-white text-[11px] font-bold uppercase py-0.5">
                      {date.toLocaleDateString("en-US", { month: "short" })}
                    </span>
                    <span className="flex-1 flex items-center justify-center text-[22px] font-bold leading-none">
                      {date.getDate()}
                    </span>
                  </span>
                ) : (
                  <span
                    className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-[24px] ${
                      isEvent ? "bg-[#E8F5FF]" : "bg-[#FFF1DB]"
                    }`}
                    aria-hidden="true"
                  >
                    {isEvent ? "🎉" : "📢"}
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[11px] font-semibold rounded-full px-2 py-0.5 ${
                        isEvent
                          ? "bg-[#E8F5FF] text-[#0A6AA8]"
                          : "bg-[#E7F8EF] text-[#00703B]"
                      }`}
                    >
                      {isEvent ? "Event" : "Notice"}
                    </span>
                    {when && (
                      <span
                        className={`text-[11px] font-semibold rounded-full px-2 py-0.5 ${whenColor}`}
                      >
                        {when}
                      </span>
                    )}
                    {isNew(item) && (
                      <span className="text-[11px] font-semibold rounded-full px-2 py-0.5 bg-[#FDECF4] text-[#B4236C]">
                        ✨ New
                      </span>
                    )}
                  </div>
                  <h3 className="text-[16px] font-semibold leading-[22px] break-words mt-1.5">
                    {item.title}
                  </h3>
                  {isEvent && date && (
                    <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#B42318] mt-0.5">
                      <LuCalendarClock size={15} aria-hidden="true" />
                      {dateTime(item.date)}
                    </p>
                  )}
                  <p className="text-[14px] leading-[21px] text-[#3D4C44] mt-1.5 whitespace-pre-wrap break-words">
                    {item.description}
                  </p>
                  <p className="text-[12px] ui-muted mt-2">
                    🏛️ {item.department || "For all departments"} ·{" "}
                    {timeAgo(item.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </ListState>
    </div>
  );
};

export default NoticeEvent;
