import { useCallback, useEffect, useState } from "react";
import { useSelector } from "react-redux";

// The parts of the home page a student can show, hide and move.
// [id, emoji, name, what it shows]
export const HOME_PARTS = [
  ["numbers", "🎯", "My numbers", "CGPA, credits and semester"],
  ["news", "✨", "What's new", "Next exam, latest notice, new alerts"],
  ["classes", "📅", "Your classes", "Today's classes and rooms"],
  ["quote", "💡", "News and quotes", "Notices, events and a quote of the day"],
  ["study", "📚", "Study shortcuts", "Classes, courses, results, exams"],
  ["campus", "🎈", "Campus life shortcuts", "Notices, tuition, blood bank…"],
  ["play", "🎮", "Break time", "Quick games and news for your field"],
  ["moments", "📸", "Campus moments", "Happy photos from the gallery"],
];

const DEFAULT_ORDER = HOME_PARTS.map(([id]) => id);
const DEFAULT = { order: DEFAULT_ORDER, hidden: [] };
const keyOf = (userId) => `homeLayout:${userId || "guest"}`;

// Reads the saved layout. Unknown parts are dropped, and a part added to the
// app later shows up in its normal place.
const read = (key) => {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (!saved) return DEFAULT;
    const order = (Array.isArray(saved.order) ? saved.order : []).filter(
      (id, i, all) => DEFAULT_ORDER.includes(id) && all.indexOf(id) === i,
    );
    DEFAULT_ORDER.forEach((id, i) => {
      if (!order.includes(id)) order.splice(Math.min(i, order.length), 0, id);
    });
    const hidden = (Array.isArray(saved.hidden) ? saved.hidden : []).filter(
      (id) => DEFAULT_ORDER.includes(id),
    );
    return { order, hidden };
  } catch {
    return DEFAULT;
  }
};

const write = (key, layout) => {
  try {
    localStorage.setItem(key, JSON.stringify(layout));
  } catch {
    // Private mode or full storage: the change still works until reload.
  }
};

// The student's own home layout, saved on this phone.
export const useHomeLayout = () => {
  const myId = useSelector((state) => state?.auth?.currentUser?._id);
  const key = keyOf(myId);
  const [layout, setLayout] = useState(() => read(key));

  useEffect(() => setLayout(read(key)), [key]);

  const change = useCallback(
    (makeNext) =>
      setLayout((now) => {
        const next = makeNext(now);
        write(key, next);
        return next;
      }),
    [key],
  );

  const toggle = (id) =>
    change((now) => ({
      ...now,
      hidden: now.hidden.includes(id)
        ? now.hidden.filter((x) => x !== id)
        : [...now.hidden, id],
    }));

  // Puts a part at a new place (0 is the top).
  const move = (id, to) =>
    change((now) => {
      const from = now.order.indexOf(id);
      if (from < 0 || to < 0 || to >= now.order.length || to === from) {
        return now;
      }
      const order = now.order.filter((other) => other !== id);
      order.splice(to, 0, id);
      return { ...now, order };
    });

  const reset = () => change(() => DEFAULT);

  const isDefault =
    layout.hidden.length === 0 &&
    layout.order.every((id, i) => id === DEFAULT_ORDER[i]);

  return { layout, toggle, move, reset, isDefault };
};
