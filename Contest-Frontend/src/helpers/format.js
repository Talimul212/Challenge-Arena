// "Dec 16"
export const shortDate = (date) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// "5:50 AM"
export const shortTime = (date) =>
  new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

// "Dec 16 at 5:50 AM"
export const dateTime = (date) => `${shortDate(date)} at ${shortTime(date)}`;

// "B.Sc. in Computer Science & Engineering (CSE)" -> "CSE"
// "Bachelor of English" -> "English"
export const shortDepartment = (name = "") =>
  name.match(/\(([^)]+)\)/)?.[1]?.trim() || name.replace(/^Bachelor of /i, "");
