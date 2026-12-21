// "Dec 16, 2026, 5:50 AM"
export const dateTime = (date) =>
  new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

// The value of a date-time input is in the time of this computer.
export const toInputTime = (date) => {
  if (!date) return "";
  const time = new Date(date);
  time.setMinutes(time.getMinutes() - time.getTimezoneOffset());
  return time.toISOString().slice(0, 16);
};
