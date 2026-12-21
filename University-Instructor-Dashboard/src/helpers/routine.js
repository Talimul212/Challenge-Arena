export const DAYS = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

// "1st", "2nd" ... "12th"
export const SEMESTERS = Array.from(
  { length: 12 },
  (_, i) => `${i + 1}${["st", "nd", "rd"][i] || "th"}`
);

// Old routines have the time only as text: "1st Period (9.00 am – 10.30 am)".
// Gives { start: "09:00", end: "10:30" } for the time inputs.
export const readTimes = ({ start, end, period }) => {
  if (start && end) return { start, end };
  const times = [
    ...String(period).matchAll(/(\d{1,2})[.:](\d{2})\s*(am|pm)?/gi),
  ].map(([, hour, minute, half]) => {
    const hours = half
      ? (hour % 12) + (half.toLowerCase() === "pm" ? 12 : 0)
      : Number(hour);
    return `${String(hours).padStart(2, "0")}:${minute}`;
  });
  return { start: times[0] || "", end: times[1] || "" };
};

// Old exams have "20/12/2026", new ones "2026-12-20".
export const isoDate = (date) => {
  const [day, month, year] = String(date).split("/");
  return year ? `${year}-${month}-${day}` : String(date);
};

// "Dec 20, 2026"
export const showDate = (date) => {
  const time = new Date(`${isoDate(date)}T00:00`);
  return isNaN(time)
    ? date
    : time.toLocaleDateString("en-US", { dateStyle: "medium" });
};

// Today as "2026-12-20", in the time of this computer.
export const today = () => {
  const time = new Date();
  time.setMinutes(time.getMinutes() - time.getTimezoneOffset());
  return time.toISOString().slice(0, 10);
};
