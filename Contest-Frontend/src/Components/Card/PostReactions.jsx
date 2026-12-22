/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { BiLike, BiSolidLike } from "react-icons/bi";
import Sheet from "../Common/Sheet";
import Avatar from "../Common/Avatar";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import { shortCount } from "../../helpers/format";

// [kind, emoji, name, color of the button when it is mine]
const REACTIONS = [
  ["like", "👍", "Like", "text-[#0F7A47]"],
  ["love", "❤️", "Love", "text-[#D92D20]"],
  ["care", "🥰", "Care", "text-[#B54708]"],
  ["angry", "😡", "Angry", "text-[#C4320A]"],
];
const byKind = Object.fromEntries(REACTIONS.map((r) => [r[0], r]));

// An older server sends only the number of likes of a post.
const countsOf = (item) =>
  item.reactions || (item.likes ? { like: item.likes } : {});
const totalOf = (counts) => Object.values(counts).reduce((s, n) => s + n, 0);
const topOf = (counts, many = 3) =>
  REACTIONS.filter(([kind]) => counts[kind])
    .sort((a, b) => counts[b[0]] - counts[a[0]])
    .slice(0, many);

// Like on Facebook: a tap likes (or takes the reaction back). Holding a
// finger on it, resting the mouse on it or the Up arrow key opens the four
// reactions.
// variant "bar": the round button of a post, with the number of reactions;
// "text": the small Like of a comment.
// about: whose comment it is, for screen readers (only for "text").
// onReact(kind) saves a reaction; onReact(null) takes it back.
export const ReactControl = ({
  mine,
  onReact,
  variant = "bar",
  about,
  count = 0,
}) => {
  const [isPicking, setIsPicking] = useState(false);
  const boxRef = useRef(null);
  const holdTimer = useRef(null);
  const hoverTimer = useRef(null);
  const wasHeld = useRef(false);

  useEffect(() => {
    if (!isPicking) return undefined;
    const onDown = (e) =>
      !boxRef.current?.contains(e.target) && setIsPicking(false);
    const onKey = (e) => e.key === "Escape" && setIsPicking(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [isPicking]);

  useEffect(
    () => () => {
      clearTimeout(holdTimer.current);
      clearTimeout(hoverTimer.current);
    },
    [],
  );

  const choose = (kind) => {
    setIsPicking(false);
    onReact(kind === mine ? null : kind);
  };
  const startHold = (e) => {
    if (e.pointerType === "mouse") return;
    wasHeld.current = false;
    holdTimer.current = setTimeout(() => {
      wasHeld.current = true;
      setIsPicking(true);
      navigator.vibrate?.(15);
    }, 420);
  };
  const stopHold = () => clearTimeout(holdTimer.current);
  const onTap = () => {
    if (wasHeld.current) {
      wasHeld.current = false;
      return;
    }
    setIsPicking(false);
    onReact(mine ? null : "like");
  };
  const hover = (isIn) => (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setIsPicking(isIn), isIn ? 450 : 300);
  };

  const [, emoji, name, color] = byKind[mine] || [];
  const isBar = variant === "bar";
  const label = about
    ? mine
      ? `Your reaction to ${about}: ${name}`
      : `Like ${about}`
    : !mine || mine === "like"
      ? "Like"
      : `Your reaction: ${name}`;

  return (
    <span
      ref={boxRef}
      className={isBar ? "relative flex-1 flex" : "relative inline-flex"}
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
    >
      <button
        type="button"
        aria-label={label}
        aria-pressed={!!mine}
        aria-keyshortcuts="ArrowUp"
        title="Hold for more reactions"
        onClick={onTap}
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp") return;
          e.preventDefault();
          setIsPicking(true);
        }}
        className={`select-none [-webkit-touch-callout:none] ${
          isBar
            ? "flex-1 h-11 rounded-full bg-[#F0F2F1] flex items-center justify-center gap-2 text-[15px] font-semibold hover:bg-[#E6EBE8] active:scale-[0.98] duration-150"
            : "py-1 font-semibold"
        } ${mine ? color : isBar ? "" : "text-[#4F5F57]"}`}
      >
        {isBar &&
          (mine && mine !== "like" ? (
            <span
              key={mine}
              className="text-[19px] leading-none ui-pop"
              aria-hidden="true"
            >
              {emoji}
            </span>
          ) : mine ? (
            <BiSolidLike size={20} className="ui-pop" aria-hidden="true" />
          ) : (
            <BiLike size={20} aria-hidden="true" />
          ))}
        {isBar && count > 0 ? shortCount(count) : mine ? name : "Like"}
      </button>

      {isPicking && (
        <span
          className="absolute bottom-full left-0 z-30 pb-2"
          style={{ marginLeft: isBar ? 0 : -10 }}
        >
          <span
            role="group"
            aria-label="Reactions"
            className="ui-pop flex items-center gap-0.5 rounded-full bg-white px-1.5 py-1 shadow-[0_8px_24px_rgba(19,32,26,0.18),0_0_0_1px_#E3E9E6]"
            style={{ transformOrigin: "bottom left" }}
          >
            {REACTIONS.map(([kind, face, title]) => (
              <button
                key={kind}
                type="button"
                aria-label={`React ${title}`}
                aria-pressed={mine === kind}
                onClick={() => choose(kind)}
                className={`group relative w-12 h-12 rounded-full flex items-center justify-center text-[28px] leading-none duration-150 hover:scale-125 hover:-translate-y-1 focus-visible:scale-125 ${
                  mine === kind ? "bg-[#E7F8EF]" : ""
                }`}
              >
                <span aria-hidden="true">{face}</span>
                <span
                  className="pointer-events-none absolute -top-6 rounded-full bg-[#13201A] text-white text-[11px] font-semibold px-2 py-0.5 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 duration-150"
                  aria-hidden="true"
                >
                  {title}
                </span>
              </button>
            ))}
          </span>
        </span>
      )}
    </span>
  );
};

const Faces = ({ counts, size = 22 }) => (
  <span className="flex" aria-hidden="true">
    {topOf(counts).map(([kind, emoji], i) => (
      <span
        key={kind}
        className={`rounded-full bg-white flex items-center justify-center leading-none shadow-[0_0_0_2px_#fff,0_0_0_3px_#E3E9E6] ${
          i ? "-ml-1" : ""
        }`}
        style={{
          zIndex: 3 - i,
          width: size,
          height: size,
          fontSize: size * 0.6,
        }}
      >
        {emoji}
      </span>
    ))}
  </span>
);

const spoken = (counts) => {
  const total = totalOf(counts);
  const parts = topOf(counts, 4)
    .map(([kind, , name]) => `${counts[kind]} ${name.toLowerCase()}`)
    .join(", ");
  return `${total} reaction${total === 1 ? "" : "s"}: ${parts}. See who reacted`;
};

// "You and 4 others", "Nusrat Jahan and 2 others", "Nusrat Jahan".
const whoText = (total, mine, other) => {
  const rest = (n) => `${shortCount(n)} other${n === 1 ? "" : "s"}`;
  if (mine) {
    if (total === 1) return "You";
    if (total === 2 && other) return `You and ${other}`;
    return `You and ${rest(total - 1)}`;
  }
  if (!other) return shortCount(total);
  return total === 1 ? other : `${other} and ${rest(total - 1)}`;
};

// The line above the post buttons: the top reactions and who reacted. A tap
// shows everyone.
export const ReactionSummary = ({ post, onPeople }) => {
  const counts = countsOf(post);
  const total = totalOf(counts);
  if (!total) return null;
  const mine = post.myReaction ?? (post.isLiked ? "like" : null);

  return (
    <div className="px-4 pb-2 text-[14px] text-[#5B6B63]">
      <button
        type="button"
        onClick={onPeople}
        aria-label={spoken(counts)}
        className="max-w-full flex items-center gap-1.5 py-1 hover:underline"
        data-reactions
      >
        <span key={total} className="ui-pop shrink-0">
          <Faces counts={counts} size={20} />
        </span>
        <span className="truncate" aria-hidden="true">
          {whoText(total, mine, post.reactedBy)}
        </span>
      </button>
    </div>
  );
};

// The reactions of a comment, at the end of its line: "10 😆👍".
export const CommentReactions = ({ comment, onPeople }) => {
  const counts = countsOf(comment);
  const total = totalOf(counts);
  if (!total) return null;
  return (
    <button
      type="button"
      onClick={onPeople}
      aria-label={spoken(counts)}
      className="ui-pop ms-auto flex items-center gap-1 py-1 text-[12px] text-[#5B6B63]"
    >
      {total > 1 && <span aria-hidden="true">{shortCount(total)}</span>}
      <Faces counts={counts} size={18} />
    </button>
  );
};

// A panel with everyone who reacted, with tabs for each reaction.
// target: { postId, commentId } or null when closed.
export const ReactionPeople = ({ target, handleClose }) => {
  const [people, setPeople] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");

  useEffect(() => {
    if (!target) return undefined;
    let isCurrent = true;
    setPeople(null);
    setError("");
    setTab("all");
    const query = target.commentId ? `?comment=${target.commentId}` : "";
    publicRequest
      .get(`/posts/${target.postId}/reactions${query}`)
      .then((res) => isCurrent && setPeople(res.data.data))
      .catch((err) => isCurrent && setError(getErrorMessage(err)));
    return () => {
      isCurrent = false;
    };
  }, [target]);

  const counts = {};
  (people || []).forEach(
    ({ kind }) => (counts[kind] = (counts[kind] || 0) + 1),
  );
  const shown = (people || []).filter(
    ({ kind }) => tab === "all" || kind === tab,
  );
  const tabs = [
    ["all", null, `All ${people?.length || ""}`],
    ...topOf(counts, 4).map(([kind, emoji]) => [
      kind,
      emoji,
      String(counts[kind]),
    ]),
  ];

  return (
    <Sheet isOpen={!!target} handleClose={handleClose} title="Reactions">
      {people?.length > 0 && (
        <div className="flex gap-2 mb-3" role="group" aria-label="Show">
          {tabs.map(([kind, emoji, text]) => (
            <button
              key={kind}
              type="button"
              aria-pressed={tab === kind}
              aria-label={
                kind === "all"
                  ? `All reactions, ${people.length}`
                  : `${byKind[kind][2]}, ${text}`
              }
              onClick={() => setTab(kind)}
              className={`h-9 px-3 rounded-full text-[14px] font-semibold flex items-center gap-1.5 border duration-150 ${
                tab === kind
                  ? "bg-[#0F7A47] border-[#0F7A47] text-white"
                  : "bg-white border-[#E3E9E6] text-[#13201A]"
              }`}
            >
              {emoji && <span aria-hidden="true">{emoji}</span>}
              {text}
            </button>
          ))}
        </div>
      )}
      {error && <p className="text-[14px] text-[#B42318] py-6">{error}</p>}
      {!people && !error && (
        <div className="flex flex-col gap-3 py-2" aria-label="Loading">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <span className="w-11 h-11 rounded-full bg-[#EDF0EE]" />
              <span className="h-3.5 w-40 rounded-full bg-[#EDF0EE]" />
            </div>
          ))}
        </div>
      )}
      {people?.length === 0 && (
        <p className="text-[14px] ui-muted py-6 text-center">
          No reactions yet
        </p>
      )}
      <ul className="flex flex-col gap-1" aria-label="People who reacted">
        {shown.map(({ user, kind }, i) => (
          <li
            key={`${user?._id || "gone"}-${i}`}
            className="flex items-center gap-3 py-1.5"
          >
            <span className="relative shrink-0">
              <Avatar person={user} className="w-11 h-11 rounded-full" />
              <span
                className="absolute -right-1 -bottom-1 w-6 h-6 rounded-full bg-white flex items-center justify-center text-[13px] leading-none shadow-[0_1px_3px_rgba(19,32,26,0.2)]"
                aria-hidden="true"
              >
                {byKind[kind]?.[1]}
              </span>
            </span>
            <span className="min-w-0 flex-1 text-[15px] font-semibold truncate">
              {user?.name || "Former student"}
            </span>
            <span className="sr-only">{byKind[kind]?.[2]}</span>
          </li>
        ))}
      </ul>
    </Sheet>
  );
};
