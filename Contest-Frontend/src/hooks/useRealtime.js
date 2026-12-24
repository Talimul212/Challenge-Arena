import { useEffect } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loadList } from "../features/campus/serviceApi";
import { itemAdded } from "../features/campus/campusSlice";
import {
  announce,
  connectRealtime,
  disconnectRealtime,
  onRealtime,
} from "../helpers/realtime";
import { publicRequest } from "../requestMethod";
import { emojiOf, isForMe } from "./useNotifications";

const CHECK_EVERY = 10 * 1000;

// Keeps the app connected while a student is logged in, and shows what is new.
// The live connection brings news and messages at once. The server can run in several
// copies, and a copy tells only the phones connected to it, so the app also
// asks every 10 seconds "is there something new?" (a very small answer) and
// loads the lists only when there is: nothing waits for a refresh.
export const useRealtime = () => {
  const myId = useSelector((state) => state?.auth?.currentUser?._id);
  const dispatch = useDispatch();
  const store = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!myId) return undefined;
    const known = new Set(); // notifications already shown or old
    let hasLoaded = false;
    const lastShown = new Map(); // chat id: time of its newest message seen
    let lastChats = null;

    const showMessage = (chatId, name, text) => {
      const path = window.location.pathname;
      if (path === `/chatBox/${chatId}` || path === "/buI/messages") return;
      toast.info(`${name}: ${String(text).slice(0, 80)}`, {
        toastId: chatId, // one toast for each chat
        onClick: () => navigate(`/chatBox/${chatId}`),
      });
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(40);
    };

    // Every time the chat list changes (live, by the checks below or on the
    // Messages page), a new message from someone else gets a pop-up once.
    const stopChats = store.subscribe(() => {
      const chats = store.getState().campus.lists.chats?.data;
      if (!chats || chats === lastChats) return;
      const isFirst = lastChats === null;
      lastChats = chats;
      chats.forEach((chat) => {
        const last = chat.lastMessage;
        if (!last?.createdAt) return;
        const before = lastShown.get(chat._id);
        lastShown.set(chat._id, last.createdAt);
        if (isFirst || !chat.isUnread || (before && before >= last.createdAt))
          return;
        const name =
          chat.kind === "class"
            ? `${last.senderName || "Classmate"} in ${chat.title}`
            : last.senderName || chat.title;
        showMessage(chat._id, name, last.text);
      });
    });

    const show = (item) => {
      known.add(item._id);
      if (window.location.pathname === "/buI/notifications") return;
      toast(item.text, {
        toastId: item._id,
        icon: () => emojiOf(item),
        autoClose: 5000,
        onClick: () => navigate(item.link || "/buI/notifications"),
      });
      // A short buzz on phones (only allowed after the student tapped once).
      if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(40);
    };

    const refresh = async () => {
      loadList(dispatch, "chats", undefined, { quiet: true });
      await loadList(dispatch, "notifications", undefined, { quiet: true });
      const list = store.getState().campus.lists.notifications;
      if (!list?.data || list.error) return;
      const fresh = list.data.filter(
        (item) => !known.has(item._id) && isForMe(item, myId),
      );
      list.data.forEach((item) => known.add(item._id));
      // The first list is old news; after that, new items get a pop-up.
      if (!hasLoaded) {
        hasLoaded = true;
        return;
      }
      if (fresh.length > 3) {
        show({
          _id: `many-${Date.now()}`,
          text: `${fresh.length} new notifications`,
          link: "/buI/notifications",
        });
      } else {
        fresh.reverse().forEach(show); // the oldest first
      }
    };

    refresh();
    connectRealtime();
    const stopMessages = onRealtime("message", (message) => {
      const { conversation, sender, text, createdAt } = message;
      const before = lastShown.get(conversation);
      if (createdAt && !(before && before >= createdAt)) {
        lastShown.set(conversation, createdAt);
        if (sender?._id !== myId) showMessage(conversation, sender?.name, text);
      }
      loadList(dispatch, "chats", undefined, { quiet: true });
    });
    const stopNotifications = onRealtime("notification", (item) => {
      if (!isForMe(item, myId) || known.has(item._id)) return;
      dispatch(itemAdded({ key: "notifications", item }));
      show(item);
    });
    // Catch up after the connection was down or the app was in the background.
    const stopConnect = onRealtime("connect", refresh);
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    let last = null;
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const res = await publicRequest.get("/pulse");
        const now = res.data.data;
        const isNew =
          last &&
          (now.notification !== last.notification || now.chat !== last.chat);
        // The home slider changed in the dashboard.
        if (last && now.slides !== last.slides) announce("slides");
        // Someone is calling (when the live connection did not say so).
        if (now.call) announce("call", { type: "ring", _id: now.call });
        last = now;
        if (isNew) refresh();
      } catch {
        // Offline: the next check comes soon.
      }
    };
    check();
    const timer = setInterval(check, CHECK_EVERY);
    return () => {
      stopChats();
      stopMessages();
      stopNotifications();
      stopConnect();
      document.removeEventListener("visibilitychange", onVisible);
      clearInterval(timer);
      disconnectRealtime();
    };
  }, [myId, dispatch, store, navigate]);
};
