/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuChevronRight } from "react-icons/lu";
import { getExamRoutine } from "../../../features/examRoutine/serviceApi";
import { useList } from "../../../hooks/useList";
import { useUnread } from "../../../hooks/useNotifications";
import { timeAgo } from "../../../helpers/format";

// Exam dates are "2026-12-20" or, in old routines, "20/12/2026".
const dateOf = (date) => {
  const [day, month, year] = String(date).split("/");
  return new Date(`${year ? `${year}-${month}-${day}` : date}T00:00:00`);
};
const daysFromToday = (date) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((dateOf(date) - today) / 864e5);
};
const whenText = (days) =>
  days === 0 ? "Today" : days === 1 ? "Tomorrow" : `in ${days} days`;

const Row = ({ to, emoji, title, text, isHot }) => (
  <Link
    to={to}
    className="flex items-center gap-3 p-3 rounded-2xl bg-white shadow-[0_0_0_1px_#E3E9E6] active:bg-[#F4F7F5] duration-150"
  >
    <span
      className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-[20px] leading-none ${
        isHot ? "bg-[#FFF4E5]" : "bg-[#F4F7F5]"
      }`}
      aria-hidden="true"
    >
      {emoji}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-[15px] font-semibold leading-5 truncate">
        {title}
      </span>
      <span
        className={`block text-[13px] truncate ${
          isHot ? "text-[#93530A] font-semibold" : "ui-muted"
        }`}
      >
        {text}
      </span>
    </span>
    <LuChevronRight
      size={18}
      className="shrink-0 text-[#6B7A72]"
      aria-hidden="true"
    />
  </Link>
);

// The most useful news for today: the next exam, the latest notice and the
// notifications not seen yet. Shows nothing when there is no news.
const WhatsNew = () => {
  const dispatch = useDispatch();
  const { data: exams } = useSelector((state) => state?.examRoutine);
  const { currentUser } = useSelector((state) => state?.auth);
  const { items: notices } = useList("notices");
  const unread = useUnread();
  useEffect(() => {
    getExamRoutine(dispatch);
  }, [dispatch]);

  const semester = Number(currentUser?.semseter);
  const nextExam = (exams || [])
    .map((day) => ({
      ...day,
      away: daysFromToday(day.date),
      courses: day.courses.filter((course) =>
        course.semester.some((name) => parseInt(name) === semester),
      ),
    }))
    .filter((day) => day.courses.length && day.away >= 0 && day.away <= 30)
    .sort((a, b) => a.away - b.away)[0];
  const notice = notices?.find(
    (item) => Date.now() - new Date(item.createdAt) < 14 * 864e5,
  );

  const rows = [];
  if (nextExam) {
    const [first, ...more] = nextExam.courses;
    rows.push({
      to: "/buI/examSchedules",
      emoji: "📝",
      title: `Next exam: ${first.courseName}${more.length ? ` +${more.length}` : ""}`,
      text: `${nextExam.day} · ${whenText(nextExam.away)}`,
      isHot: nextExam.away <= 3,
    });
  }
  if (notice) {
    const isEvent = notice.kind === "event";
    rows.push({
      to: "/buI/noticeEvent",
      emoji: isEvent ? "🎉" : "📢",
      title: notice.title,
      text: `${isEvent ? "Event" : "Notice"} · ${timeAgo(notice.createdAt)}`,
    });
  }
  if (unread) {
    rows.push({
      to: "/buI/notifications",
      emoji: "🔔",
      title: `${unread} new notification${unread === 1 ? "" : "s"}`,
      text: "Tap to see what happened",
      isHot: true,
    });
  }
  if (!rows.length) return null;

  return (
    <section className="flex flex-col gap-2.5" aria-label="What's new">
      <h2 className="mx-1 text-base font-bold">What&apos;s new ✨</h2>
      {rows.map((row) => (
        <Row key={row.to} {...row} />
      ))}
    </section>
  );
};

export default WhatsNew;
