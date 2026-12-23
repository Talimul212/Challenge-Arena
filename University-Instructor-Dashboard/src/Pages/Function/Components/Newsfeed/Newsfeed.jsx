/* eslint-disable react/prop-types */
import { useMemo, useState } from "react";
import {
  LuBarChart3,
  LuChevronDown,
  LuImage,
  LuMessageCircle,
  LuNewspaper,
  LuReply,
  LuSparkles,
} from "react-icons/lu";
import { toast } from "react-toastify";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import PhotoViewer from "../../../../Components/Common/PhotoViewer";
import RowActions from "../../../../Components/Common/RowActions";
import SearchBox from "../../../../Components/Common/SearchBox";
import Segments from "../../../../Components/Common/Segments";
import StudentAvatar from "../../../../Components/Common/StudentAvatar";
import { vercel } from "../../../../helpers/api";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { dateTime, fromNow } from "../../../../helpers/format";
import { remove } from "../../../../helpers/send";
import { BTN_LIGHT, PANEL, plural } from "../../../../helpers/ui";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";
import { can } from "../../../../helpers/access";
import { publicRequest } from "../../../../requestMethod";

const PAGE = 20; // posts the backend sends at a time
const EMOJI = { like: "👍", love: "❤️", care: "🥰", angry: "😡" };
const NAME = { like: "Like", love: "Love", care: "Care", angry: "Angry" };
const nameOf = (person) => person?.name || "Former student";
const photoOf = (post) =>
  post.photoURL?.filename ? `${vercel}/images/${post.photoURL.filename}` : "";
const sumOf = (counts = {}) =>
  Object.values(counts).reduce((all, count) => all + count, 0);

const KINDS = {
  all: () => true,
  post: (post) => post.kind !== "poll",
  poll: (post) => post.kind === "poll",
  photo: (post) => !!post.photoURL?.filename,
};

// "👍❤️ 5" — the kinds people reacted with, most used first.
const Reactions = ({ counts = {}, small = false }) => {
  const kinds = Object.keys(EMOJI)
    .filter((kind) => counts[kind])
    .sort((a, b) => counts[b] - counts[a]);
  if (!kinds.length) return null;
  const label = kinds.map((kind) => `${counts[kind]} ${NAME[kind]}`).join(", ");
  return (
    <span
      title={label}
      aria-label={label}
      className={`inline-flex items-center gap-1 font-semibold text-slate-600 ${small ? "text-[11px]" : "text-sm"}`}
    >
      <span aria-hidden="true" className="flex -space-x-1">
        {kinds.map((kind) => (
          <span
            key={kind}
            className={`grid place-items-center rounded-full bg-white ring-2 ring-white ${small ? "h-4 w-4 text-[10px]" : "h-6 w-6 text-sm"}`}
          >
            {EMOJI[kind]}
          </span>
        ))}
      </span>
      <span aria-hidden="true">{sumOf(counts)}</span>
    </span>
  );
};

// A poll: one bar for each option, the most voted one in green.
const Poll = ({ options = [] }) => {
  const total = options.reduce((all, option) => all + option.votes, 0);
  const top = Math.max(0, ...options.map((option) => option.votes));
  return (
    <div className="mt-3 space-y-2">
      {options.map((option) => {
        const share = total ? Math.round((option.votes / total) * 100) : 0;
        const isTop = total > 0 && option.votes === top;
        return (
          <div
            key={option.text}
            className="relative overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-200/70"
          >
            <span
              aria-hidden="true"
              style={{ width: `${share}%` }}
              className={`absolute inset-y-0 left-0 ${isTop ? "bg-[#CDEFD9]" : "bg-slate-200/70"}`}
            />
            <span className="relative flex items-center justify-between gap-3 px-3 py-2 text-sm">
              <span className="min-w-0 break-words font-semibold text-slate-800">
                {option.text}
              </span>
              <span className="shrink-0 text-xs font-bold text-slate-600">
                {share}% · {plural(option.votes, "vote")}
              </span>
            </span>
          </div>
        );
      })}
      <p className="text-xs text-slate-500">{plural(total, "vote")} in all</p>
    </div>
  );
};

// One comment, with the replies under it.
const Comment = ({ comment, replies, byId }) => {
  const parent = comment.replyTo && byId.get(String(comment.replyTo));
  return (
    <li>
      <div className="flex items-start gap-2.5">
        <StudentAvatar student={comment.user} className="h-8 w-8 text-xs" />
        <div className="min-w-0 flex-1">
          <div className="inline-block max-w-full rounded-2xl rounded-tl-md bg-slate-100/90 px-3 py-2">
            <p className="text-xs font-bold text-[#0B1F14]">
              {nameOf(comment.user)}
            </p>
            {parent && parent.replyTo && (
              <p className="flex items-center gap-1 text-[11px] text-slate-500">
                <LuReply size={11} aria-hidden="true" />
                to {nameOf(parent.user)}
              </p>
            )}
            <p className="whitespace-pre-wrap break-words text-sm text-slate-800">
              {comment.text}
            </p>
          </div>
          <p className="mt-1 flex items-center gap-2 px-2 text-[11px] text-slate-500">
            <span title={dateTime(comment.createdAt)}>
              {fromNow(comment.createdAt)}
            </span>
            <Reactions counts={comment.reactions} small />
          </p>
        </div>
      </div>
      {replies?.length > 0 && (
        <ul className="ms-10 mt-2 space-y-2 border-s-2 border-slate-100 ps-3">
          {replies.map((reply) => (
            <Comment key={reply._id} comment={reply} byId={byId} />
          ))}
        </ul>
      )}
    </li>
  );
};

// The comments as threads: every reply sits under the comment it started
// from, even a reply to a reply.
const Comments = ({ comments }) => {
  const byId = new Map(comments.map((item) => [String(item._id), item]));
  const rootOf = (item) => {
    let at = item;
    for (let i = 0; i < 20 && at.replyTo && byId.has(String(at.replyTo)); i++)
      at = byId.get(String(at.replyTo));
    return at;
  };
  const roots = [];
  const replies = new Map();
  comments.forEach((item) => {
    const root = rootOf(item);
    if (root === item) roots.push(item);
    else replies.set(root._id, [...(replies.get(root._id) || []), item]);
  });
  return (
    <ul className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      {roots.map((item) => (
        <Comment
          key={item._id}
          comment={item}
          replies={replies.get(item._id)}
          byId={byId}
        />
      ))}
    </ul>
  );
};

const Post = ({ post, canDelete, onDelete, onPhoto }) => {
  const [isOpen, setIsOpen] = useState(false);
  const photo = photoOf(post);
  const comments = post.comments || [];
  const isPoll = post.kind === "poll";
  return (
    <article data-card className={`${PANEL} p-5`}>
      <header className="flex items-start gap-3">
        <StudentAvatar
          student={post.author}
          className="h-11 w-11 text-sm ring-2 ring-white"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold text-[#0B1F14]">
            {nameOf(post.author)}
          </p>
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
            <span title={dateTime(post.createdAt)}>
              {fromNow(post.createdAt)}
            </span>
            {isPoll && (
              <span className="rounded-full bg-[#E4F0FB] px-2 py-0.5 text-[11px] font-bold text-[#1F5F99]">
                Poll
              </span>
            )}
          </p>
        </div>
        {canDelete && <RowActions className="" onDelete={onDelete} />}
      </header>

      {post.text && (
        <p
          className={`mt-3 whitespace-pre-wrap break-words text-slate-800 ${isPoll ? "font-semibold" : ""}`}
        >
          {post.text}
        </p>
      )}
      {photo && (
        <button
          type="button"
          onClick={() => onPhoto(photo, post)}
          className="mt-3 block w-full overflow-hidden rounded-2xl bg-slate-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30"
          aria-label={`Open the photo of ${nameOf(post.author)}`}
        >
          <img
            src={photo}
            alt=""
            loading="lazy"
            className="max-h-[420px] w-full object-cover transition duration-500 hover:scale-[1.02]"
          />
        </button>
      )}
      {isPoll && <Poll options={post.options} />}

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <Reactions counts={post.reactions} />
        {!sumOf(post.reactions) && (
          <span className="text-sm text-slate-400">No reactions yet</span>
        )}
        {comments.length > 0 ? (
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0B1F14]"
          >
            <LuMessageCircle size={15} aria-hidden="true" />
            {plural(comments.length, "comment")}
            <LuChevronDown
              size={15}
              aria-hidden="true"
              className={`transition ${isOpen ? "rotate-180" : ""}`}
            />
          </button>
        ) : (
          <span className="text-sm text-slate-400">No comments</span>
        )}
      </footer>
      {isOpen && <Comments comments={comments} />}
    </article>
  );
};

// What the students post. With "Can change" a bad post can be deleted.
const Newsfeed = () => {
  const canRemove = can(useSession(), "newsfeed", "edit");
  const { data, error, load } = useData("/posts");
  const [older, setOlder] = useState([]); // pages loaded with "Show older"
  const [isMore, setIsMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");
  const [viewer, setViewer] = useState(null);

  const posts = useMemo(() => {
    const seen = new Set((data || []).map((post) => post._id));
    return [...(data || []), ...older.filter((post) => !seen.has(post._id))];
  }, [data, older]);
  const hasMore = isMore && (data?.length || 0) >= PAGE;

  const text = query.trim().toLowerCase();
  const shown = posts.filter(
    (post) =>
      KINDS[kind](post) &&
      (!text ||
        `${post.text || ""} ${nameOf(post.author)}`
          .toLowerCase()
          .includes(text))
  );

  // The numbers in the side card, for the loaded posts.
  const totals = useMemo(() => {
    const reactions = {};
    const people = new Map();
    let comments = 0;
    let best = null;
    posts.forEach((post) => {
      Object.entries(post.reactions || {}).forEach(([key, count]) => {
        reactions[key] = (reactions[key] || 0) + count;
      });
      comments += post.comments?.length || 0;
      const name = nameOf(post.author);
      const person = people.get(name) || { author: post.author, count: 0 };
      people.set(name, { ...person, count: person.count + 1 });
      const score = sumOf(post.reactions) + (post.comments?.length || 0);
      if (score > 0 && (!best || score > best.score)) best = { post, score };
    });
    const active = [...people.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
    return { reactions, comments, best, active };
  }, [posts]);

  const showOlder = async () => {
    const last = posts.at(-1);
    if (!last || isLoading) return;
    setIsLoading(true);
    try {
      const res = await publicRequest.get(`/posts?before=${last._id}`);
      const page = res.data.data || [];
      setOlder((old) => [...old, ...page]);
      setIsMore(page.length >= PAGE);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setIsLoading(false);
  };
  const handleDelete = async (post) => {
    const name = `the post of ${nameOf(post.author)}`;
    if (await remove(name, `/posts/${post._id}`)) {
      setOlder((old) => old.filter((item) => item._id !== post._id));
      load();
    }
  };

  const count = (key) => posts.filter(KINDS[key]).length;
  const tabs = [
    { key: "all", label: "All", count: posts.length },
    { key: "post", label: "Posts", count: count("post") },
    { key: "poll", label: "Polls", count: count("poll") },
    { key: "photo", label: "Photos", count: count("photo") },
  ];

  return (
    <div className="space-y-5">
      <PageHead
        title="Newsfeed"
        note={
          canRemove
            ? "What students post in the app. Read it, and delete a post that breaks the rules."
            : "What students post in the app."
        }
        chips={[
          {
            label: plural(posts.length, "post") + (hasMore ? "+" : ""),
            Icon: LuNewspaper,
          },
          { label: plural(totals.comments, "comment"), Icon: LuMessageCircle },
          { label: plural(count("poll"), "poll"), Icon: LuBarChart3 },
        ]}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Segments label="Show" items={tabs} value={kind} onChange={setKind} />
        <SearchBox
          value={query}
          onChange={setQuery}
          placeholder="Search posts or names"
          className="flex-1 sm:max-w-xs"
        />
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          {!shown.length && (
            <div className={PANEL}>
              <EmptyState
                Icon={LuNewspaper}
                title={
                  error ||
                  (!data
                    ? "Loading..."
                    : posts.length
                      ? "No post matches"
                      : "No posts yet")
                }
                note={
                  data && !posts.length && !error
                    ? "When students post in the app, the posts show here."
                    : ""
                }
              />
            </div>
          )}
          {shown.map((post) => (
            <Post
              key={post._id}
              post={post}
              canDelete={canRemove}
              onDelete={() => handleDelete(post)}
              onPhoto={(src) =>
                setViewer({
                  src,
                  title: nameOf(post.author),
                  note: post.text,
                })
              }
            />
          ))}
          {hasMore && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={showOlder}
                disabled={isLoading}
                className={BTN_LIGHT}
              >
                <LuChevronDown size={16} aria-hidden="true" />
                {isLoading ? "Loading..." : "Show older posts"}
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-4 xl:sticky xl:top-4">
          <section aria-labelledby="h-feed-mood" className={`${PANEL} p-5`}>
            <h3 id="h-feed-mood" className="text-sm font-bold text-[#0B1F14]">
              How students react
            </h3>
            <ul className="mt-3 space-y-2.5">
              {Object.keys(EMOJI).map((key) => {
                const all = sumOf(totals.reactions) || 1;
                const value = totals.reactions[key] || 0;
                return (
                  <li key={key} className="flex items-center gap-3 text-sm">
                    <span aria-hidden="true" className="w-6 text-lg">
                      {EMOJI[key]}
                    </span>
                    <span className="w-12 text-slate-600">{NAME[key]}</span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className="block h-full rounded-full bg-[#00bf63]"
                        style={{ width: `${(value / all) * 100}%` }}
                      />
                    </span>
                    <span className="w-8 text-right font-bold text-slate-700">
                      {value}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          {totals.active.length > 0 && (
            <section aria-labelledby="h-feed-people" className={`${PANEL} p-5`}>
              <h3
                id="h-feed-people"
                className="text-sm font-bold text-[#0B1F14]"
              >
                Posting the most
              </h3>
              <ul className="mt-3 space-y-2.5">
                {totals.active.map(({ author, count: posted }) => (
                  <li
                    key={nameOf(author)}
                    className="flex items-center gap-3 text-sm"
                  >
                    <StudentAvatar
                      student={author}
                      className="h-8 w-8 text-xs"
                    />
                    <span className="min-w-0 flex-1 truncate font-semibold text-slate-800">
                      {nameOf(author)}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      {plural(posted, "post")}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {totals.best && (
            <section
              aria-labelledby="h-feed-best"
              className="rounded-[26px] bg-gradient-to-br from-[#0C8253] via-[#0A6E46] to-[#07532F] p-5 text-white shadow-[0_18px_36px_-16px_rgba(11,107,66,0.7)] ring-1 ring-white/20"
            >
              <h3
                id="h-feed-best"
                className="flex items-center gap-1.5 text-xs font-bold text-[#9BE15D]"
              >
                <LuSparkles size={14} aria-hidden="true" />
                Most loved post
              </h3>
              <p className="mt-2 line-clamp-3 break-words text-sm font-semibold">
                {totals.best.post.text ||
                  (photoOf(totals.best.post) ? "A photo" : "A post")}
              </p>
              <p className="mt-2 flex items-center gap-2 text-xs text-white/75">
                {nameOf(totals.best.post.author)} ·{" "}
                {plural(sumOf(totals.best.post.reactions), "reaction")}
                {photoOf(totals.best.post) && (
                  <LuImage size={12} aria-hidden="true" />
                )}
              </p>
            </section>
          )}
        </aside>
      </div>

      {viewer && (
        <PhotoViewer
          photos={[viewer]}
          index={0}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  );
};

export default Newsfeed;
