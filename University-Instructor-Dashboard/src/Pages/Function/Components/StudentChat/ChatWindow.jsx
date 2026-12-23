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
import {
  LuArrowLeft,
  LuCheckCheck,
  LuInfo,
  LuMessageCircle,
  LuSendHorizonal,
} from "react-icons/lu";
import StudentAvatar from "../../../../Components/Common/StudentAvatar";
import { publicRequest } from "../../../../requestMethod";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { BTN_LIGHT, PANEL } from "../../../../helpers/ui";
import { shortDept } from "../../../../helpers/students";
import { onRealtime } from "../../../../helpers/realtime";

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
    const stopConnect = onRealtime("connect", async () => {
      const last = [...list.current].reverse().find(isSaved);
      if (!last) return;
      try {
        const res = await publicRequest.get(`${path}?after=${last._id}`);
        if (res.data.data.length) {
          stick.current = isNearEnd();
          setMessages((old) => (old ? merge(old, res.data.data) : old));
        }
      } catch {
        // the next message or a reload brings them
      }
    });
    return () => {
      stopMessage();
      stopConnect();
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

  const sendMessage = async () => {
    const body = text.trim();
    if (!body || body.length > MAX || !student) return;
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
          : old.map((message) => (message._id === tempId ? saved : message))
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
        <p className="mx-auto mb-4 flex w-fit max-w-full items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-center text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
          <LuInfo size={12} aria-hidden="true" className="shrink-0" />
          Students see these messages in the app after its next update.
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
                  <div className="max-w-[80%] sm:max-w-[65%]">
                    <p
                      className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${
                        mine
                          ? "rounded-br-md bg-[#17603D] text-white"
                          : "rounded-bl-md bg-[#F3F6F4] text-slate-800 ring-1 ring-slate-100"
                      } ${message.isPending ? "opacity-60" : ""}`}
                    >
                      <span className="sr-only">
                        {mine ? "You: " : `${firstName}: `}
                      </span>
                      {message.text}
                    </p>
                    {!joinsNext && (
                      <p
                        className={`mt-1 flex items-center gap-1 text-[11px] text-slate-400 ${
                          mine ? "justify-end" : ""
                        }`}
                      >
                        {message.isPending
                          ? "Sending..."
                          : clock(message.createdAt)}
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
            title="Send"
            aria-label="Send"
            disabled={!text.trim() || !student}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#17603D] text-white shadow-[0_10px_22px_-12px_rgba(23,96,61,0.9)] transition hover:bg-[#124D31] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2E9E5B]/30 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <LuSendHorizonal size={18} aria-hidden="true" />
          </button>
        </div>
        <p className="mt-1.5 hidden px-1 text-[11px] text-slate-400 sm:block">
          Enter sends · Shift + Enter starts a new line
          {text.length > MAX - 200 && ` · ${text.length} of ${MAX} letters`}
        </p>
      </form>
    </section>
  );
};

export default ChatWindow;
