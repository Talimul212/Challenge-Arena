/* eslint-disable react/prop-types */
import { useDispatch, useSelector } from "react-redux";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { getClasses } from "../../features/classRoutine/serviceApi";
import LoaderHub from "../Loader/LoaderHub";
import { sameName } from "../../helpers/sameName";

const dayName = (date) => date.toLocaleDateString("en-US", { weekday: "long" });

// A happy note for a day without class. It changes every day, so it does not
// get boring. Friday is the weekly holiday.
const FREE_DAY = [
  ["😎", "Rest a bit, then plan your study."],
  ["🎉", "Sleep in a little. You earned it."],
  ["☕", "A good day to finish your assignments."],
  ["🎧", "Relax with music, or revise one topic."],
  ["🌤️", "Go outside, meet friends, be happy."],
  ["📖", "Read something you enjoy today."],
  ["🏸", "Play a game with friends. Feel fresh."],
];
const HOLIDAY = ["🌴", "Weekly holiday. Enjoy it with family and friends."];
const freeNote = (date) =>
  date.getDay() === 5 ? HOLIDAY : FREE_DAY[date.getDate() % FREE_DAY.length];

// One day: the date on the left, the class (or "no class") on the right.
const DayRow = ({ label, date, classItem, isToday }) => {
  const [emoji, note] = classItem ? [] : freeNote(date);
  return (
    <div
      className={`flex gap-3 items-center p-3 rounded-2xl ${
        isToday ? "bg-[#F4F7F5]" : "border border-[#E3E9E6]"
      }`}
    >
      <div
        className={`w-[52px] shrink-0 flex flex-col items-center py-1.5 rounded-xl ${
          isToday ? "bg-[#0F7A47] text-white" : "bg-[#F4F7F5]"
        }`}
      >
        <span
          className={`text-[11px] font-semibold uppercase ${
            isToday ? "" : "ui-muted"
          }`}
        >
          {date.toLocaleDateString("en-US", { weekday: "short" })}
        </span>
        <span className="text-xl font-bold leading-6">{date.getDate()}</span>
      </div>
      <div className="flex flex-col gap-[3px] min-w-0 flex-1">
        <span
          className={`text-xs font-semibold uppercase ${
            isToday ? "text-[#00703B]" : "ui-muted"
          }`}
        >
          {label}
          {classItem?.courses?.[0]?.period
            ? ` · ${classItem.courses[0].period}`
            : ""}
        </span>
        {classItem ? (
          <>
            <span className="text-[15px] font-semibold truncate">
              {classItem?.courses?.[0]?.courseName}
            </span>
            <span className="text-[13px] ui-muted truncate">
              {classItem?.batch}
            </span>
          </>
        ) : (
          <>
            <span className="text-[15px] font-semibold">
              No class {label.toLowerCase()}
            </span>
            <span className="text-[13px] ui-muted">{note}</span>
          </>
        )}
      </div>
      {emoji && (
        <span
          className="shrink-0 text-[30px] leading-none pr-1 ui-pop"
          aria-hidden="true"
        >
          {emoji}
        </span>
      )}
    </div>
  );
};

const ClassCard = () => {
  const { data: allClasses } = useSelector((state) => state?.classRoutine);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  useEffect(() => {
    getClasses(dispatch);
  }, [dispatch]);
  // Show only the student's batch. If the routine has nothing under that batch
  // name, show every class with its batch label instead of hiding them all.
  const ownClasses = allClasses?.filter((classItem) =>
    sameName(classItem?.batch, currentUser?.batch),
  );
  const data = ownClasses?.length ? ownClasses : allClasses;

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const onDay = (date) =>
    data?.filter((classItem) => classItem?.day === dayName(date)) || [];
  const days = [
    { label: "Today", date: today, items: onDay(today), isToday: true },
    { label: "Tomorrow", date: tomorrow, items: onDay(tomorrow) },
  ];

  if (!data) return <LoaderHub type={"classes"} />;
  return (
    <section className="ui-card flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Your classes</h2>
        <Link to="/buI/classes" className="ui-link text-[13px] py-1">
          Routine
        </Link>
      </div>
      {days.map((day) =>
        day.items.length ? (
          day.items.map((classItem) => (
            <DayRow key={classItem?._id} {...day} classItem={classItem} />
          ))
        ) : (
          <DayRow key={day.label} {...day} />
        ),
      )}
    </section>
  );
};

export default ClassCard;
