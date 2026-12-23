// "Dec 16"
export const shortDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

// "5:50 AM"
export const shortTime = (date) =>
  new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

// "Dec 16 at 5:50 AM"
export const dateTime = (date) => `${shortDate(date)} at ${shortTime(date)}`;

// "Just now", "5 min ago", "3 h ago", "Yesterday", then "Dec 16"
export const timeAgo = (date) => {
  const seconds = (Date.now() - new Date(date).getTime()) / 1000;
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  if (seconds < 2 * 86400) return "Yesterday";
  return shortDate(date);
};

// "B.Sc. in Computer Science & Engineering (CSE)" -> "CSE"
// "Bachelor of English" -> "English"
export const shortDepartment = (name = "") =>
  name.match(/\(([^)]+)\)/)?.[1]?.trim() || name.replace(/^Bachelor of /i, "");

// The badge on a chat from the dashboard: "Admin", "Teacher" or "Staff".
export const staffLabel = (role) =>
  ({ admin: "Admin", teacher: "Teacher" })[role] || "Staff";

// 950, "1.2K", "3M": short numbers for counts.
export const shortCount = (n) => {
  if (n < 1000) return String(n);
  if (n < 1e6) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
};

// The reactions on a chat message (the server accepts only these).
export const CHAT_REACTIONS = ["👍", "❤️", "😂", "😮", "😢"];
