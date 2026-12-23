import { plural } from "./ui";

// "Dec 16, 2026, 5:50 AM"
export const dateTime = (date) =>
  new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

// "just now", "5 min ago", "3 hours ago", "in 2 days", or the date when it is
// more than a month away.
export const fromNow = (date) => {
  const time = new Date(date);
  if (isNaN(time)) return "";
  const ms = time - Date.now();
  const min = Math.round(Math.abs(ms) / 6e4);
  if (min < 1) return "just now";
  if (min >= 60 * 24 * 31) {
    return time.toLocaleDateString("en-US", { dateStyle: "medium" });
  }
  const text =
    min < 60
      ? `${min} min`
      : min < 60 * 24
        ? plural(Math.round(min / 60), "hour")
        : plural(Math.round(min / (60 * 24)), "day");
  return ms < 0 ? `${text} ago` : `in ${text}`;
};

// The value of a date-time input is in the time of this computer.
export const toInputTime = (date) => {
  if (!date) return "";
  const time = new Date(date);
  time.setMinutes(time.getMinutes() - time.getTimezoneOffset());
  return time.toISOString().slice(0, 16);
};
