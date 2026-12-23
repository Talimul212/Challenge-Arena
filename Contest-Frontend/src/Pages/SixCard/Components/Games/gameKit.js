import { useCallback, useState } from "react";

// The two players on one phone: green and blue, like the app.
export const COLORS = [
  { color: "#0F7A47", soft: "#E7F8EF" },
  { color: "#0A6AA8", soft: "#E8F5FF" },
];

export const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

export const random = (min, max) =>
  min + Math.floor(Math.random() * (max - min + 1));

// A short shake of the phone, where the phone allows it.
export const buzz = (ms = 25) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    // Not on this phone.
  }
};

const bestKey = (id) => `gameBest:${id}`;

export const readBest = (id) => {
  try {
    const n = Number(localStorage.getItem(bestKey(id)));
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
};

// The best score on this phone. offer(score) saves it if it is better and
// says so. For "fewest moves", lower is better.
export const useBest = (id, isLowerBetter = false) => {
  const [best, setBest] = useState(() => readBest(id));
  const offer = useCallback(
    (score) => {
      const now = readBest(id);
      const isBetter =
        score > 0 &&
        (now === null || (isLowerBetter ? score < now : score > now));
      if (isBetter) {
        try {
          localStorage.setItem(bestKey(id), String(score));
        } catch {
          // Full storage: the best score is not kept.
        }
        setBest(score);
      }
      return isBetter;
    },
    [id, isLowerBetter],
  );
  return [best, offer];
};
