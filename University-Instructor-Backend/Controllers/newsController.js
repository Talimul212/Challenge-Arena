// News for students: free sources picked by field, and Bangladesh education
// news. Nothing is saved in the database. Each list is kept in memory for
// 30 minutes, and Vercel's cache keeps the answer too, so the sources are
// asked only a few times an hour.
const { httpError } = require("../middleware/errors");

const FRESH = 30 * 60 * 1000; // ask the sources again after 30 minutes
const KEEP = 24 * 60 * 60 * 1000; // if a source fails, show news up to a day old
const PER_SOURCE = 10;
const MAX_ITEMS = 30;
const AGENT = "UniversityInstructorNews/1.0 (+https://university-instructor-app.vercel.app)";

// ---- Reading the sources -------------------------------------------------

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decode = (text = "") =>
  text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (all, code) => {
    if (code[0] !== "#") return ENTITIES[code.toLowerCase()] ?? all;
    const n = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : "";
  });

// Plain text only: no HTML from a feed reaches the app.
const plain = (text = "", max = 0) => {
  let out = text.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1");
  for (let i = 0; i < 2; i += 1) out = decode(out.replace(/<[^>]*>/g, " "));
  out = out.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return max && out.length > max ? `${out.slice(0, max - 1).trimEnd()}…` : out;
};

// Only web links; old "http" links become "https".
const webLink = (url = "") => {
  try {
    const link = new URL(plain(url));
    if (!["http:", "https:"].includes(link.protocol)) return "";
    link.protocol = "https:";
    return link.href;
  } catch (error) {
    return "";
  }
};

const dateOf = (text) => {
  const date = text ? new Date(plain(text)) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null;
};

const tag = (xml, name) =>
  xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"))?.[1] || "";

const attr = (xml, name, key) =>
  xml.match(new RegExp(`<${name}\\b[^>]*\\b${key}="([^"]+)"`, "i"))?.[1] || "";

const get = async (url, type = "text") => {
  const res = await fetch(url, {
    headers: { "User-Agent": AGENT, Accept: type === "json" ? "application/json" : "*/*" },
    signal: AbortSignal.timeout(7000),
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`status ${res.status}`);
  return type === "json" ? res.json() : res.text();
};

const item = ({ title, link, date, text, image, source, kind = "news" }) => ({
  title: plain(title, 160),
  link: webLink(link),
  date: dateOf(date),
  text: plain(text, 220),
  image: webLink(image),
  source,
  kind,
});

// RSS (<item>) and Atom (<entry>) feeds.
const feed = (source, url, kind = "news") => async () => {
  const xml = await get(url);
  const parts = xml.match(/<item[\s>][\s\S]*?<\/item>|<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  return parts.slice(0, PER_SOURCE).map((part) => {
    const links = part.match(/<link\b[^>]*>/gi) || [];
    const atomLink =
      links.find((one) => /rel="alternate"/i.test(one)) ||
      links.find((one) => !/\brel=/i.test(one) && /href=/i.test(one)) ||
      "";
    const image =
      attr(part, "media:content", "url") ||
      attr(part, "media:thumbnail", "url") ||
      (/<enclosure[^>]*type="image/i.test(part) ? attr(part, "enclosure", "url") : "") ||
      decode(tag(part, "description")).match(/<img[^>]+src="([^"]+)"/i)?.[1];
    return item({
      title: tag(part, "title"),
      link: tag(part, "link") || attr(atomLink, "link", "href"),
      date:
        tag(part, "pubDate") || tag(part, "published") || tag(part, "updated") || tag(part, "dc:date"),
      text: tag(part, "description") || tag(part, "summary"),
      image,
      source,
      kind,
    });
  });
};

// New papers on arXiv, for example "cat:cs.AI OR cat:cs.SE".
const arxiv = (query) =>
  feed(
    "arXiv",
    `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(query)}` +
      `&sortBy=submittedDate&sortOrder=descending&max_results=${PER_SOURCE}`,
    "paper"
  );

// The most liked DEV posts of the week with a tag.
const devTo = (topic) => async () => {
  const list = await get(
    `https://dev.to/api/articles?top=7&per_page=${PER_SOURCE}&tag=${encodeURIComponent(topic)}`,
    "json"
  );
  return (Array.isArray(list) ? list : []).map((post) =>
    item({
      title: post.title,
      link: post.url,
      date: post.published_at,
      text: post.description,
      image: post.cover_image || post.social_image,
      source: "DEV",
      kind: "post",
    })
  );
};

// "Show HN": new projects that developers made, liked by many readers.
const hackerNews = () => async () => {
  const data = await get(
    `https://hn.algolia.com/api/v1/search_by_date?tags=show_hn&numericFilters=points%3E40&hitsPerPage=${PER_SOURCE}`,
    "json"
  );
  return (data?.hits || []).map((hit) =>
    item({
      title: hit.title,
      link: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
      date: hit.created_at,
      text: `${hit.points || 0} points · ${hit.num_comments || 0} comments`,
      source: "Hacker News",
    })
  );
};

// GNews: only when GNEWS_API_KEY is set in Vercel (free plan: 100 a day).
const gnews = () => async () => {
  const key = process.env.GNEWS_API_KEY;
  if (!key) return [];
  const query = encodeURIComponent("education OR university OR students");
  const data = await get(
    `https://gnews.io/api/v4/search?q=${query}&country=bd&lang=en&sortby=publishedAt&max=${PER_SOURCE}&apikey=${key}`,
    "json"
  );
  return (data?.articles || []).map((article) =>
    item({
      title: article.title,
      link: article.url,
      date: article.publishedAt,
      text: article.description,
      image: article.image,
      source: article.source?.name || "GNews",
    })
  );
};

const guardian = (section, name) =>
  feed(`The Guardian · ${name}`, `https://www.theguardian.com/${section}/rss`);

const FEEDS = {
  cse: {
    name: "Computer science",
    sources: [devTo("programming"), hackerNews(), arxiv("cat:cs.AI OR cat:cs.SE OR cat:cs.LG")],
  },
  business: {
    name: "Business",
    sources: [guardian("uk/business", "Business"), arxiv("cat:econ.GN OR cat:q-fin.GN")],
  },
  tourism: {
    name: "Hospitality & tourism",
    sources: [feed("Skift", "https://skift.com/feed/"), guardian("uk/travel", "Travel")],
  },
  development: {
    name: "Governance & development",
    sources: [
      feed("UN News", "https://news.un.org/feed/subscribe/en/news/all/rss.xml"),
      guardian("global-development", "Global development"),
      arxiv("cat:econ.GN"),
    ],
  },
  english: {
    name: "English & literature",
    sources: [guardian("books", "Books"), guardian("education", "Education"), arxiv("cat:cs.CL")],
  },
  bd: {
    name: "Bangladesh education",
    sources: [
      feed("TBS News", "https://www.tbsnews.net/bangladesh/education/rss.xml"),
      feed("The Daily Star", "https://www.thedailystar.net/youth/education/rss.xml"),
      gnews(),
    ],
  },
};

// Newest first inside each source, then one from each source in turn, so
// one busy source does not fill the whole list.
const mix = (lists) => {
  const sorted = lists.map((list) =>
    list
      .filter((one) => one.title && one.link)
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
  );
  const out = [];
  const seen = new Set();
  for (let i = 0; out.length < MAX_ITEMS && sorted.some((list) => i < list.length); i += 1) {
    sorted.forEach((list) => {
      const one = list[i];
      if (!one || out.length >= MAX_ITEMS) return;
      const key = one.link.replace(/[?#].*$/, "");
      if (seen.has(key)) return;
      seen.add(key);
      out.push(one);
    });
  }
  return out;
};

const memory = new Map(); // feed -> { at, next, data, loading }
const RETRY = 5 * 60 * 1000; // when every source fails, try again in 5 minutes

const load = async (name) => {
  const { sources } = FEEDS[name];
  const results = await Promise.allSettled(sources.map((source) => source()));
  results.forEach((result, i) => {
    if (result.status === "rejected") {
      // Only the reason: a URL could hold the GNews key.
      console.warn(`news: source ${i + 1} of "${name}" failed: ${result.reason?.message}`);
    }
  });
  const items = mix(results.map((result) => (result.status === "fulfilled" ? result.value : [])));
  return { feed: name, name: FEEDS[name].name, items, updatedAt: new Date().toISOString() };
};

const newsOf = async (name) => {
  const saved = memory.get(name) || {};
  if (saved.data && Date.now() < saved.next) return saved.data;
  if (saved.loading) return saved.loading;
  const loading = load(name)
    .then((data) => {
      const now = Date.now();
      // Every source failed: keep showing the older news for up to a day.
      const keepOld = !data.items.length && saved.data?.items.length && now - saved.at < KEEP;
      if (keepOld) {
        memory.set(name, { at: saved.at, next: now + RETRY, data: saved.data });
        return saved.data;
      }
      // Nothing at all: keep nothing, so the next visit tries again.
      if (data.items.length) memory.set(name, { at: now, next: now + FRESH, data });
      else memory.delete(name);
      return data;
    })
    .finally(() => {
      if (memory.get(name)?.loading !== loading) return;
      if (saved.data) memory.set(name, saved);
      else memory.delete(name);
    });
  memory.set(name, { ...saved, loading });
  return loading;
};

// GET /news/:feed  (cse, business, tourism, development, english, bd)
const getNews = async (req, res) => {
  const name = req.params.feed;
  if (!Object.prototype.hasOwnProperty.call(FEEDS, name)) {
    throw httpError(404, "There is no such news list.");
  }
  const data = await newsOf(name);
  if (!data.items.length) throw httpError(502, "News is not available right now. Please try again later.");
  res.set("Cache-Control", "public, max-age=300, s-maxage=1800, stale-while-revalidate=86400");
  res.json({ status: true, data });
};

module.exports = { getNews, plain, webLink, mix, FEEDS };
