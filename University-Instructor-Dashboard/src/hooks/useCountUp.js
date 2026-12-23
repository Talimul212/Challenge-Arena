import { useEffect, useRef, useState } from "react";

const calm = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// A number that counts up to its new value in a short moment.
// People who turn off motion see the number at once.
export const useCountUp = (target, ms = 700) => {
  const isNumber = typeof target === "number" && isFinite(target);
  const [value, setValue] = useState(isNumber && !calm() ? 0 : target);
  const from = useRef(0);

  useEffect(() => {
    if (!isNumber || calm()) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const begin = from.current;
    let frame;
    const step = (now) => {
      const t = Math.min(1, (now - start) / ms);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(begin + (target - begin) * eased));
      if (t < 1) frame = requestAnimationFrame(step);
      else from.current = target;
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, isNumber, ms]);

  return value;
};
