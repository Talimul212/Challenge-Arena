import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuChevronRight, LuPlay } from "react-icons/lu";
import { publicRequest } from "../../requestMethod";
import { onRealtime } from "../../helpers/realtime";
import { imageUrl } from "../../helpers/imageUrl";
import Sheet from "../Common/Sheet";

// The slider at the top of the home page. The dashboard adds the slides:
// emergency notices (always first), events, upcoming programs, ads and
// quotes. Without quotes from the dashboard, these ones are shown.
const QUOTES = [
  {
    _id: "q1",
    kind: "quote",
    text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.",
    author: "Malcolm X",
  },
  {
    _id: "q2",
    kind: "quote",
    text: "The beautiful thing about learning is that no one can take it away from you.",
    author: "B.B. King",
  },
  {
    _id: "q3",
    kind: "quote",
    text: "The only way to learn mathematics is to do mathematics.",
    author: "Paul Halmos",
  },
  {
    _id: "q4",
    kind: "quote",
    text: "Learning is a treasure that will follow its owner everywhere.",
    author: "Chinese Proverb",
  },
];

// [emoji, label, card colors, label color]
const LOOK = {
  quote: [
    "💡",
    "Thought of the day",
    "bg-white",
    "text-[#93530A]",
    "bg-[#FFF4E5]",
  ],
  ad: [
    "📣",
    "From the university",
    "bg-gradient-to-br from-[#E8F5FF] to-[#F7FBFF]",
    "text-[#0A6AA8]",
    "bg-white",
  ],
  event: [
    "🎉",
    "Event",
    "bg-gradient-to-br from-[#E7F8EF] to-[#F6FBF8]",
    "text-[#00703B]",
    "bg-white",
  ],
  program: [
    "🗓️",
    "Upcoming program",
    "bg-gradient-to-br from-[#F1ECFF] to-[#FBF9FF]",
    "text-[#5B3FB0]",
    "bg-white",
  ],
  emergency: [
    "🚨",
    "Emergency notice",
    "bg-[#FDECEC] shadow-[inset_0_0_0_2px_#F4B4AE]",
    "text-[#B42318]",
    "bg-white",
  ],
};

const CACHE = "homeSlides";
const readCache = () => {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

const reduceMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const dayOf = (date) =>
  new Date(date).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

// "Today", "Tomorrow", "In 5 days".
const whenOf = (date) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const days = Math.round(
    (new Date(date).setHours(0, 0, 0, 0) - start) / 864e5,
  );
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `In ${days} days`;
  return null;
};

const withQuotes = (list) =>
  list.some((slide) => slide.kind === "quote") ? list : [...list, ...QUOTES];

const QuoteBanner = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState(() => withQuotes(readCache()));
  const [current, setCurrent] = useState(0);
  const touch = useRef(null);
  const [isHeld, setIsHeld] = useState(false);
  const [video, setVideo] = useState(null); // the slide whose video plays
  const count = slides.length;
  const slide = slides[current % count] || QUOTES[0];

  const load = useCallback(async () => {
    try {
      const res = await publicRequest.get("/slides");
      const list = res.data.data || [];
      localStorage.setItem(CACHE, JSON.stringify(list));
      const fresh = withQuotes(list);
      // A new first slide (like a new emergency notice) shows at once.
      setSlides((old) => {
        if (old[0]?._id !== fresh[0]?._id) setCurrent(0);
        return fresh;
      });
    } catch {
      // Offline: the saved slides stay.
    }
  }, []);

  useEffect(() => {
    load();
    return onRealtime("slides", load);
  }, [load]);

  const go = useCallback(
    (step) => setCurrent((now) => (now + step + count) % count),
    [count],
  );

  // A new slide every 6 seconds (10 for an emergency), not while held or
  // while a video plays.
  useEffect(() => {
    if (reduceMotion() || isHeld || video || count < 2) return undefined;
    const timer = setTimeout(
      () => go(1),
      slide.kind === "emergency" ? 10000 : 6000,
    );
    return () => clearTimeout(timer);
  }, [current, isHeld, video, count, slide.kind, go]);

  // A video plays only when tapped, so the slider uses no data for it.
  const open = () => {
    if (slide.video?.url) return setVideo(slide);
    if (!slide.link) return go(1);
    if (slide.link.startsWith("/")) return navigate(slide.link);
    window.open(slide.link, "_blank", "noopener,noreferrer");
    return undefined;
  };

  const onTouchStart = (e) => {
    touch.current = e.touches[0].clientX;
    setIsHeld(true);
  };
  const onTouchEnd = (e) => {
    setIsHeld(false);
    const start = touch.current;
    touch.current = null;
    if (start === null) return;
    const moved = e.changedTouches[0].clientX - start;
    if (Math.abs(moved) > 40) {
      e.preventDefault(); // a swipe, not a tap
      go(moved < 0 ? 1 : -1);
    }
  };

  const [emoji, label, card, ink, bubble] = LOOK[slide.kind] || LOOK.quote;
  const when = slide.date && whenOf(slide.date);
  const isQuote = slide.kind === "quote";
  const picture = slide.photoURL?.filename
    ? imageUrl(slide.photoURL)
    : slide.video?.thumb;
  return (
    <section aria-label="News and quotes" aria-roledescription="carousel">
      <button
        type="button"
        onClick={open}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        aria-label={
          slide.video?.url
            ? `${label}: play the video`
            : slide.link
              ? `${label}: open`
              : "Show the next slide"
        }
        className={`ui-card w-full text-left block duration-300 ${card}`}
      >
        {picture && (
          <span
            key={`p-${slide._id}`}
            className="relative block mb-3 overflow-hidden rounded-[18px] bg-white/60 ui-fade"
          >
            {slide.fit === "fit" && (
              <img
                src={picture}
                alt=""
                className="absolute inset-0 h-full w-full object-cover scale-110 blur-xl opacity-60"
              />
            )}
            <img
              src={picture}
              alt=""
              className={`relative block w-full aspect-[16/9] ${
                slide.fit === "fit" ? "object-contain" : "object-cover"
              }`}
            />
            {slide.video?.url && (
              <span className="absolute inset-0 grid place-items-center">
                <span className="w-12 h-12 rounded-full bg-black/55 text-white grid place-items-center">
                  <LuPlay size={22} aria-hidden="true" />
                </span>
              </span>
            )}
          </span>
        )}
        <span className="flex gap-3.5">
          <span
            className={`w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-[22px] leading-none ${bubble} ${
              slide.kind === "emergency" ? "animate-pulse" : ""
            }`}
            aria-hidden="true"
          >
            {emoji}
          </span>
          <span
            key={slide._id}
            className="flex-1 min-w-0 flex flex-col gap-1 ui-fade"
          >
            <span className="flex items-center gap-2">
              <span className={`text-[12px] font-bold ${ink}`}>{label}</span>
              {slide.date && (
                <span className="text-[11px] font-semibold text-[#4F5F57] bg-white/80 rounded-full px-2 py-0.5">
                  {dayOf(slide.date)}
                  {when && ` · ${when}`}
                </span>
              )}
            </span>
            {slide.title && (
              <span className="text-[16px] font-bold leading-[21px] text-[#13201A]">
                {slide.title}
              </span>
            )}
            <span
              className={`leading-[21px] ${
                isQuote
                  ? "text-[15px] min-h-[63px]"
                  : "text-[14px] text-[#2B3A33] line-clamp-3"
              }`}
              aria-live="polite"
            >
              {isQuote ? `“${slide.text}”` : slide.text}
            </span>
            <span className="flex items-center justify-between gap-2 mt-0.5">
              <span
                className={`text-[13px] font-semibold truncate ${isQuote ? "text-[#00703B]" : ink}`}
              >
                {slide.link ? (
                  <span className="inline-flex items-center gap-0.5">
                    {slide.author || "Open"}{" "}
                    <LuChevronRight size={15} aria-hidden="true" />
                  </span>
                ) : (
                  slide.author
                )}
              </span>
              {count > 1 && (
                <span className="flex gap-1 shrink-0" aria-hidden="true">
                  {slides.slice(0, 10).map((item, index) => (
                    <span
                      key={item._id}
                      className={`h-1.5 rounded-full duration-300 ${
                        index === current % count
                          ? "w-4 bg-[#0F7A47]"
                          : "w-1.5 bg-[#D5DED9]"
                      }`}
                    />
                  ))}
                </span>
              )}
            </span>
          </span>
        </span>
      </button>
      <p className="sr-only" aria-live="polite">
        Slide {(current % count) + 1} of {count}
      </p>
      <Sheet
        isOpen={!!video}
        handleClose={() => setVideo(null)}
        title={video?.title || "Video"}
      >
        {video && (
          <div className="flex flex-col gap-3">
            <video
              src={video.video.url}
              poster={video.video.thumb}
              controls
              autoPlay
              playsInline
              className="w-full rounded-[18px] bg-black aspect-video"
            />
            <p className="text-[14px] leading-[21px] text-[#2B3A33]">
              {video.text}
            </p>
            {video.link && (
              <button
                type="button"
                onClick={() => {
                  const link = video.link;
                  setVideo(null);
                  if (link.startsWith("/")) navigate(link);
                  else window.open(link, "_blank", "noopener,noreferrer");
                }}
                className="ui-btn self-start"
              >
                {video.author || "Open"}
              </button>
            )}
          </div>
        )}
      </Sheet>
    </section>
  );
};

export default QuoteBanner;
