import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { publicRequest } from "../requestMethod";
import { can } from "../helpers/access";
import {
  announce,
  closeRealtime,
  onRealtime,
  openRealtime,
} from "../helpers/realtime";

const CHECK_EVERY = 15 * 1000;

// Keeps the dashboard up to date without a refresh: new contact messages and
// reports (Messages), and new messages from students (Student chat).
// The live connection tells at once; a small check every 15 seconds makes
// sure nothing is missed when it does not reach this page.
export const useDeskLive = (me, inbox) => {
  const navigate = useNavigate();
  const isReady = !!me?.role && !me.mustChangePassword;
  const canInbox = isReady && can(me, "inbox");
  const canChat = isReady && can(me, "chat");
  const [unreadChats, setUnreadChats] = useState(0);
  const loadInbox = inbox.load;

  useEffect(() => {
    if (!canInbox && !canChat) return undefined;
    let isOn = true;
    let last = null;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await publicRequest.get("/pulse/desk");
        const now = res.data.data;
        if (!isOn) return;
        if (now.chats) setUnreadChats(now.chats.unread);
        // A new or deleted message, or one opened on another computer.
        const inboxChanged =
          now.inbox?.latest !== last?.inbox?.latest ||
          now.inbox?.count !== last?.inbox?.count;
        if (last && inboxChanged) loadInbox();
        if (last && now.chats?.latest !== last.chats?.latest) {
          announce("chatsChanged");
          const isChatPage = window.location.pathname === "/UI/studentChat";
          if (now.chats.unread > (last.chats?.unread || 0) && !isChatPage) {
            toast.info("💬 A student wrote to you. Open Student chat.", {
              toastId: `chat-${now.chats.latest}`,
              onClick: () => navigate("/UI/studentChat"),
            });
          }
        }
        last = now;
      } catch {
        // The next check comes soon.
      }
    };
    check();
    const timer = setInterval(check, CHECK_EVERY);
    openRealtime();
    const stopInbox = onRealtime("inbox", check);
    const stopMessage = onRealtime("staffMessage", (message) => {
      if (!message.sender?.isStaff) check();
    });
    const stopConnect = onRealtime("connect", check);
    const stopAsked = onRealtime("deskCheck", check);
    const onVisible = () => document.visibilityState === "visible" && check();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      isOn = false;
      clearInterval(timer);
      stopInbox();
      stopMessage();
      stopConnect();
      stopAsked();
      document.removeEventListener("visibilitychange", onVisible);
      closeRealtime();
    };
  }, [canInbox, canChat, loadInbox, navigate]);

  // A pop-up for each new contact message or report (not for the first list).
  const known = useRef(null);
  useEffect(() => {
    const list = inbox.data;
    if (!list) return;
    if (known.current) {
      const fresh = list.filter((item) => !known.current.has(item._id));
      const isInboxPage = window.location.pathname === "/UI/notifications";
      if (!isInboxPage) {
        fresh.slice(0, 3).forEach((item) =>
          toast(
            item.kind === "report"
              ? `🚩 New report from ${item.name || "a student"}`
              : item.kind === "feedback"
                ? `⭐ New feedback from ${item.name || "a student"}${
                    item.rating ? ` (${item.rating} of 5)` : ""
                  }`
                : `✉️ New message from ${item.name || "a student"}`,
            {
              toastId: `inbox-${item._id}`,
              autoClose: 6000,
              onClick: () => navigate("/UI/notifications"),
            },
          ),
        );
      }
    }
    known.current = new Set(list.map((item) => item._id));
  }, [inbox.data, navigate]);

  return { unreadChats };
};
