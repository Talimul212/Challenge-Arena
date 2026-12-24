/* eslint-disable react/prop-types */
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
// The production build takes the version without styles, so add them here.
import "sweetalert2/dist/sweetalert2.min.css";
import {
  LuArrowLeft,
  LuCheck,
  LuCheckCheck,
  LuInfo,
  LuMessageCircle,
  LuPencil,
  LuSendHorizonal,
  LuTrash2,
  LuX,
} from "react-icons/lu";
import StudentAvatar from "../../../../Components/Common/StudentAvatar";
import { publicRequest } from "../../../../requestMethod";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { BTN_LIGHT, PANEL } from "../../../../helpers/ui";
import { shortDept } from "../../../../helpers/students";
import { isLive, onRealtime } from "../../../../helpers/realtime";
import { useSession } from "../../../../hooks/useSession";

// The reactions on a chat message (the server accepts only these).
const REACTIONS = ["👍", "❤️", "😂", "😮", "😢"];

// The parts of a message that can change after it was sent.
const sameContent = (a, b) =>
  a.text === b.text &&
  a.editedAt === b.editedAt &&
  a.deletedAt === b.deletedAt &&
  JSON.stringify(a.reactions || []) === JSON.stringify(b.reactions || []);

// Puts edits, deletes and reactions into the messages that are shown.
const withChanges = (old, items) => {
  let isChanged = false;
  const next = old.map((message) => {
    const item = items.find((one) => one._id === message._id);
    if (!item || sameContent(message, item)) return message;
    isChanged = true;
    return {
      ...message,
      text: item.text,
      editedAt: item.editedAt,
      deletedAt: item.deletedAt,
      reactions: item.reactions || [],
    };
  });
  return isChanged ? next : old;
};

// The small pill under a message: the emoji people chose, and how many.
const Reactions = ({ reactions, myId, mine }) => {
  if (!reactions?.length) return null;
  const counts = new Map();
  reactions.forEach((one) =>
    counts.set(one.emoji, (counts.get(one.emoji) || 0) + 1),
  );
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const hasMine = reactions.some((one) => String(one.by) === myId);
  return (
    <p
      aria-label={`Reactions: ${top.map(([e, n]) => `${e} ${n}`).join(", ")}`}
      className={`relative z-[1] -mt-1.5 flex w-fit items-center gap-0.5 rounded-full bg-white px-1.5 py-0.5 text-[13px] leading-none shadow-[0_1px_3px_rgba(15,40,25,0.2)] ${
        mine ? "me-2 ms-auto" : "ms-2"
      } ${hasMine ? "ring-1 ring-[#2E9E5B]" : ""}`}
    >
      {top.slice(0, 3).map(([emoji]) => (
        <span key={emoji} aria-hidden="true">
          {emoji}
        </span>
      ))}
      {reactions.length > 1 && (
        <span
          aria-hidden="true"
          className="ms-0.5 text-[11px] font-semibold text-slate-500"
        >
          {reactions.length}
        </span>
      )}
    </p>
  );
};

const PAGE = 30; // the server sends 30 messages at a time
const MAX = 2000;
const GAP = 5 * 60 * 1000; // messages closer than this sit together

export const CHAT_HEIGHT = "h-[calc(100vh-17rem)] min-h-[460px]";

const dayKey = (date) => new Date(date).toDateString();

const dayLabel = (date) => {
  const day = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (dayKey(day) === dayKey(today)) return "Today";
  if (dayKey(day) === dayKey(yesterday)) return "Yesterday";
  return day.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(day.getFullYear() !== today.getFullYear() && { year: "numeric" }),
  });
};

const clock = (date) =>
  new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

const isMine = (message) => !!message.sender?.isStaff;
const isSaved = (message) => !String(message._id).startsWith("tmp-");

// Adds messages that are not there yet, in order.
const merge = (old, more) => {
  const known = new Set(old.map((message) => message._id));
  return [...old, ...more.filter((message) => !known.has(message._id))];
};

// One open chat: the messages, and the box to write a new one.
const ChatWindow = ({ chat, onBack, onSent, onRead }) => {
  const student = chat.student;
  const name = student?.name || "Former student";
  const firstName = name.split(" ")[0];
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [text, setText] = useState("");
  const box = useRef(null);
  const input = useRef(null);
  const list = useRef([]);
  const keep = useRef(null); // the scroll place to keep after older ones
  const stick = useRef(true); // go to the newest message after the change
  const [editing, setEditing] = useState(null); // my message being edited
  const myId = String(useSession()?._id || "");

  list.current = messages || [];
  const path = `/staffChats/${chat._id}/messages`;

  const isNearEnd = () => {
    const el = box.current;
    return !el || el.scrollHeight - el.scrollTop - el.clientHeight < 120;
  };

  const load = useCallback(async () => {
    try {
      const res = await publicRequest.get(path);
      stick.current = true;
      setMessages(res.data.data);
      setHasMore(res.data.data.length === PAGE);
      setError("");
      onRead(chat._id);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, [path, chat._id, onRead]);

  useEffect(() => {
    load();
  }, [load]);

  // New messages of this chat come live; after a lost connection, the
  // missed ones are asked for.
  useEffect(() => {
    const stopMessage = onRealtime("staffMessage", (message) => {
      if (message.conversation !== chat._id) return;
      stick.current = isMine(message) || isNearEnd();
      setMessages((old) => (old ? merge(old, [message]) : old));
      if (!isMine(message)) onRead(chat._id);
    });
    const stopChange = onRealtime("messageUpdate", (item) => {
      if (item.conversation !== chat._id) return;
      setMessages((old) => (old ? withChanges(old, [item]) : old));
    });
    // Missed messages, and changes of the newest ones.
    const catchUp = async () => {
      if (document.visibilityState !== "visible") return;
      const last = [...list.current].reverse().find(isSaved);
      if (!last) return;
      try {
        const [after, recent] = await Promise.all([
          publicRequest.get(`${path}?after=${last._id}`),
          publicRequest.get(path),
        ]);
        if (after.data.data.length) {
          stick.current = isNearEnd();
          setMessages((old) => (old ? merge(old, after.data.data) : old));
          onRead(chat._id);
        }
        setMessages((old) => (old ? withChanges(old, recent.data.data) : old));
      } catch {
        // the next check brings them
      }
    };
    const stopConnect = onRealtime("connect", catchUp);
    // A safety net: often when the live connection is down, rarely when it works.
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      if (!isLive() || ticks % 4 === 0) catchUp();
    }, 5000);
    return () => {
      stopMessage();
      stopChange();
      stopConnect();
      clearInterval(timer);
    };
  }, [chat._id, path, onRead]);

  // Keep the reader where they were, or follow the newest message.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !messages) return;
    if (keep.current) {
      el.scrollTop = el.scrollHeight - keep.current.height + keep.current.top;
      keep.current = null;
    } else if (stick.current) {
      el.scrollTop = el.scrollHeight;
    }
    stick.current = false;
  }, [messages]);

  // The box grows with the text, up to a few lines.
  useLayoutEffect(() => {
    const el = input.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [text]);

  const loadOlder = async () => {
    const first = list.current.find(isSaved);
    if (!first) return;
    setIsLoadingOlder(true);
    try {
      const res = await publicRequest.get(`${path}?before=${first._id}`);
      const el = box.current;
      keep.current = { height: el.scrollHeight, top: el.scrollTop };
      setMessages((old) => [...res.data.data, ...old]);
      setHasMore(res.data.data.length === PAGE);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
    setIsLoadingOlder(false);
  };

  // ---- Edit, delete, react
  const saveChange = async (method, where, payload) => {
    try {
      const res = await publicRequest[method](`${path}/${where}`, payload);
      setMessages((old) => withChanges(old || [], [res.data.data]));
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };
  const react = (message, emoji) => {
    const others = (message.reactions || []).filter(
      (one) => String(one.by) !== myId,
    );
    const isSame = (message.reactions || []).some(
      (one) => String(one.by) === myId && one.emoji === emoji,
    );
    // Shown at once; the server's answer follows.
    setMessages((old) =>
      withChanges(old, [
        {
          ...message,
          reactions: isSame ? others : [...others, { by: myId, emoji }],
        },
      ]),
    );
    saveChange("put", `${message._id}/reaction`, {
      emoji: isSame ? null : emoji,
    });
  };
  const startEdit = (message) => {
    setEditing(message);
    setText(message.text);
    requestAnimationFrame(() => input.current?.focus());
  };
  const stopEdit = () => {
    setEditing(null);
    setText("");
  };
  const removeMessage = async (message) => {
    const { isConfirmed } = await Swal.fire({
      title: "Delete this message?",
      text: `${firstName} will see "This message was deleted".`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      confirmButtonText: "Delete",
    });
    if (isConfirmed) saveChange("delete", message._id);
  };

  const sendMessage = async () => {
    const body = text.trim();
    if (!body || body.length > MAX || !student) return;
    if (editing) {
      const message = editing;
      stopEdit();
      if (body !== message.text) {
        await saveChange("put", message._id, { text: body });
      }
      input.current?.focus();
      return;
    }
    // Shown at once, and swapped for the saved one when the server answers.
    const tempId = `tmp-${Date.now()}`;
    stick.current = true;
    setMessages((old) => [
      ...(old || []),
      {
        _id: tempId,
        text: body,
        createdAt: new Date().toISOString(),
        sender: { isStaff: true },
        isPending: true,
      },
    ]);
    setText("");
    try {
      const res = await publicRequest.post(path, { text: body });
      const saved = res.data.data;
      setMessages((old) =>
        old.some((message) => message._id === saved._id)
          ? old.filter((message) => message._id !== tempId)
          : old.map((message) => (message._id === tempId ? saved : message)),
      );
      onSent(chat, saved);
    } catch (err) {
      setMessages((old) => old.filter((message) => message._id !== tempId));
      setText((now) => now || body);
      toast.error(getErrorMessage(err));
    }
    input.current?.focus();
  };

  const handleKey = (e) => {
    if (e.key === "Escape" && editing) {
      stopEdit();
      return;
    }
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage();
    }
  };

  const shown = messages || [];
  const lastMine = [...shown].reverse().find((m) => isMine(m) && isSaved(m));
  const isSeen =
    !!lastMine &&
    !!chat.studentReadAt &&
    new Date(chat.studentReadAt) >= new Date(lastMine.createdAt);

  return (
    <section
      aria-label={`Chat with ${name}`}
      className={`${PANEL} flex ${CHAT_HEIGHT} flex-col overflow-hidden`}
    >
      <header className="flex items-center gap-3 border-b border-slate-100 px-3 py-3 sm:px-4">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to the chats"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <LuArrowLeft size={18} aria-hidden="true" />
        </button>
        <StudentAvatar student={student} className="h-11 w-11 text-sm" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-bold text-[#0B1F14]">
            {name}
          </h3>
          <p className="truncate text-xs text-slate-500">
            {student
              ? `ID ${student.studentId} · ${shortDept(student.department)}${
                  student.batch ? ` · ${student.batch}` : ""
                }`
              : "This student is no longer in the app"}
          </p>
        </div>
        {student && (
          <Link
            to={`/UI/students?q=${encodeURIComponent(student.studentId)}`}
            className={`${BTN_LIGHT} hidden h-9 sm:inline-flex`}
          >
            View student
          </Link>
        )}
      </header>

      <div
        ref={box}
        role="log"
        aria-label={`Messages with ${name}`}
        className="flex-1 overflow-y-auto px-3 py-4 sm:px-5"
      >
        <p className="mx-auto mb-4 flex w-fit max-w-full items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-center text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200">
          <LuInfo size={12} aria-hidden="true" className="shrink-0" />
          The student sees this chat in Messages in the app and can reply.
        </p>

        {hasMore && (
          <div className="mb-3 text-center">
            <button
              type="button"
              onClick={loadOlder}
              disabled={isLoadingOlder}
              className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-60"
            >
              {isLoadingOlder ? "Loading..." : "Load older messages"}
            </button>
          </div>
        )}

        {messages === null ? (
          error ? (
            <div className="mt-10 text-center text-sm text-slate-600">
              <p>{error}</p>
              <button
                type="button"
                onClick={load}
                className={`${BTN_LIGHT} mt-3`}
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="space-y-3" aria-label="Loading">
              <div className="h-10 w-2/3 animate-pulse rounded-2xl bg-slate-100" />
              <div className="ms-auto h-10 w-1/2 animate-pulse rounded-2xl bg-slate-100" />
              <div className="h-10 w-3/5 animate-pulse rounded-2xl bg-slate-100" />
            </div>
          )
        ) : shown.length === 0 ? (
          <div className="mt-10 flex flex-col items-center text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47]">
              <LuMessageCircle size={24} aria-hidden="true" />
            </span>
            <p className="mt-3 text-base font-semibold text-[#0B1F14]">
              Say hello to {firstName}
            </p>
            <p className="mt-1 max-w-xs text-sm text-slate-500">
              Your first message starts the chat.
            </p>
          </div>
        ) : (
          shown.map((message, index) => {
            const before = shown[index - 1];
            const after = shown[index + 1];
            const mine = isMine(message);
            const isNewDay =
              !before || dayKey(before.createdAt) !== dayKey(message.createdAt);
            const joinsNext =
              !!after &&
              isMine(after) === mine &&
              dayKey(after.createdAt) === dayKey(message.createdAt) &&
              new Date(after.createdAt) - new Date(message.createdAt) < GAP;
            return (
              <Fragment key={message._id}>
                {isNewDay && (
                  <p className="my-4 flex items-center gap-3 text-[11px] font-semibold text-slate-400">
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-slate-100"
                    />
                    {dayLabel(message.createdAt)}
                    <span
                      aria-hidden="true"
                      className="h-px flex-1 bg-slate-100"
                    />
                  </p>
                )}
                <div
                  data-message
                  className={`flex ${mine ? "justify-end" : "justify-start"} ${
                    joinsNext ? "mb-1" : "mb-3"
                  }`}
                >
                  <div
                    className={`group relative flex max-w-[80%] flex-col sm:max-w-[65%] ${
                      mine ? "items-end" : "items-start"
                    }`}
                  >
                    {message.deletedAt ? (
                      <p
                        data-deleted
                        className="rounded-2xl border border-dashed border-slate-300 px-3.5 py-2 text-sm italic text-slate-500"
                      >
                        🚫{" "}
                        {mine
                          ? "You deleted this message"
                          : "This message was deleted"}
                      </p>
                    ) : (
                      <p
                        className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                          mine
                            ? "rounded-br-md bg-[#17603D] text-white"
                            : "rounded-bl-md bg-[#F3F6F4] text-slate-800 ring-1 ring-slate-100"
                        } ${message.isPending ? "opacity-60" : ""} ${
                          editing?._id === message._id
                            ? "ring-2 ring-amber-400"
                            : ""
                        }`}
                      >
                        <span className="sr-only">
                          {mine ? "You: " : `${firstName}: `}
                        </span>
                        {message.text}
                      </p>
                    )}
                    {!message.deletedAt && (
                      <Reactions
                        reactions={message.reactions}
                        myId={myId}
                        mine={mine}
                      />
                    )}
                    {isSaved(message) && !message.deletedAt && student && (
                      <div
                        data-tools
                        className={`absolute top-1/2 z-10 flex -translate-y-1/2 items-center gap-0.5 rounded-full bg-white p-1 opacity-0 shadow-[0_6px_20px_-6px_rgba(15,40,25,0.35)] ring-1 ring-slate-100 transition focus-within:opacity-100 group-hover:opacity-100 ${
                          mine ? "right-full me-2" : "left-full ms-2"
                        }`}
                      >
                        {REACTIONS.map((emoji) => {
                          const isPicked = message.reactions?.some(
                            (one) =>
                              String(one.by) === myId && one.emoji === emoji,
                          );
                          return (
                            <button
                              key={emoji}
                              type="button"
                              title={`React ${emoji}`}
                              aria-label={`React ${emoji}`}
                              aria-pressed={!!isPicked}
                              onClick={() => react(message, emoji)}
                              className={`grid h-8 w-8 place-items-center rounded-full text-base transition hover:scale-125 ${
                                isPicked
                                  ? "bg-emerald-50 ring-1 ring-[#2E9E5B]"
                                  : ""
                              }`}
                            >
                              {emoji}
                            </button>
                          );
                        })}
                        {mine && (
                          <>
                            <span
                              aria-hidden="true"
                              className="mx-0.5 h-5 w-px bg-slate-200"
                            />
                            <button
                              type="button"
                              title="Edit"
                              aria-label="Edit message"
                              onClick={() => startEdit(message)}
                              className="grid h-8 w-8 place-items-center rounded-full text-slate-600 hover:bg-slate-100"
                            >
                              <LuPencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              title="Delete"
                              aria-label="Delete message"
                              onClick={() => removeMessage(message)}
                              className="grid h-8 w-8 place-items-center rounded-full text-red-600 hover:bg-red-50"
                            >
                              <LuTrash2 size={15} aria-hidden="true" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                    {(!joinsNext ||
                      (message.editedAt && !message.deletedAt)) && (
                      <p
                        className={`mt-1 flex items-center gap-1 text-[11px] text-slate-400 ${
                          mine ? "justify-end" : ""
                        }`}
                      >
                        {message.isPending
                          ? "Sending..."
                          : !joinsNext && clock(message.createdAt)}
                        {message.editedAt && !message.deletedAt && (
                          <span>{joinsNext ? "Edited" : "· Edited"}</span>
                        )}
                        {message === lastMine && isSeen && (
                          <>
                            <LuCheckCheck
                              size={13}
                              aria-hidden="true"
                              className="text-[#2E9E5B]"
                            />
                            Seen
                          </>
                        )}
                      </p>
                    )}
                  </div>
                </div>
              </Fragment>
            );
          })
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="border-t border-slate-100 p-3"
      >
        {editing && (
          <p className="mb-2 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-1.5 text-xs text-amber-800">
            <LuPencil size={13} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">
              <b>Editing</b> · {editing.text}
            </span>
            <button
              type="button"
              onClick={stopEdit}
              aria-label="Stop editing"
              className="grid h-6 w-6 place-items-center rounded-full hover:bg-amber-100"
            >
              <LuX size={14} aria-hidden="true" />
            </button>
          </p>
        )}
        <div className="flex items-end gap-2">
          <label htmlFor="chat-text" className="sr-only">
            Message to {name}
          </label>
          <textarea
            id="chat-text"
            ref={input}
            rows={1}
            value={text}
            maxLength={MAX}
            disabled={!student}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKey}
            placeholder={
              student
                ? `Write to ${firstName}`
                : "You can't write here any more"
            }
            className="max-h-40 min-h-[44px] flex-1 resize-none rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#2E9E5B] focus:ring-4 focus:ring-[#2E9E5B]/15 disabled:bg-slate-50"
          />
          <button
            type="submit"
            title={editing ? "Save the change" : "Send"}
            aria-label={editing ? "Save the change" : "Send"}
            disabled={!text.trim() || !student}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#17603D] text-white shadow-[0_10px_22px_-12px_rgba(23,96,61,0.9)] transition hover:bg-[#124D31] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E9E5B]/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {editing ? (
              <LuCheck size={18} aria-hidden="true" />
            ) : (
              <LuSendHorizonal size={18} aria-hidden="true" />
            )}
          </button>
        </div>
        <p className="mt-1.5 hidden px-1 text-[11px] text-slate-400 sm:block">
          {editing
            ? "Enter saves · Esc stops editing"
            : "Enter sends · Shift + Enter starts a new line · Point at a message to react"}
          {text.length > MAX - 200 && ` · ${text.length} of ${MAX} letters`}
        </p>
      </form>
    </section>
  );
};

export default ChatWindow;
