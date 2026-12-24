/* eslint-disable react/prop-types */
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  LuArrowDown,
  LuArrowLeft,
  LuBan,
  LuCheck,
  LuCopy,
  LuFlag,
  LuMoreVertical,
  LuPencil,
  LuPhone,
  LuSendHorizonal,
  LuTrash2,
  LuVideo,
  LuX,
} from "react-icons/lu";
import { startCall } from "../../helpers/callEngine";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { publicRequest } from "../../requestMethod";
import { getErrorMessage } from "../../helpers/errorMessage";
import {
  CHAT_REACTIONS as REACTIONS,
  shortTime,
  staffLabel,
} from "../../helpers/format";
import logo from "../../assets/logo/BU.png";
import { isLive, onRealtime } from "../../helpers/realtime";
import { send } from "../../features/campus/serviceApi";
import Avatar from "../Common/Avatar";
import Sheet from "../Common/Sheet";
import LoaderHub from "../Loader/LoaderHub";
import MessageReactions from "./MessageReactions";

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

// The parts of a message that can change after it was sent.
const sameContent = (a, b) =>
  a.text === b.text &&
  a.editedAt === b.editedAt &&
  a.deletedAt === b.deletedAt &&
  JSON.stringify(a.reactions || []) === JSON.stringify(b.reactions || []);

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
  const lastIdRef = useRef(null);
  const input = useRef(null);
  const [menuFor, setMenuFor] = useState(null); // the message with the open menu
  const [isAskingDelete, setIsAskingDelete] = useState(false);
  const [editing, setEditing] = useState(null); // the message being edited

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

  // Edits, deletes and reactions of messages that are already here.
  const change = useCallback((items) => {
    setMessages((old) => {
      if (!old) return old;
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
    });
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
      // The newest page again: edits, deletes and reactions of the last ones.
      const recent = await publicRequest.get(`/chats/${id}/messages`);
      change(recent.data.data);
    } catch (err) {
      // The next try comes in a few seconds.
    }
  }, [id, add, change, markRead]);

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
    const stopChanges = onRealtime("messageUpdate", (item) => {
      if (item.conversation === id) change([item]);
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
      stopChanges();
      stopConnect();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", catchUp);
    };
  }, [id, add, change, catchUp, markRead, currentUser?._id]);

  useEffect(() => {
    if (!messages?.length) return;
    // Only a new last message moves the chat (not an edit or a reaction).
    const lastId = messages.at(-1)._id;
    if (lastId === lastIdRef.current) return;
    lastIdRef.current = lastId;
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
  // ---- Edit, delete, react
  const myId = currentUser?._id;
  const openMenu = (item) => {
    if (item.deletedAt || String(item._id).startsWith("tmp")) return;
    setIsAskingDelete(false);
    setMenuFor(item);
  };
  const closeMenu = useCallback(() => setMenuFor(null), []);
  const saveChange = async (method, path, body) => {
    try {
      const res = await publicRequest[method](
        `/chats/${id}/messages/${path}`,
        body,
      );
      change([res.data.data]);
      return true;
    } catch (err) {
      toast.error(getErrorMessage(err));
      return false;
    }
  };
  const react = (item, emoji) => {
    const mine = item.reactions?.find((one) => String(one.by) === myId);
    const next = mine?.emoji === emoji ? null : emoji;
    const others = (item.reactions || []).filter(
      (one) => String(one.by) !== myId,
    );
    // Shows at once; the server's answer follows.
    change([
      {
        ...item,
        reactions: next ? [...others, { by: myId, emoji: next }] : others,
      },
    ]);
    setMenuFor(null);
    saveChange("put", `${item._id}/reaction`, { emoji: next });
  };
  const startEdit = (item) => {
    setMenuFor(null);
    setEditing(item);
    write(item.text);
    requestAnimationFrame(() => input.current?.focus());
  };
  const stopEdit = () => {
    setEditing(null);
    write("");
  };
  const remove = async (item) => {
    setMenuFor(null);
    if (await saveChange("delete", item._id)) toast("Message deleted");
  };
  const copy = (item) => {
    setMenuFor(null);
    navigator.clipboard
      ?.writeText(item.text)
      .then(() => toast("Copied", { autoClose: 1200 }))
      .catch(() => {});
  };

  // Messages go out one after the other, so they keep their order.
  const handleTuitons = (e) => {
    e?.preventDefault();
    const message = draft.current.trim();
    if (!message) return;
    if (editing) {
      const item = editing;
      stopEdit();
      if (message !== item.text) saveChange("put", item._id, { text: message });
      return;
    }
    write("");
    queue.current = queue.current.then(() => deliver(message));
  };

  const menuItem =
    "w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-[15px] font-medium text-[#13201A] hover:bg-[#F4F7F5]";
  const isClass = chat?.kind === "class";
  // A chat with someone from the dashboard: admin, staff or a teacher.
  const isStaff = chat?.kind === "staff";
  const hasLogo = isClass || isStaff;
  const firstName = chat?.title || "them";
  const subtitle = isClass
    ? "Class chat · your whole batch"
    : isStaff
      ? `${staffLabel(chat.staffRole)} · University Instructor`
      : "Private chat";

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
          {hasLogo ? (
            <span className="w-[42px] h-[42px] rounded-full bg-[#F4F7F5] flex items-center justify-center overflow-hidden">
              <img src={logo} alt="" className="w-9 h-9 object-contain" />
            </span>
          ) : (
            <Avatar person={chat} className="w-[42px] h-[42px] rounded-full" />
          )}
          {hasLogo && (
            <span
              className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full bg-white shadow flex items-center justify-center text-[11px] leading-none"
              aria-hidden="true"
            >
              {isStaff ? "🏫" : "👥"}
            </span>
          )}
        </span>
        <div className="flex-1 min-w-0 ms-1">
          <h1 className="text-base font-semibold leading-5 truncate">
            {chat?.title}
          </h1>
          <p className="text-[12px] text-[#00703B] font-medium">{subtitle}</p>
        </div>
        {chat?.kind === "direct" && !chat.isBlocked && (
          <>
            {[
              ["audio", "Audio call", LuPhone],
              ["video", "Video call", LuVideo],
            ].map(([kind, label, Icon]) => (
              <button
                key={kind}
                type="button"
                aria-label={label}
                title={label}
                onClick={() =>
                  startCall({
                    chatId: chat._id,
                    kind,
                    peer: {
                      name: chat.title,
                      photoURL: chat.photoURL,
                      gender: chat.gender,
                    },
                  })
                }
                className="w-11 h-11 rounded-full flex items-center justify-center text-[#0F7A47] shrink-0 hover:bg-[#F4F7F5]"
              >
                <Icon size={21} aria-hidden="true" />
              </button>
            ))}
          </>
        )}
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
          {isStaff && (
            <p className="mx-auto my-2 w-fit max-w-full rounded-2xl bg-[#FFF6E5] px-3 py-1.5 text-center text-[12px] leading-4 font-medium text-[#7A4B00]">
              🏫 A private chat with the university. Only you and {firstName}{" "}
              can see it.
            </p>
          )}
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
              const isDeleted = !!item.deletedAt;
              const isBig = !isDeleted && isOnlyEmoji(item.text || "");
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
                      (isLast && item.sender?.isStaff ? (
                        <span className="w-7 h-7 shrink-0 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-[0_1px_2px_rgba(19,32,26,0.12)]">
                          <img
                            src={logo}
                            alt=""
                            className="w-6 h-6 object-contain"
                          />
                        </span>
                      ) : isLast ? (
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
                      {isDeleted ? (
                        <div
                          data-bubble
                          data-deleted
                          className="px-3.5 py-2 text-[14px] leading-5 italic rounded-[20px] border border-dashed border-[#C3CFC8] bg-white/60 text-[#5B6B63]"
                        >
                          🚫{" "}
                          {isMine
                            ? "You deleted this message"
                            : "This message was deleted"}
                        </div>
                      ) : (
                        <div
                          data-bubble
                          role="button"
                          tabIndex={0}
                          aria-label={`Message: ${item.text}. Tap to react${isMine ? ", edit or delete" : ""}`}
                          onClick={() => openMenu(item)}
                          onKeyDown={(e) => e.key === "Enter" && openMenu(item)}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            openMenu(item);
                          }}
                          className={`cursor-pointer select-none active:scale-[0.98] duration-150 ${
                            isBig
                              ? "text-[40px] leading-[48px] px-1"
                              : `px-3.5 py-2 text-[15px] leading-[21px] whitespace-pre-wrap break-words rounded-[20px] shadow-[0_1px_1px_rgba(19,32,26,0.08)] ${
                                  isMine
                                    ? `bg-[#0F7A47] text-white ${isLast ? "rounded-br-md" : ""}`
                                    : `bg-white text-[#13201A] ${isLast ? "rounded-bl-md" : ""}`
                                }`
                          } ${editing?._id === item._id ? "ring-2 ring-[#F5B544]" : ""}`}
                        >
                          {item.text}
                        </div>
                      )}
                      {!isDeleted && (
                        <MessageReactions
                          reactions={item.reactions}
                          myId={myId}
                          isMine={isMine}
                          onOpen={() => openMenu(item)}
                        />
                      )}
                      {(isLast || (item.editedAt && !isDeleted)) && (
                        <span className="text-[11px] text-[#6B7A72] mt-1 px-1.5">
                          {isLast && shortTime(item.createdAt)}
                          {isLast && item.editedAt && !isDeleted && " · "}
                          {item.editedAt && !isDeleted && "Edited"}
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
        <>
          {editing && (
            <div className="shrink-0 bg-white px-4 pt-2 flex items-center gap-2 text-[13px] text-[#7A4B00]">
              <LuPencil size={15} aria-hidden="true" />
              <span className="flex-1 min-w-0 truncate">
                <b>Editing</b> · {editing.text}
              </span>
              <button
                type="button"
                onClick={stopEdit}
                aria-label="Stop editing"
                className="w-9 h-9 -me-2 rounded-full flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5]"
              >
                <LuX size={18} aria-hidden="true" />
              </button>
            </div>
          )}
          <form
            onSubmit={handleTuitons}
            className="shrink-0 px-3 pt-2.5 pb-[max(14px,env(safe-area-inset-bottom))] bg-white shadow-[0_-1px_0_#E3E9E6] flex gap-2.5 items-center"
          >
            <input
              ref={input}
              type="text"
              name="message"
              aria-label={editing ? "Edit your message" : "Message"}
              placeholder={
                isClass ? "Message your class" : `Message ${firstName}`
              }
              autoComplete="off"
              maxLength={2000}
              value={text}
              onChange={(e) => write(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && editing && stopEdit()}
              className="flex-1 min-w-0 h-12 rounded-full bg-[#F0F2F1] px-5 text-base outline-none focus:ring-2 focus:ring-[#0F7A47]"
            />
            <button
              type="button"
              aria-label={editing ? "Save the change" : "Send"}
              onClick={handleTuitons}
              className={`w-12 h-12 shrink-0 rounded-full text-white flex items-center justify-center duration-200 active:scale-90 ${
                text.trim()
                  ? "bg-[#0F7A47] shadow-[0_6px_16px_rgba(15,122,71,0.35)]"
                  : "bg-[#9DBDAD]"
              }`}
            >
              {editing ? (
                <LuCheck size={22} aria-hidden="true" />
              ) : (
                <LuSendHorizonal size={22} aria-hidden="true" />
              )}
            </button>
          </form>
        </>
      )}

      <Sheet
        isOpen={!!menuFor}
        handleClose={closeMenu}
        title={isAskingDelete ? "Delete this message?" : "Message"}
      >
        {menuFor && isAskingDelete ? (
          <>
            <p className="text-[14px] leading-5 text-[#4F5F57]">
              Everyone in this chat will see &quot;This message was
              deleted&quot;.
            </p>
            <div className="flex gap-2 mt-4">
              <button
                type="button"
                onClick={() => setIsAskingDelete(false)}
                className="ui-btn-soft flex-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => remove(menuFor)}
                className="flex-1 min-h-[44px] rounded-2xl bg-[#D92D20] text-white text-[15px] font-semibold active:scale-[0.98] duration-150"
              >
                Delete
              </button>
            </div>
          </>
        ) : (
          menuFor && (
            <>
              <p className="text-[14px] leading-5 text-[#4F5F57] bg-[#F4F7F5] rounded-2xl px-3 py-2 line-clamp-3 break-words">
                {menuFor.text}
              </p>
              <div
                role="group"
                aria-label="React"
                className="flex justify-between gap-1.5 mt-3"
              >
                {REACTIONS.map((emoji) => {
                  const isPicked = menuFor.reactions?.some(
                    (one) => String(one.by) === myId && one.emoji === emoji,
                  );
                  return (
                    <button
                      key={emoji}
                      type="button"
                      aria-label={`React ${emoji}`}
                      aria-pressed={isPicked}
                      disabled={!!chat?.isBlocked}
                      onClick={() => react(menuFor, emoji)}
                      className={`flex-1 aspect-square max-w-[60px] rounded-2xl text-[28px] leading-none flex items-center justify-center active:scale-90 duration-150 disabled:opacity-40 ${
                        isPicked
                          ? "bg-[#E7F8EF] ring-2 ring-[#0F7A47]"
                          : "bg-[#F4F7F5]"
                      }`}
                    >
                      {emoji}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-col mt-3 -mx-2">
                <button
                  type="button"
                  onClick={() => copy(menuFor)}
                  className={menuItem}
                >
                  <LuCopy
                    size={19}
                    className="text-[#66766E]"
                    aria-hidden="true"
                  />
                  Copy text
                </button>
                {menuFor.sender?._id === myId && !chat?.isBlocked && (
                  <button
                    type="button"
                    onClick={() => startEdit(menuFor)}
                    className={menuItem}
                  >
                    <LuPencil
                      size={19}
                      className="text-[#66766E]"
                      aria-hidden="true"
                    />
                    Edit
                  </button>
                )}
                {menuFor.sender?._id === myId && (
                  <button
                    type="button"
                    onClick={() => setIsAskingDelete(true)}
                    className={`${menuItem} !text-[#B42318]`}
                  >
                    <LuTrash2 size={19} aria-hidden="true" />
                    Delete
                  </button>
                )}
              </div>
            </>
          )
        )}
      </Sheet>
    </div>
  );
};

// A new key for each chat: nothing of one chat can stay in the next one.
const ChatPage = () => {
  const { id } = useParams();
  return <Tuitionchat key={id} id={id} />;
};

export default ChatPage;
