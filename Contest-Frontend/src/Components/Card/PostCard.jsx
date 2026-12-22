/* eslint-disable react/prop-types */
import { useCallback, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  LuChevronDown,
  LuMessageCircle,
  LuPencil,
  LuSendHorizonal,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import Avatar from "../Common/Avatar";
import MoreMenu from "../Common/MoreMenu";
import { dateTime, shortCount, timeAgo } from "../../helpers/format";
import { imageUrl } from "../../helpers/imageUrl";
import { send, updateItem } from "../../features/campus/serviceApi";
import { itemRemoved } from "../../features/campus/campusSlice";
import {
  CommentReactions,
  ReactControl,
  ReactionPeople,
  ReactionSummary,
} from "./PostReactions";

const metaButton = "font-semibold text-[#4F5F57] py-1";

// Text that is being changed, with Cancel and Save (Enter saves, Escape
// cancels).
const EditBox = ({ value, label, maxLength, onSave, onCancel, rows = 2 }) => {
  const [draft, setDraft] = useState(value);
  const save = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    if (text === value) return onCancel();
    await onSave(text);
  };
  return (
    <form onSubmit={save} className="ui-fade">
      <textarea
        autoFocus
        rows={rows}
        maxLength={maxLength}
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") onCancel();
          if (e.key === "Enter" && !e.shiftKey) save(e);
        }}
        className="w-full bg-white rounded-xl px-3 py-2 text-[15px] resize-none outline-none ring-1 ring-[#D5DED9] focus:ring-2 focus:ring-[#0F7A47]"
      />
      <div className="flex justify-end gap-2 mt-1.5">
        <button
          type="button"
          onClick={onCancel}
          className="h-9 px-3 rounded-xl text-[13px] font-semibold text-[#4F5F57]"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="h-9 px-4 rounded-xl bg-[#0F7A47] text-white text-[13px] font-semibold"
        >
          Save
        </button>
      </div>
    </form>
  );
};

// One comment: the photo, the name and text in a bubble with its reactions,
// then the time, Like and Reply. The writer has a ⋯ menu to edit or delete.
const Comment = ({
  comment,
  isSmall,
  isMine,
  onReply,
  onReact,
  onPeople,
  onSave,
  onDelete,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const name = comment.user?.name || "Former student";

  return (
    <div className="flex items-start gap-2">
      <Avatar
        person={comment.user}
        className={`${isSmall ? "w-6" : "w-8"} rounded-full`}
      />
      <div className={`min-w-0 ${isEditing ? "flex-1" : ""}`}>
        {isEditing ? (
          <div className="bg-[#F4F7F5] rounded-2xl px-3 py-2">
            <p className="text-[13px] font-semibold mb-1">{name}</p>
            <EditBox
              value={comment.text}
              label="Edit comment"
              maxLength={500}
              onCancel={() => setIsEditing(false)}
              onSave={async (text) =>
                (await onSave(text)) && setIsEditing(false)
              }
            />
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <div className="bg-[#F0F2F1] rounded-2xl px-3 py-2 min-w-0">
              <p className="text-[13px] font-semibold">{name}</p>
              <p className="text-sm break-words whitespace-pre-wrap">
                {comment.text}
              </p>
            </div>
            {isMine && comment._id && (
              <MoreMenu
                label="Comment options"
                isSmall
                items={[
                  {
                    label: "Edit comment",
                    icon: LuPencil,
                    onClick: () => setIsEditing(true),
                  },
                  {
                    label: "Delete comment",
                    icon: LuTrash2,
                    isDanger: true,
                    confirm: comment.replyTo
                      ? "Delete this reply?"
                      : "Delete this comment and its replies?",
                    onClick: onDelete,
                  },
                ]}
              />
            )}
          </div>
        )}
        {!isEditing && (
          <p className="flex flex-wrap items-center gap-x-4 px-3 mt-0.5 text-[12px] text-[#6B7A72]">
            {comment.createdAt && <span>{timeAgo(comment.createdAt)}</span>}
            {comment._id && (
              <ReactControl
                variant="text"
                about={`${name}'s comment`}
                mine={comment.myReaction || null}
                onReact={onReact}
              />
            )}
            {comment._id && (
              <button
                type="button"
                onClick={onReply}
                aria-label={`Reply to ${name}`}
                className={metaButton}
              >
                Reply
              </button>
            )}
            {comment.editedAt && <span>Edited</span>}
            <CommentReactions comment={comment} onPeople={onPeople} />
          </p>
        )}
      </div>
    </div>
  );
};

const PostCard = ({ post, isMine, isFocused }) => {
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false); // the comments
  const [text, setText] = useState("");
  const [replyTo, setReplyTo] = useState(null); // { id, name } of a comment
  const inputRef = useRef(null);
  const isSending = useRef(false);
  const me = useSelector((state) => state?.auth?.currentUser);
  const myId = me?._id;
  const [sort, setSort] = useState("relevant"); // of the comments
  const [openThreads, setOpenThreads] = useState({}); // all replies shown
  const [isEditing, setIsEditing] = useState(false); // the post text
  const [people, setPeople] = useState(null); // who reacted: { postId, commentId }
  const totalVotes = post.options?.reduce((sum, { votes }) => sum + votes, 0);

  const change = async (method, action, payload) => {
    if (isSending.current) return null;
    isSending.current = true;
    const path = `/posts/${post._id}${action ? `/${action}` : ""}`;
    const saved = await updateItem(dispatch, "posts", method, path, payload);
    isSending.current = false;
    return saved;
  };
  const handleComment = async (e) => {
    e.preventDefault();
    const payload = { text, ...(replyTo && { replyTo: replyTo.id }) };
    if (text.trim() && (await change("post", "comments", payload))) {
      setText("");
      setReplyTo(null);
    }
  };
  const closePeople = useCallback(() => setPeople(null), []);
  const deletePost = async () => {
    if (await send("delete", `/posts/${post._id}`)) {
      dispatch(itemRemoved({ key: "posts", id: post._id }));
    }
  };
  // What a comment can do: react, show who reacted; its writer can also edit
  // or delete it.
  const commentProps = (comment) => ({
    onReact: (kind) =>
      change("put", `comments/${comment._id}/react`, { reaction: kind }),
    onPeople: () => setPeople({ postId: post._id, commentId: comment._id }),
    isMine: !!myId && comment.user?._id === myId,
    onSave: (text) => change("put", `comments/${comment._id}`, { text }),
    onDelete: async () => {
      if (await change("delete", `comments/${comment._id}`)) {
        if ([comment._id, comment.replyTo].includes(replyTo?.id)) {
          setReplyTo(null);
        }
      }
    },
  });
  // Most relevant: the comments with the most reactions and replies first.
  const repliesTo = (id) =>
    post.comments.filter((answer) => answer.replyTo && answer.replyTo === id);
  const scoreOf = (comment) =>
    Object.values(comment.reactions || {}).reduce((sum, n) => sum + n, 0) * 2 +
    repliesTo(comment._id).length;
  const firstComments = post.comments.filter((comment) => !comment.replyTo);
  const sortedComments =
    sort === "oldest"
      ? firstComments
      : sort === "newest"
        ? [...firstComments].reverse()
        : [...firstComments].sort(
            (a, b) =>
              scoreOf(b) - scoreOf(a) ||
              new Date(b.createdAt) - new Date(a.createdAt),
          );
  const commentCount = post.comments.length;

  const startReply = (comment) => {
    setReplyTo({
      id: comment._id,
      name: comment.user?.name || "Former student",
    });
    inputRef.current?.focus();
  };

  return (
    <div className="mb-4 scroll-mt-24" id={`post-${post._id}`}>
      <div
        className={`card w-auto bg-white rounded-[22px] shadow-[0_1px_2px_rgba(19,32,26,0.06)] ${
          isFocused ? "ui-flash ring-2 ring-[#BFE3CF]" : ""
        }`}
      >
        <div className="p-4 pb-3 flex justify-between items-center">
          <div className="gap-3 flex items-center min-w-0">
            <Avatar person={post.author} className="w-11 h-11 rounded-full" />
            <div className="min-w-0">
              <h3 className="text-[15px] font-semibold truncate">
                {post.author?.name || "Former student"}
              </h3>
              <p className="text-xs ui-muted">
                {dateTime(post.createdAt)}
                {post.editedAt && " · Edited"}
              </p>
            </div>
          </div>
          {isMine && (
            <MoreMenu
              label="Post options"
              items={[
                {
                  label: "Edit post",
                  icon: LuPencil,
                  onClick: () => setIsEditing(true),
                },
                {
                  label: "Delete post",
                  icon: LuTrash2,
                  isDanger: true,
                  confirm: "Delete this post?",
                  onClick: deletePost,
                },
              ]}
            />
          )}
        </div>
        {isEditing ? (
          <div className="px-4 pb-3">
            <EditBox
              value={post.text || ""}
              label="Edit post"
              maxLength={2000}
              rows={4}
              onCancel={() => setIsEditing(false)}
              onSave={async (text) =>
                (await change("put", "", { text })) && setIsEditing(false)
              }
            />
          </div>
        ) : (
          post.text && (
            <p className="px-4 pb-3 text-[15px] leading-[22px] whitespace-pre-wrap break-words">
              {post.text}
            </p>
          )
        )}
        {post.photoURL?.filename && (
          <figure className="px-3 pb-3">
            <img
              src={imageUrl(post.photoURL)}
              className="rounded-2xl w-full"
              alt="Post"
              loading="lazy"
            />
          </figure>
        )}
        {post.kind === "poll" && (
          <div className="px-4 pb-3">
            <p className="inline-flex items-center gap-1 mb-2 text-[12px] font-semibold text-[#5B3FB0] bg-[#F1ECFF] rounded-full px-2.5 py-1">
              📊 Poll · tap an option to vote
            </p>
            {post.options.map((option, index) => {
              const percent = totalVotes
                ? Math.round((option.votes / totalVotes) * 100)
                : 0;
              return (
                <button
                  key={option.text}
                  onClick={() => change("put", "vote", { option: index })}
                  className={`relative overflow-hidden w-full rounded-xl border mb-2 px-3 min-h-[44px] py-2.5 text-sm flex items-center justify-between ${
                    option.isMine
                      ? "border-[#0F7A47] font-semibold"
                      : "border-[#E3E9E6]"
                  }`}
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-[#E7F8EF] duration-700"
                    style={{ width: `${percent}%` }}
                  />
                  <span className="relative text-left break-words min-w-0">
                    {option.text}
                  </span>
                  <span className="relative ms-3">{percent}%</span>
                </button>
              );
            })}
            <p className="text-xs ui-muted">
              {totalVotes} vote{totalVotes === 1 ? "" : "s"}
            </p>
          </div>
        )}
        <ReactionSummary
          post={post}
          onPeople={() => setPeople({ postId: post._id })}
        />
        <div className="flex items-center gap-2 px-3 pb-3 text-[#4F5F57]">
          <ReactControl
            mine={post.myReaction ?? (post.isLiked ? "like" : null)}
            count={post.likes || 0}
            onReact={(kind) =>
              change(
                "put",
                "like",
                kind ? { reaction: kind } : { isLiked: false },
              )
            }
          />
          <button
            type="button"
            aria-label={`Comments${commentCount ? `, ${commentCount}` : ""}`}
            aria-expanded={isOpen}
            className={`flex-1 h-11 rounded-full flex items-center justify-center gap-2 text-[15px] font-semibold active:scale-[0.98] duration-150 ${
              isOpen
                ? "bg-[#E7F8EF] text-[#00703B]"
                : "bg-[#F0F2F1] hover:bg-[#E6EBE8]"
            }`}
            onClick={() => setIsOpen(!isOpen)}
          >
            <LuMessageCircle size={20} aria-hidden="true" />
            {commentCount ? shortCount(commentCount) : "Comment"}
          </button>
        </div>
        {isOpen && (
          <div className="px-4 pb-4 pt-1 border-t border-[#EDF0EE]">
            {firstComments.length > 1 && (
              <label className="relative inline-flex items-center gap-1 mt-2 mb-1 text-[14px] font-semibold">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort comments"
                  className="appearance-none bg-transparent pe-6 py-1.5 font-semibold cursor-pointer outline-none"
                >
                  <option value="relevant">Most relevant</option>
                  <option value="newest">Newest</option>
                  <option value="oldest">Oldest</option>
                </select>
                <LuChevronDown
                  size={18}
                  className="absolute right-0 pointer-events-none"
                  aria-hidden="true"
                />
              </label>
            )}
            {sortedComments.map((comment, index) => {
              const answers = repliesTo(comment._id);
              const isAll = openThreads[comment._id] || answers.length <= 1;
              const hidden = answers.length - 1;
              return (
                <div key={comment._id || index} className="mt-2.5">
                  <Comment
                    key={`${comment._id}-${comment.text}`}
                    comment={comment}
                    onReply={() => startReply(comment)}
                    {...commentProps(comment)}
                  />
                  {!isAll && (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenThreads({
                          ...openThreads,
                          [comment._id]: true,
                        })
                      }
                      className="ml-10 mt-1 py-1 text-[13px] font-semibold text-[#3F4F47] hover:underline"
                    >
                      View {hidden} previous repl{hidden === 1 ? "y" : "ies"}
                    </button>
                  )}
                  {(isAll ? answers : answers.slice(-1)).map((answer, i) => (
                    <div key={answer._id || i} className="ml-10 mt-1.5">
                      <Comment
                        key={`${answer._id}-${answer.text}`}
                        comment={answer}
                        onReply={() => startReply(answer)}
                        isSmall
                        {...commentProps(answer)}
                      />
                    </div>
                  ))}
                </div>
              );
            })}
            {replyTo && (
              <p className="flex items-center justify-between gap-2 text-[13px] bg-[#EBF4EF] text-[#0B5E37] rounded-xl pl-3 pr-1 py-1 mt-1">
                <span className="truncate">
                  Replying to <b>{replyTo.name}</b>
                </span>
                <button
                  type="button"
                  aria-label="Cancel reply"
                  onClick={() => setReplyTo(null)}
                  className="w-8 h-8 shrink-0 rounded-full flex items-center justify-center"
                >
                  <LuX size={16} aria-hidden="true" />
                </button>
              </p>
            )}
            <form
              className="flex gap-2 items-center mt-3"
              onSubmit={handleComment}
            >
              <input
                type="text"
                ref={inputRef}
                aria-label="Comment"
                placeholder={
                  replyTo
                    ? `Reply to ${replyTo.name.split(" ")[0]}`
                    : `Comment as ${me?.name?.split(" ")[0] || "you"}`
                }
                autoComplete="off"
                maxLength={500}
                className="flex-1 min-w-0 h-11 rounded-full bg-[#F0F2F1] px-4 text-[15px] outline-none focus:ring-2 focus:ring-[#0F7A47]"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button
                type="submit"
                aria-label="Send comment"
                className="w-11 h-11 shrink-0 rounded-full bg-[#0F7A47] text-white flex items-center justify-center"
              >
                <LuSendHorizonal size={20} aria-hidden="true" />
              </button>
            </form>
          </div>
        )}
      </div>
      <ReactionPeople target={people} handleClose={closePeople} />
    </div>
  );
};

export default PostCard;
