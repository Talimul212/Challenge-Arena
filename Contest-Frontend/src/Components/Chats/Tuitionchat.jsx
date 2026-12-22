/* eslint-disable react/prop-types */
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  LuArrowDown,
  LuArrowLeft,
  LuBan,
  LuFlag,
  LuMoreVertical,
  LuSendHorizonal,
  LuX,
} from "react-icons/lu";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import { shortTime } from "../../helpers/format";
import logo from "../../assets/logo/BU.png";
import { isLive, onRealtime } from "../../helpers/realtime";
import { send } from "../../features/campus/serviceApi";
import Avatar from "../Common/Avatar";
import LoaderHub from "../Loader/LoaderHub";

const PAGE = 30; // messages in one page of the server

// An id starts with its time in seconds. Going back a few seconds makes sure
// that no message is missed when two came at the same moment.
const FIRST_ID = "0".repeat(24);
const fewSecondsBefore = (id) => {
  const seconds = Math.max(0, parseInt(id.slice(0, 8), 16) - 5);
  return seconds.toString(16).padStart(8, "0") + "0".repeat(16);
};

const dayOf = (date) => new Date(date).toDateString();
const dayLabel = (date) => {
  if (dayOf(date) === dayOf(Date.now())) return "Today";
  if (dayOf(date) === dayOf(Date.now() - 864e5)) return "Yesterday";
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
};
// Messages of one person within 5 minutes are one group.
const isSameGroup = (a, b) =>
  !!a &&
  !!b &&
  a.sender?._id === b.sender?._id &&
  dayOf(a.createdAt) === dayOf(b.createdAt) &&
  Math.abs(new Date(a.createdAt) - new Date(b.createdAt)) < 5 * 60 * 1000;
// One to three emoji and nothing else are shown big, without a bubble.
const isOnlyEmoji = (text) =>
  /^(\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f|\s)+$/u.test(
    text,
  ) &&
  [...text.replace(/\s/g, "")].filter((c) =>
    /\p{Extended_Pictographic}/u.test(c),
  ).length <= 3;

const QUICK = [
  "Hi! 👋",
  "Assalamu alaikum 🙂",
  "Do you have the class notes? 📚",
];

const Tuitionchat = ({ id }) => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useSelector((state) => state?.auth);
  const [isProfileVisible, setIsProfileVisible] = useState(false);
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState(null);
  const [hasOlder, setHasOlder] = useState(false);
  const [text, setText] = useState("");
  const draft = useRef(""); // the text now, also between two fast taps
  const queue = useRef(Promise.resolve());
  const write = (value) => {
    draft.current = value;
    setText(value);
  };
  const isLoadingOlder = useRef(false);
  const box = useRef(null);
  const knownIds = useRef(new Set());
  const syncedId = useRef(null); // the server gave everything until here
  const isAtBottom = useRef(true);
  const [hasNewBelow, setHasNewBelow] = useState(false);

  // Adds messages once, in the right order. Returns how many were new.
  const add = useCallback((items) => {
    const fresh = items.filter((item) => !knownIds.current.has(item._id));
    if (!fresh.length) return 0;
    fresh.forEach((item) => knownIds.current.add(item._id));
    setMessages((old) =>
      [...(old || []), ...fresh].sort((a, b) => (a._id < b._id ? -1 : 1)),
    );
    return fresh.length;
  }, []);

  const markRead = useCallback(() => {
    if (document.visibilityState === "visible") {
      publicRequest.put(`/chats/${id}/read`).catch(() => {});
    }
  }, [id]);

  // Gets the messages that came while the app was not connected.
  const catchUp = useCallback(async () => {
    if (!syncedId.current || document.visibilityState !== "visible") return;
    try {
      const res = await publicRequest.get(
        `/chats/${id}/messages?after=${fewSecondsBefore(syncedId.current)}`,
      );
      const items = res.data.data;
      if (items.length) syncedId.current = items[items.length - 1]._id;
      if (add(items)) markRead();
    } catch (err) {
      // The next try comes in a few seconds.
    }
  }, [id, add, markRead]);

  useEffect(() => {
    let isOpen = true;
    Promise.all([
      publicRequest.get(`/chats/${id}`),
      publicRequest.get(`/chats/${id}/messages`),
    ])
      .then(([info, list]) => {
        if (!isOpen) return;
        const items = list.data.data;
        setChat(info.data.data);
        setMessages((old) => old || []); // a live one can be there already
        add(items);
        syncedId.current = items[items.length - 1]?._id || FIRST_ID;
        setHasOlder(items.length === PAGE);
        markRead();
      })
      .catch((err) => {
        if (!isOpen) return;
        toast.error(getErrorMessage(err));
        navigate("/buI/messages", { replace: true });
      });
    return () => {
      isOpen = false;
    };
  }, [id, navigate, markRead, add]);

  // Live messages. The timer is only a safety net: often when the live
  // connection is down, rarely when it works.
  useEffect(() => {
    const stopMessages = onRealtime("message", (message) => {
      if (message.conversation !== id) return;
      add([message]);
      if (message.sender._id !== currentUser?._id) markRead();
    });
    const stopConnect = onRealtime("connect", catchUp);
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      if (!isLive() || ticks % 5 === 0) catchUp();
    }, 4000);
    document.addEventListener("visibilitychange", catchUp);
    return () => {
      stopMessages();
      stopConnect();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", catchUp);
    };
  }, [id, add, catchUp, markRead, currentUser?._id]);

  useEffect(() => {
    if (!messages?.length) return;
    if (isAtBottom.current && box.current) {
      box.current.scrollTop = box.current.scrollHeight;
    } else if (messages.at(-1)?.sender?._id !== currentUser?._id) {
      setHasNewBelow(true); // a new message came while reading older ones
    }
  }, [messages, currentUser?._id]);
  const toBottom = () => {
    isAtBottom.current = true;
    setHasNewBelow(false);
    box.current?.scrollTo({
      top: box.current.scrollHeight,
      behavior: "smooth",
    });
  };

  const handleScroll = async () => {
    const { scrollTop, scrollHeight, clientHeight } = box.current;
    isAtBottom.current = scrollHeight - scrollTop - clientHeight < 80;
    if (isAtBottom.current) setHasNewBelow(false);
    if (scrollTop > 40 || !hasOlder || isLoadingOlder.current) return;
    isLoadingOlder.current = true;
    try {
      const res = await publicRequest.get(
        `/chats/${id}/messages?before=${messages[0]._id}`,
      );
      add(res.data.data);
      setHasOlder(res.data.data.length === PAGE);
      // Stay at the same message, not at the top.
      requestAnimationFrame(() => {
        if (box.current) {
          box.current.scrollTop = box.current.scrollHeight - scrollHeight;
        }
        isLoadingOlder.current = false;
      });
    } catch (err) {
      isLoadingOlder.current = false;
      toast.error(getErrorMessage(err), { toastId: "load-error" });
    }
  };

  const handleProfileClick = () => {
    setIsProfileVisible((prev) => !prev);
  };
  const hanlerBlock = async () => {
    const updated = await send("put", `/chats/${id}/block`, {
      isBlocked: !chat?.isBlockedByMe,
    });
    if (updated) setChat(updated);
    setIsProfileVisible(false);
  };
  const handleReport = async () => {
    const reason = window.prompt("What is the problem?");
    if (reason === null) return;
    await send("post", `/chats/${id}/report`, { reason });
    setIsProfileVisible(false);
  };
  const deliver = async (message) => {
    try {
      const res = await publicRequest.post(`/chats/${id}/messages`, {
        text: message,
      });
      isAtBottom.current = true;
      add([res.data.data]);
    } catch (err) {
      // Give the text back, so the student can try again.
      write([draft.current, message].filter(Boolean).join(" "));
      toast.error(getErrorMessage(err));
    }
  };
  // Messages go out one after the other, so they keep their order.
  const handleTuitons = (e) => {
    e?.preventDefault();
    const message = draft.current.trim();
    if (!message) return;
    write("");
    queue.current = queue.current.then(() => deliver(message));
  };

  const menuItem =
    "w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-[15px] font-medium text-[#13201A] hover:bg-[#F4F7F5]";
  const isClass = chat?.kind === "class";
  const firstName = chat?.title || "them";

  return (
    <div className="bg-[#EEF3F0] flex flex-col h-[100dvh] max-w-xl mx-auto">
      <header className="relative h-[68px] shrink-0 px-2 bg-white shadow-[0_1px_0_#E3E9E6] flex items-center gap-1.5 z-10">
        <Link
          to={state?.from || "/buI/messages"}
          aria-label="Back"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#13201A] shrink-0 hover:bg-[#F4F7F5]"
        >
          <LuArrowLeft size={24} aria-hidden="true" />
        </Link>
        <span className="relative shrink-0">
          {isClass ? (
            <span className="w-[42px] h-[42px] rounded-full bg-[#F4F7F5] flex items-center justify-center overflow-hidden">
              <img src={logo} alt="" className="w-9 h-9 object-contain" />
            </span>
          ) : (
            <Avatar person={chat} className="w-[42px] h-[42px] rounded-full" />
          )}
          {isClass && (
            <span
              className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full bg-white shadow flex items-center justify-center text-[11px] leading-none"
              aria-hidden="true"
            >
              👥
            </span>
          )}
        </span>
        <div className="flex-1 min-w-0 ms-1">
          <h1 className="text-base font-semibold leading-5 truncate">
            {chat?.title}
          </h1>
          <p className="text-[12px] text-[#00703B] font-medium">
            {isClass ? "Class chat · your whole batch" : "Private chat"}
          </p>
        </div>
        <button
          type="button"
          aria-label="Chat options"
          aria-expanded={isProfileVisible}
          onClick={handleProfileClick}
          className={`w-11 h-11 rounded-full flex items-center justify-center text-[#13201A] shrink-0 hover:bg-[#F4F7F5] ${
            isProfileVisible ? "bg-[#EDF0EE]" : ""
          }`}
        >
          <LuMoreVertical size={22} aria-hidden="true" />
        </button>
        {isProfileVisible && (
          <div className="ui-pop absolute right-2 top-[62px] z-20 w-52 bg-white rounded-2xl p-1.5 shadow-[0_0_0_1px_rgba(19,32,26,0.06),0_12px_28px_rgba(14,26,20,0.16)]">
            {chat?.kind === "direct" && (
              <button type="button" onClick={hanlerBlock} className={menuItem}>
                <LuBan
                  size={19}
                  className="text-[#66766E]"
                  aria-hidden="true"
                />
                {chat.isBlockedByMe ? "Unblock" : "Block"}
              </button>
            )}
            <button type="button" onClick={handleReport} className={menuItem}>
              <LuFlag size={19} className="text-[#66766E]" aria-hidden="true" />{" "}
              Report
            </button>
            <button
              type="button"
              onClick={handleProfileClick}
              className={menuItem}
            >
              <LuX size={19} className="text-[#66766E]" aria-hidden="true" />
              Close
            </button>
          </div>
        )}
      </header>

      <div className="relative flex-1 min-h-0">
        <div
          ref={box}
          onScroll={handleScroll}
          className="h-full overflow-y-auto px-3 pt-2 pb-3"
          style={{
            backgroundImage: "radial-gradient(#DCE6E0 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          {!messages ? (
            <LoaderHub type={"classMate"} />
          ) : messages.length ? (
            messages.map((item, i) => {
              const isMine = item.sender?._id === currentUser?._id;
              const before = messages[i - 1];
              const isFirst = !isSameGroup(before, item);
              const isLast = !isSameGroup(item, messages[i + 1]);
              const isNewDay =
                !before || dayOf(before.createdAt) !== dayOf(item.createdAt);
              const isBig = isOnlyEmoji(item.text || "");
              return (
                <Fragment key={item._id}>
                  {isNewDay && (
                    <div className="flex justify-center my-3">
                      <span className="text-[12px] font-semibold text-[#4F5F57] bg-white/90 rounded-full px-3 py-1 shadow-[0_1px_2px_rgba(19,32,26,0.08)]">
                        {dayLabel(item.createdAt)}
                      </span>
                    </div>
                  )}
                  <div
                    data-msg={isMine ? "mine" : "theirs"}
                    className={`flex items-end gap-2 ui-fade ${
                      isMine ? "justify-end" : ""
                    } ${isFirst ? "mt-2.5" : "mt-0.5"}`}
                  >
                    {!isMine &&
                      (isLast ? (
                        <Avatar
                          person={item.sender}
                          className="w-7 h-7 rounded-full"
                        />
                      ) : (
                        <span className="w-7 shrink-0" aria-hidden="true" />
                      ))}
                    <div
                      className={`max-w-[78%] min-w-0 flex flex-col ${
                        isMine ? "items-end" : "items-start"
                      }`}
                    >
                      {!isMine && isClass && isFirst && (
                        <span className="text-[12px] font-semibold text-[#00703B] px-3 mb-0.5">
                          {item.sender?.name || "Former student"}
                        </span>
                      )}
                      <div
                        data-bubble
                        className={
                          isBig
                            ? "text-[40px] leading-[48px] px-1"
                            : `px-3.5 py-2 text-[15px] leading-[21px] whitespace-pre-wrap break-words rounded-[20px] shadow-[0_1px_1px_rgba(19,32,26,0.08)] ${
                                isMine
                                  ? `bg-[#0F7A47] text-white ${isLast ? "rounded-br-md" : ""}`
                                  : `bg-white text-[#13201A] ${isLast ? "rounded-bl-md" : ""}`
                              }`
                        }
                      >
                        {item.text}
                      </div>
                      {isLast && (
                        <span className="text-[11px] text-[#6B7A72] mt-1 px-1.5">
                          {shortTime(item.createdAt)}
                        </span>
                      )}
                    </div>
                  </div>
                </Fragment>
              );
            })
          ) : (
            <div className="flex flex-col items-center text-center pt-16 px-6 ui-fade">
              <span className="relative">
                {isClass ? (
                  <span className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-[0_2px_10px_rgba(19,32,26,0.1)]">
                    <img
                      src={logo}
                      alt=""
                      className="w-14 h-14 object-contain"
                    />
                  </span>
                ) : (
                  <Avatar person={chat} className="w-20 h-20 rounded-full" />
                )}
                <span
                  className="absolute -right-2 -bottom-1 w-10 h-10 rounded-full bg-white shadow-[0_2px_10px_rgba(19,32,26,0.14)] flex items-center justify-center text-[22px] leading-none ui-float"
                  aria-hidden="true"
                >
                  👋
                </span>
              </span>
              <p className="text-[17px] font-semibold mt-5">
                {isClass ? "Say hi to your class" : `Say hi to ${firstName}`}
              </p>
              <p className="text-[14px] ui-muted mt-1">
                Messages show up here right away.
              </p>
              {!chat?.isBlocked && (
                <div className="flex flex-wrap justify-center gap-2 mt-5">
                  {QUICK.map((line) => (
                    <button
                      key={line}
                      type="button"
                      onClick={() => {
                        write(line);
                        handleTuitons();
                      }}
                      className="h-10 px-4 rounded-full bg-white text-[14px] font-medium shadow-[0_0_0_1px_#E3E9E6] active:scale-[0.97] duration-150"
                    >
                      {line}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        {hasNewBelow && (
          <button
            type="button"
            onClick={toBottom}
            className="ui-pop absolute bottom-3 left-1/2 -translate-x-1/2 h-9 px-4 rounded-full bg-[#0F7A47] text-white text-[13px] font-semibold flex items-center gap-1.5 shadow-[0_6px_16px_rgba(15,122,71,0.35)]"
          >
            <LuArrowDown size={16} aria-hidden="true" /> New message
          </button>
        )}
      </div>

      {chat?.isBlocked ? (
        <p className="bg-white shadow-[0_-1px_0_#E3E9E6] text-center ui-muted py-4">
          {chat.isBlockedByMe
            ? "You blocked this student."
            : "You can't send messages in this chat."}
        </p>
      ) : (
        <form
          onSubmit={handleTuitons}
          className="shrink-0 px-3 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] bg-white shadow-[0_-1px_0_#E3E9E6] flex gap-2.5 items-center"
        >
          <input
            type="text"
            name="message"
            aria-label="Message"
            placeholder={
              isClass ? "Message your class" : `Message ${firstName}`
            }
            autoComplete="off"
            maxLength={2000}
            value={text}
            onChange={(e) => write(e.target.value)}
            className="flex-1 min-w-0 h-12 rounded-full bg-[#F0F2F1] px-5 text-base outline-none focus:ring-2 focus:ring-[#0F7A47]"
          />
          <button
            type="button"
            aria-label="Send"
            onClick={handleTuitons}
            className={`w-12 h-12 shrink-0 rounded-full text-white flex items-center justify-center duration-200 active:scale-90 ${
              text.trim()
                ? "bg-[#0F7A47] shadow-[0_6px_16px_rgba(15,122,71,0.35)]"
                : "bg-[#9DBDAD]"
            }`}
          >
            <LuSendHorizonal size={22} aria-hidden="true" />
          </button>
        </form>
      )}
    </div>
  );
};

// A new key for each chat: nothing of one chat can stay in the next one.
const ChatPage = () => {
  const { id } = useParams();
  return <Tuitionchat key={id} id={id} />;
};

export default ChatPage;
