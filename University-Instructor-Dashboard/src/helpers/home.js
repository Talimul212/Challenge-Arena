import { isoDate, today } from "./routine";
import { shortDept } from "./students";

// "Good morning" before 12, "Good afternoon" before 5 pm, then "Good evening".
export const greeting = (date = new Date()) => {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

// "2026-12-20" for an exam date ("20/12/2026" too) or a notice date.
export const dayOf = (date) => {
  if (!date) return "";
  const text = isoDate(date);
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const time = new Date(date);
  if (isNaN(time)) return "";
  time.setMinutes(time.getMinutes() - time.getTimezoneOffset());
  return time.toISOString().slice(0, 10);
};

// Whole days from today: 0 today, 1 tomorrow, -1 yesterday.
export const daysLeft = (day) => {
  const from = new Date(`${today()}T00:00`);
  const to = new Date(`${day}T00:00`);
  return Math.round((to - from) / 86400000);
};

export const whenText = (days) =>
  days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;

// "5 min ago", "3 h ago", "2 days ago", then the date.
export const timeAgo = (date) => {
  const seconds = (Date.now() - new Date(date)) / 1000;
  if (isNaN(seconds)) return "";
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  if (seconds < 7 * 86400) {
    const days = Math.floor(seconds / 86400);
    return `${days} ${days === 1 ? "day" : "days"} ago`;
  }
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
};

// The coming exam days and events, the nearest first.
export const comingUp = (exams, notices, limit = 5) => {
  const examDays = (exams || []).map((exam) => ({
    id: exam._id,
    kind: "exam",
    day: dayOf(exam.date),
    title:
      exam.courses?.map((course) => course.courseName).join(", ") || "Exam day",
    note: `${exam.courses?.length || 0} ${
      exam.courses?.length === 1 ? "exam" : "exams"
    }${exam.department ? ` · ${shortDept(exam.department)}` : ""}`,
  }));
  const events = (notices || [])
    .filter((notice) => notice.kind === "event" && notice.date)
    .map((notice) => ({
      id: notice._id,
      kind: "event",
      day: dayOf(notice.date),
      title: notice.title,
      note: notice.department ? shortDept(notice.department) : "For everyone",
    }));
  return [...examDays, ...events]
    .filter((item) => item.day && daysLeft(item.day) >= 0)
    .sort((a, b) => a.day.localeCompare(b.day))
    .slice(0, limit);
};
