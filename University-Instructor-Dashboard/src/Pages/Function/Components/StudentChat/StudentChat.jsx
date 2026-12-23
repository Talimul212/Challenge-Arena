import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { LuMessageCircle, LuMessagesSquare, LuPlus } from "react-icons/lu";
import PageHead from "../../../../Components/Common/PageHead";
import EmptyState from "../../../../Components/Common/EmptyState";
import SearchBox from "../../../../Components/Common/SearchBox";
import StudentAvatar from "../../../../Components/Common/StudentAvatar";
import { publicRequest } from "../../../../requestMethod";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { BTN_DARK, PANEL, plural } from "../../../../helpers/ui";
import { fromNow } from "../../../../helpers/format";
import {
  announce,
  closeRealtime,
  onRealtime,
  openRealtime,
} from "../../../../helpers/realtime";
import ChatWindow, { CHAT_HEIGHT } from "./ChatWindow";
import StudentPicker from "./StudentPicker";

// The chat's newest message, as the list shows it.
const lastOf = (message) => ({
  text: message.text.slice(0, 120),
  sender: message.sender?._id,
  senderName: message.sender?.name,
  createdAt: message.createdAt,
});

// Write to one student at a time from the dashboard.
const StudentChat = () => {
  const [chats, setChats] = useState(null);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);
  const [fresh, setFresh] = useState(null); // opened, with no message yet
  const [query, setQuery] = useState("");
  const [isPicking, setIsPicking] = useState(false);
  const [params, setParams] = useSearchParams();
  const known = useRef([]);
  const openNow = useRef(null);

  known.current = chats || [];
  openNow.current = openId;

  const loadChats = useCallback(async () => {
    try {
      const res = await publicRequest.get("/staffChats");
      setChats(res.data.data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  // Moves a chat to the top with its newest message.
  const bump = useCallback((chat, message) => {
    setChats((old) => {
      const list = old || [];
      const saved = list.find((item) => item._id === chat._id) || chat;
      const isUnread = !message.sender?.isStaff && openNow.current !== chat._id;
      return [
        { ...saved, lastMessage: lastOf(message), isUnread },
        ...list.filter((item) => item._id !== chat._id),
      ];
    });
  }, []);

  const markRead = useCallback((id) => {
    setChats((old) =>
      old?.some((item) => item._id === id && item.isUnread)
        ? old.map((item) =>
            item._id === id ? { ...item, isUnread: false } : item,
          )
        : old,
    );
    // Then the unread count in the menu changes at once.
    publicRequest
      .put(`/staffChats/${id}/read`)
      .then(() => announce("deskCheck"))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  // Live: new messages move their chat to the top.
  useEffect(() => {
    openRealtime();
    const stopMessage = onRealtime("staffMessage", (message) => {
      const chat = known.current.find(
        (item) => item._id === message.conversation,
      );
      if (chat) bump(chat, message);
      else loadChats();
    });
    const stopConnect = onRealtime("connect", loadChats);
    // The check of the whole dashboard saw new messages.
    const stopChanged = onRealtime("chatsChanged", loadChats);
    return () => {
      stopMessage();
      stopConnect();
      stopChanged();
      closeRealtime();
    };
  }, [bump, loadChats]);

  const closePicker = useCallback(() => setIsPicking(false), []);

  const startChat = useCallback(async (studentId) => {
    try {
      const res = await publicRequest.post("/staffChats", { studentId });
      const chat = res.data.data;
      if (!known.current.some((item) => item._id === chat._id)) setFresh(chat);
      setOpenId(chat._id);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, []);

  // "Message" on the Students page opens the chat with that student.
  useEffect(() => {
    const studentId = params.get("with");
    if (!studentId) return;
    setParams({}, { replace: true });
    startChat(studentId);
  }, [params, setParams, startChat]);

  const all = chats || [];
  const open =
    all.find((item) => item._id === openId) ||
    (fresh?._id === openId ? fresh : null);
  const unread = all.filter((item) => item.isUnread).length;
  const text = query.trim().toLowerCase();
  const shown = all.filter(
    (item) =>
      !text ||
      item.student?.name?.toLowerCase().includes(text) ||
      String(item.student?.studentId || "").includes(text),
  );
  const newChat = (
    <button
      type="button"
      onClick={() => setIsPicking(true)}
      className={BTN_DARK}
    >
      <LuPlus size={17} aria-hidden="true" />
      New chat
    </button>
  );

  return (
    <div className="space-y-5">
      <PageHead
        title="Student chat"
        note="Write to one student at a time. Messages are saved at once; students see and answer them in the app after its next update."
        chips={[
          { label: plural(all.length, "chat"), Icon: LuMessagesSquare },
          ...(unread
            ? [{ label: `${unread} unread`, Icon: LuMessageCircle }]
            : []),
        ]}
      >
        {newChat}
      </PageHead>

      <div className="grid items-start gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
        <section
          aria-label="Chats"
          className={`${PANEL} ${CHAT_HEIGHT} flex-col overflow-hidden ${
            open ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="border-b border-slate-100 p-3">
            <SearchBox
              value={query}
              onChange={setQuery}
              placeholder="Search chats"
            />
          </div>
          {!shown.length ? (
            <EmptyState
              className="flex-1"
              Icon={LuMessagesSquare}
              title={
                error ||
                (!chats
                  ? "Loading..."
                  : all.length
                    ? "No chat matches"
                    : "No chats yet")
              }
              note={
                chats && !all.length && !error
                  ? "Start a chat with a student. It shows here."
                  : ""
              }
            />
          ) : (
            <ul className="flex-1 space-y-0.5 overflow-y-auto p-2">
              {shown.map((chat) => {
                const isOn = chat._id === openId;
                const last = chat.lastMessage;
                const isFromMe =
                  last && String(last.sender) !== String(chat.student?._id);
                return (
                  <li key={chat._id}>
                    <button
                      type="button"
                      aria-current={isOn || undefined}
                      onClick={() => setOpenId(chat._id)}
                      className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E9E5B]/40 ${
                        isOn ? "bg-[#E8F5EC]" : "hover:bg-slate-50"
                      }`}
                    >
                      <span className="relative shrink-0">
                        <StudentAvatar
                          student={chat.student}
                          className="h-11 w-11 text-sm"
                        />
                        {chat.isUnread && (
                          <span
                            aria-hidden="true"
                            className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-[#2E9E5B] ring-2 ring-white"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span
                            className={`truncate text-sm ${
                              chat.isUnread
                                ? "font-bold text-[#0B1F14]"
                                : "font-semibold text-slate-800"
                            }`}
                          >
                            {chat.student?.name || "Former student"}
                          </span>
                          {last && (
                            <span className="shrink-0 text-[11px] text-slate-400">
                              {fromNow(last.createdAt)}
                            </span>
                          )}
                        </span>
                        <span
                          className={`block truncate text-xs ${
                            chat.isUnread
                              ? "font-semibold text-slate-700"
                              : "text-slate-500"
                          }`}
                        >
                          {chat.isUnread && (
                            <span className="sr-only">Unread: </span>
                          )}
                          {isFromMe && "You: "}
                          {last?.text}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {open ? (
          <ChatWindow
            key={open._id}
            chat={open}
            onBack={() => setOpenId(null)}
            onSent={bump}
            onRead={markRead}
          />
        ) : (
          <section
            className={`${PANEL} ${CHAT_HEIGHT} hidden flex-col items-center justify-center lg:flex`}
          >
            <EmptyState
              Icon={LuMessageCircle}
              title="Pick a chat"
              note="Or start a new one with any student."
            >
              {newChat}
            </EmptyState>
          </section>
        )}
      </div>

      {isPicking && (
        <StudentPicker
          onClose={closePicker}
          onPick={(student) => {
            setIsPicking(false);
            startChat(student._id);
          }}
        />
      )}
    </div>
  );
};

export default StudentChat;
