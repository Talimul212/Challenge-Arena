import { useEffect, useState } from "react";

const quotes = [
  {
    id: 1,
    des: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.",
    auth: "Malcolm X",
  },
  {
    id: 2,
    des: "The beautiful thing about learning is that no one can take it away from you.",
    auth: "B.B. King",
  },
  {
    id: 3,
    des: "The only way to learn mathematics is to do mathematics.",
    auth: "Paul Halmos",
  },
  {
    id: 4,
    des: "Learning is a treasure that will follow its owner everywhere.",
    auth: "Chinese Proverb",
  },
];

const reduceMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// A new quote every 6 seconds; tap for the next one.
const QuoteBanner = () => {
  const [current, setCurrent] = useState(0);
  const next = () => setCurrent((value) => (value + 1) % quotes.length);

  useEffect(() => {
    if (reduceMotion()) return undefined;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [current]);

  const quote = quotes[current];
  return (
    <button
      type="button"
      onClick={next}
      aria-label="Show the next quote"
      className="ui-card w-full text-left flex gap-3.5"
    >
      <span
        className="w-11 h-11 shrink-0 rounded-full bg-[#FFF4E5] flex items-center justify-center text-[22px] leading-none"
        aria-hidden="true"
      >
        💡
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-[#93530A]">
          Thought of the day
        </span>
        <span
          key={quote.id}
          className="text-[15px] leading-[22px] min-h-[66px] ui-fade"
          aria-live="polite"
        >
          “{quote.des}”
        </span>
        <span className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[#00703B]">
            {quote.auth}
          </span>
          <span className="flex gap-1" aria-hidden="true">
            {quotes.map((item, index) => (
              <span
                key={item.id}
                className={`h-1.5 rounded-full duration-300 ${
                  index === current ? "w-4 bg-[#0F7A47]" : "w-1.5 bg-[#D5DED9]"
                }`}
              />
            ))}
          </span>
        </span>
      </span>
    </button>
  );
};

export default QuoteBanner;
