import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuCalendarDays } from "react-icons/lu";
import ClassRoutineCard, {
  minutesOf,
} from "../../../../Components/Card/ClassRoutineCard";
import { getClasses } from "../../../../features/classRoutine/serviceApi.js";
import LoaderHub from "../../../../Components/Loader/LoaderHub.jsx";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHero, { HeroStat } from "../../../../Components/Common/PageHero";
import { sameName } from "../../../../helpers/sameName";

const WEEK = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];
const todayName = () =>
  new Date().toLocaleDateString("en-US", { weekday: "long" });
const FREE = {
  Friday: ["🌴", "Weekly holiday. Enjoy it with family and friends."],
  other: ["😎", "No class this day. Rest a bit, then plan your study."],
};

const Classes = () => {
  const { data: allClasses } = useSelector((state) => state?.classRoutine);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    getClasses(dispatch);
  }, [dispatch]);

  if (!allClasses) return <LoaderHub type={"classRoutine"} />;
  if (!allClasses.length) {
    return (
      <div className="mt-2">
        <EmptyState
          icon={LuCalendarDays}
          emoji="📅"
          title="No class routine yet"
          text="Your department will add it soon. Enjoy the free time!"
        />
      </div>
    );
  }

  // Only my batch. If nothing has my batch name, show all with their batch.
  const own = allClasses.filter((item) =>
    sameName(item?.batch, currentUser?.batch),
  );
  const routine = own.length ? own : allClasses;
  const showBatch = !own.length;
  const classesOn = (day) =>
    routine
      .filter((item) => item.day === day)
      .flatMap((item) =>
        item.courses.map((course) => ({ ...course, batch: item.batch })),
      )
      .sort((a, b) => (minutesOf(a.period) ?? 0) - (minutesOf(b.period) ?? 0));

  const today = todayName();
  const todayCount = classesOn(today).length;
  const weekCount = WEEK.reduce((sum, day) => sum + classesOn(day).length, 0);
  const firstBusy =
    [...WEEK.slice(WEEK.indexOf(today)), ...WEEK].find(
      (day) => classesOn(day).length,
    ) || today;
  const day = picked || (todayCount ? today : firstBusy);
  const list = classesOn(day);
  const [freeEmoji, freeText] = FREE[day] || FREE.other;

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        label="Class routine"
        theme="blue"
        emoji="🗓️"
        title={
          todayCount
            ? `${todayCount} class${todayCount === 1 ? "" : "es"} today`
            : "No class today 🎉"
        }
        text={`${today} · ${showBatch ? "All batches" : currentUser?.batch}`}
      >
        <div className="flex flex-wrap gap-2 mt-3">
          <HeroStat>📚 {weekCount} classes this week</HeroStat>
        </div>
      </PageHero>

      <div
        role="group"
        aria-label="Pick a day"
        className="grid grid-cols-7 gap-1.5"
      >
        {WEEK.map((name) => {
          const count = classesOn(name).length;
          const isPicked = name === day;
          return (
            <button
              key={name}
              type="button"
              aria-pressed={isPicked}
              aria-label={`${name}, ${count} class${count === 1 ? "" : "es"}`}
              onClick={() => setPicked(name)}
              className={`relative h-[62px] rounded-2xl flex flex-col items-center justify-center gap-1 duration-200 ${
                isPicked
                  ? "bg-[#0F7A47] text-white shadow-[0_6px_14px_rgba(15,122,71,0.3)]"
                  : "bg-white text-[#13201A] shadow-[0_1px_2px_rgba(19,32,26,0.06)]"
              }`}
            >
              <span className="text-[12px] font-semibold">
                {name.slice(0, 3)}
              </span>
              <span
                className={`text-[13px] font-bold leading-none ${
                  count ? "" : isPicked ? "text-white/70" : "text-[#B9C6BF]"
                }`}
              >
                {count || "–"}
              </span>
              {name === today && (
                <span
                  className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                    isPicked ? "bg-white" : "bg-[#E0569A]"
                  }`}
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>

      <section aria-label="Classes of the day" className="ui-card">
        <h3 className="text-[17px] font-bold">
          {day}
          {day === today && (
            <span className="ms-2 align-middle text-[12px] font-semibold text-[#B4236C] bg-[#FDECF4] rounded-full px-2 py-0.5">
              Today
            </span>
          )}
        </h3>
        <p className="text-[13px] ui-muted">
          {list.length
            ? `${list.length} class${list.length === 1 ? "" : "es"}`
            : "Free day"}
        </p>
        {list.length ? (
          <ol className="mt-3 flex flex-col gap-2.5">
            {list.map((course, i) => (
              <ClassRoutineCard
                key={`${course.period}-${i}`}
                course={course}
                isToday={day === today}
                showBatch={showBatch}
              />
            ))}
          </ol>
        ) : (
          <div className="flex flex-col items-center text-center py-6">
            <span className="text-[40px] ui-float" aria-hidden="true">
              {freeEmoji}
            </span>
            <p className="text-[14px] text-[#4F5F57] mt-2 max-w-[240px]">
              {freeText}
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Classes;
