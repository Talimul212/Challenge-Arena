import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// When the student last opened the notifications, saved on this phone.
// The first time, everything of the last 3 days counts as new.
const EVENT = "ui:notifications-seen";
const keyOf = (id) => `notificationsSeen:${id}`;

export const seenAt = (id) => {
  const saved = Number(localStorage.getItem(keyOf(id)));
  if (saved) return saved;
  const start = Date.now() - 3 * 864e5;
  localStorage.setItem(keyOf(id), String(start));
  return start;
};

export const markSeen = (id) => {
  if (!id) return;
  localStorage.setItem(keyOf(id), String(Date.now()));
  window.dispatchEvent(new Event(EVENT));
};

// The student's own posts and requests are not news for them.
export const isForMe = (item, myId) => !item?.from || item.from !== myId;

// How many notifications came after the student last looked.
export const useUnread = () => {
  const myId = useSelector((state) => state?.auth?.currentUser?._id);
  const items = useSelector(
    (state) => state?.campus?.lists?.notifications?.data,
  );
  const [seen, setSeen] = useState(() => (myId ? seenAt(myId) : 0));
  useEffect(() => {
    if (!myId) return undefined;
    const update = () => setSeen(seenAt(myId));
    update();
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, [myId]);
  if (!myId) return 0;
  return (items || []).filter(
    (item) => isForMe(item, myId) && new Date(item.createdAt).getTime() > seen,
  ).length;
};

// An emoji that shows what a notification is about.
export const emojiOf = ({ link = "", text = "" } = {}) => {
  if (link.includes("examSchedules")) return "📝";
  if (link.includes("classes")) return "📅";
  if (link.includes("noticeEvent"))
    return text.startsWith("Event") ? "🎉" : "📢";
  if (link.includes("bloodBank")) return "🩸";
  if (link.includes("completeCourse")) return "🎓";
  if (link.includes("gellary")) return "📸";
  if (link.includes("tuition")) return "📚";
  if (link.includes("newsfeed")) {
    if (text.includes(" liked your post")) return "👍";
    if (text.includes(" loved your post")) return "❤️";
    const reacted = text.match(/ reacted (\S+) to your post/);
    if (reacted) return reacted[1];
    if (text.includes(" commented: ") || text.includes(" replied to your"))
      return "💬";
    if (text.includes(" asked: ")) return "📊";
    return "✍️";
  }
  return "🔔";
};
