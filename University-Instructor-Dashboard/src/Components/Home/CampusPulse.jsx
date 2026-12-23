/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { LuArrowUpRight, LuMessageCircle } from "react-icons/lu";
import StudentAvatar from "../Common/StudentAvatar";
import { useCountUp } from "../../hooks/useCountUp";
import { DARK_GLASS } from "../../helpers/students";
import { timeAgo } from "../../helpers/home";
import { RINGS } from "./parts";

const WEEK = 7 * 86400000;
// The server sends the newest 20 posts.
const PAGE = 20;

const reactionsOf = (post) =>
  Object.values(post.reactions || {}).reduce((sum, n) => sum + n, 0) ||
  post.likes ||
  0;

// How lively the newsfeed is this week, on a dark card.
const CampusPulse = ({ posts, error }) => {
  const week = (posts || []).filter(
    (post) => Date.now() - new Date(post.createdAt) < WEEK
  );
  const reactions = week.reduce((sum, post) => sum + reactionsOf(post), 0);
  const comments = week.reduce(
    (sum, post) => sum + (post.comments?.length || 0),
    0
  );
  const polls = week.filter(
    (post) => post.kind === "poll" || post.options?.length
  ).length;
  const latest = posts?.[0];
  const count = useCountUp(posts ? week.length : undefined);
  const isFull = posts?.length >= PAGE && week.length >= PAGE;

  return (
    <section
      aria-labelledby="h-activity"
      className={`${DARK_GLASS} relative flex h-full flex-col overflow-hidden p-5`}
    >
      <span aria-hidden="true" className={RINGS} />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-[#00bf63]/25 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <h2 id="h-activity" className="text-[17px] font-bold tracking-tight">
            Campus activity
          </h2>
          <p className="mt-0.5 text-sm text-white/75">The newsfeed this week</p>
        </div>
        <Link
          to="/UI/newsfeed"
          aria-label="Open the newsfeed"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#9BE15D] text-[#0B3D26] transition hover:rotate-45 hover:bg-[#B2EC7E]"
        >
          <LuArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>

      {!posts && !error ? (
        <div className="relative mt-5 h-32 animate-pulse rounded-2xl bg-white/10" />
      ) : error && !posts ? (
        <p className="relative mt-5 text-sm text-red-200">{error}</p>
      ) : (
        <>
          <p className="relative mt-5 text-[44px] font-bold leading-none tracking-tight tabular-nums">
            {count}
            {isFull && "+"}
            <span className="ms-2 text-base font-semibold text-white/80">
              {week.length === 1 ? "post" : "posts"}
            </span>
          </p>
          <div className="relative mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <span className="rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/10">
              <span aria-hidden="true">👍❤️ </span>
              {reactions} {reactions === 1 ? "reaction" : "reactions"}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/10">
              <LuMessageCircle size={13} aria-hidden="true" />
              {comments} {comments === 1 ? "comment" : "comments"}
            </span>
            {polls > 0 && (
              <span className="rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/10">
                <span aria-hidden="true">📊 </span>
                {polls} {polls === 1 ? "poll" : "polls"}
              </span>
            )}
          </div>

          <div className="relative mt-auto pt-5">
            {latest ? (
              <Link
                to="/UI/newsfeed"
                className="flex gap-3 rounded-2xl bg-white/[0.08] p-3 ring-1 ring-white/10 transition hover:bg-white/[0.14]"
              >
                <StudentAvatar
                  student={latest.author}
                  className="h-9 w-9 text-sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline gap-2 text-xs">
                    <span className="truncate font-bold text-white">
                      {latest.author?.name || "Former student"}
                    </span>
                    <span className="shrink-0 text-white/70">
                      {timeAgo(latest.createdAt)}
                    </span>
                  </p>
                  <p className="mt-0.5 line-clamp-2 break-words text-sm text-white/90">
                    {latest.text ||
                      (latest.photoURL?.filename ? "Shared a photo" : "")}
                  </p>
                </div>
              </Link>
            ) : (
              <p className="rounded-2xl bg-white/[0.08] p-4 text-center text-sm text-white/85 ring-1 ring-white/10">
                <span aria-hidden="true" className="me-1">
                  🌱
                </span>
                No posts yet. When students post in the app, you will see it
                here.
              </p>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default CampusPulse;
