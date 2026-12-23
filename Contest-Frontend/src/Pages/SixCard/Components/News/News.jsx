/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { LuRefreshCw, LuWifiOff } from "react-icons/lu";
import PageHero, { HeroStat } from "../../../../Components/Common/PageHero";
import Tabs from "../../../../Components/Common/Tabs";
import EmptyState from "../../../../Components/Common/EmptyState";
import { vercel } from "../../../../helpers/api";
import { shortDepartment, timeAgo } from "../../../../helpers/format";

// [list, emoji, name on the chip]
const FIELDS = [
  ["cse", "💻", "CSE"],
  ["business", "📈", "Business"],
  ["tourism", "🏨", "Tourism"],
  ["development", "🌍", "Development"],
  ["english", "📖", "English"],
];

// "B.Sc. in Computer Science & Engineering (CSE)" -> "cse"
const fieldOf = (department = "") => {
  const short = shortDepartment(department).toUpperCase();
  if (short === "BBA" || short === "MBA") return "business";
  if (short === "HTM") return "tourism";
  if (short === "GDS") return "development";
  if (short.includes("ENGLISH")) return "english";
  return "cse";
};

const KIND = {
  news: ["📰", "News", "bg-[#E8F5FF]"],
  paper: ["📄", "Research paper", "bg-[#F1ECFF]"],
  post: ["✍️", "Article", "bg-[#FFF1DB]"],
};

const FRESH = 15 * 60 * 1000; // ask again after 15 minutes
const keyOf = (feed) => `news:${feed}`;

const readSaved = (feed) => {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(feed)) || "null");
    return Array.isArray(saved?.data?.items) ? saved : null;
  } catch {
    return null;
  }
};

const save = (feed, saved) => {
  try {
    localStorage.setItem(keyOf(feed), JSON.stringify(saved));
  } catch {
    // Full storage: the news still shows until the page closes.
  }
};

// The news of one list. Saved news shows at once; new news comes after.
// A plain request with no login token, so one cached copy serves everyone.
const useNews = (feed) => {
  const [state, setState] = useState(() => ({
    saved: readSaved(feed),
    isLoading: false,
    error: "",
  }));
  const [asks, setAsks] = useState(0);
  const forceRef = useRef(false);

  useEffect(() => {
    const saved = readSaved(feed);
    const force = forceRef.current;
    forceRef.current = false;
    if (saved && !force && Date.now() - saved.at < FRESH) {
      setState({ saved, isLoading: false, error: "" });
      return undefined;
    }
    setState({ saved, isLoading: true, error: "" });
    const stop = new AbortController();
    let isGone = false;
    let isSlow = false;
    const timer = setTimeout(() => {
      isSlow = true;
      stop.abort();
    }, 20000);
    fetch(`${vercel}/api/v1/news/${feed}`, { signal: stop.signal })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok || !body?.data) {
          throw new Error(body?.error || "News is not available right now.");
        }
        const next = { at: Date.now(), data: body.data };
        save(feed, next);
        if (!isGone) setState({ saved: next, isLoading: false, error: "" });
      })
      .catch((error) => {
        if (isGone) return;
        const offline = navigator.onLine === false;
        setState((now) => ({
          ...now,
          isLoading: false,
          error: offline
            ? "You are offline."
            : isSlow
              ? "The news took too long to load."
              : error instanceof TypeError
                ? "Can't reach the news server."
                : error.message || "News is not available right now.",
        }));
      })
      .finally(() => clearTimeout(timer));
    return () => {
      isGone = true;
      clearTimeout(timer);
      stop.abort();
    };
  }, [feed, asks]);

  const refresh = useCallback(() => {
    forceRef.current = true;
    setAsks((n) => n + 1);
  }, []);

  return { ...state, refresh };
};

const Thumb = ({ image, kind }) => {
  const [isBroken, setIsBroken] = useState(false);
  const [emoji, , background] = KIND[kind] || KIND.news;
  if (image && !isBroken) {
    return (
      <img
        src={image}
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setIsBroken(true)}
        className="w-[72px] h-[72px] shrink-0 rounded-2xl object-cover bg-[#EEF2F0]"
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`w-[72px] h-[72px] shrink-0 rounded-2xl flex items-center justify-center text-[28px] ${background}`}
    >
      {emoji}
    </span>
  );
};

const Meta = ({ story }) => {
  const [, kindName] = KIND[story.kind] || KIND.news;
  return (
    <span className="block text-[12px] leading-4 ui-muted mt-1 truncate">
      {story.kind !== "news" && (
        <span className="font-semibold text-[#5B3FB0]">{kindName} · </span>
      )}
      {story.source}
      {story.date && ` · ${timeAgo(story.date)}`}
    </span>
  );
};

// The first story with a photo: a big card.
const TopStory = ({ story }) => {
  const [isBroken, setIsBroken] = useState(false);
  return (
    <a
      href={story.link}
      target="_blank"
      rel="noopener noreferrer"
      className="ui-card !p-0 overflow-hidden block active:scale-[0.99] duration-150"
    >
      {!isBroken && (
        <img
          src={story.image}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setIsBroken(true)}
          className="w-full aspect-[16/9] object-cover bg-[#EEF2F0]"
        />
      )}
      <span className="block p-4">
        <span className="inline-flex items-center h-6 px-2.5 rounded-full bg-[#E7F8EF] text-[12px] font-semibold text-[#00703B]">
          ✨ Top story
        </span>
        <span className="block text-[17px] font-bold leading-6 mt-2 line-clamp-3">
          {story.title}
        </span>
        {story.text && (
          <span className="block text-[14px] leading-5 text-[#4F5F57] mt-1 line-clamp-2">
            {story.text}
          </span>
        )}
        <Meta story={story} />
      </span>
    </a>
  );
};

const Story = ({ story }) => (
  <li>
    <a
      href={story.link}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-[18px] active:bg-[#F4F7F5] duration-150"
    >
      <Thumb image={story.image} kind={story.kind} />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-5 line-clamp-2">
          {story.title}
        </span>
        {story.text && (
          <span className="block text-[13px] leading-[18px] text-[#5B6B63] mt-0.5 line-clamp-1">
            {story.text}
          </span>
        )}
        <Meta story={story} />
      </span>
    </a>
  </li>
);

const Loading = () => (
  <div role="status" aria-busy="true" className="ui-card !p-1.5">
    <span className="sr-only">Loading the news...</span>
    {[0, 1, 2, 3, 4].map((n) => (
      <div key={n} className="flex gap-3 p-3 animate-pulse" aria-hidden="true">
        <span className="w-[72px] h-[72px] shrink-0 rounded-2xl bg-[#EEF2F0]" />
        <span className="flex-1 flex flex-col gap-2 pt-1">
          <span className="h-3.5 rounded-full bg-[#EEF2F0] w-[92%]" />
          <span className="h-3.5 rounded-full bg-[#EEF2F0] w-[70%]" />
          <span className="h-3 rounded-full bg-[#F2F5F3] w-[40%] mt-1" />
        </span>
      </div>
    ))}
  </div>
);

// News for students: their own field, and education news from Bangladesh.
const News = () => {
  const department = useSelector(
    (state) => state?.auth?.currentUser?.department,
  );
  const myField = fieldOf(department);
  const [tab, setTab] = useState("field");
  const [field, setField] = useState(myField);
  const feed = tab === "bd" ? "bd" : field;
  const news = useNews(feed);

  const items = news.saved?.data?.items || [];
  const topIndex = items.findIndex((story) => story.image);
  const top = topIndex >= 0 ? items[topIndex] : null;
  const rest = items.filter((_, i) => i !== topIndex);
  const sources = [...new Set(items.map((story) => story.source))];
  const fields = [
    ...FIELDS.filter(([key]) => key === myField),
    ...FIELDS.filter(([key]) => key !== myField),
  ];

  return (
    <div className="flex flex-col gap-4 pt-1">
      <PageHero
        name="News"
        label="Fresh every half hour"
        title="News for you"
        text="Stories from your field and from education in Bangladesh. Tap one to read it on the news site."
        emoji="🗞️"
        theme="blue"
      >
        <div className="flex flex-wrap gap-2 mt-3">
          <HeroStat>
            🎯 Picked for {shortDepartment(department || "") || "you"}
          </HeroStat>
          <HeroStat>🆓 Free sources</HeroStat>
        </div>
      </PageHero>

      <Tabs
        label="News lists"
        options={[
          ["field", "Your field"],
          ["bd", "Bangladesh"],
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === "field" && (
        <div
          role="group"
          aria-label="Pick a field"
          className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4"
        >
          {fields.map(([key, emoji, name]) => (
            <button
              key={key}
              type="button"
              aria-pressed={field === key}
              onClick={() => setField(key)}
              className={`shrink-0 h-10 px-3.5 rounded-full text-[14px] font-semibold border flex items-center gap-1.5 duration-150 ${
                field === key
                  ? "bg-[#0A6AA8] border-[#0A6AA8] text-white"
                  : "bg-white border-[#E3E9E6] text-[#13201A]"
              }`}
            >
              <span aria-hidden="true">{emoji}</span>
              {name}
              {key === myField && (
                <span
                  className={`text-[11px] font-semibold px-1.5 rounded-full ${
                    field === key
                      ? "bg-white/20"
                      : "bg-[#E8F5FF] text-[#0A6AA8]"
                  }`}
                >
                  yours
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 -mt-1 px-1">
        <p className="text-[13px] ui-muted" aria-live="polite">
          {news.isLoading
            ? "Checking for new stories..."
            : news.saved
              ? `${news.saved.data.name} · updated ${timeAgo(news.saved.at).toLowerCase()}`
              : ""}
        </p>
        <button
          type="button"
          onClick={news.refresh}
          disabled={news.isLoading}
          aria-label="Check for new stories"
          className="w-10 h-10 shrink-0 rounded-full bg-white flex items-center justify-center text-[#0A6AA8] shadow-[0_1px_2px_rgba(19,32,26,0.08)] disabled:opacity-60"
        >
          <LuRefreshCw
            size={18}
            className={news.isLoading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {news.error && items.length > 0 && (
        <p
          role="status"
          className="rounded-2xl bg-[#FFF6E5] px-3.5 py-2.5 text-[13px] leading-[18px] text-[#7A4B00]"
        >
          {news.error} Showing the news saved on this phone.
        </p>
      )}

      {items.length === 0 && news.isLoading && <Loading />}

      {items.length === 0 && !news.isLoading && (
        <EmptyState
          icon={LuWifiOff}
          emoji="📡"
          title="Can't load the news"
          text={news.error || "News is not available right now."}
          action={{ label: "Try again", onClick: news.refresh }}
        />
      )}

      {top && <TopStory key={top.link} story={top} />}

      {rest.length > 0 && (
        <ul className="ui-card !p-1.5 flex flex-col" aria-label="Stories">
          {rest.map((story) => (
            <Story key={story.link} story={story} />
          ))}
        </ul>
      )}

      {sources.length > 0 && (
        <p className="text-[12px] leading-4 ui-muted text-center px-4">
          From {sources.join(", ")}. Stories open on their own sites.
        </p>
      )}
    </div>
  );
};

export default News;
