import { useEffect } from "react";
import { useDispatch, useSelector, useStore } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { loadList } from "../features/campus/serviceApi";
import { itemAdded } from "../features/campus/campusSlice";
import {
  connectRealtime,
  disconnectRealtime,
  onRealtime,
} from "../helpers/realtime";

// Keeps the app connected while a student is logged in, and shows what is new.
export const useRealtime = () => {
  const myId = useSelector((state) => state?.auth?.currentUser?._id);
  const dispatch = useDispatch();
  const store = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!myId) return undefined;
    connectRealtime();
    const stopMessages = onRealtime("message", (message) => {
      const { conversation, sender, text } = message;
      if (store.getState().campus.lists.chats) loadList(dispatch, "chats");
      const isOpen = window.location.pathname === `/chatBox/${conversation}`;
      if (sender._id === myId || isOpen) return;
      toast.info(`${sender.name}: ${text.slice(0, 80)}`, {
        toastId: conversation, // one toast for each chat
        onClick: () => navigate(`/chatBox/${conversation}`),
      });
    });
    const stopNotifications = onRealtime("notification", (item) => {
      dispatch(itemAdded({ key: "notifications", item }));
      toast.info(item.text, {
        toastId: item._id,
        onClick: () => item.link && navigate(item.link),
      });
    });
    return () => {
      stopMessages();
      stopNotifications();
      disconnectRealtime();
    };
  }, [myId, dispatch, store, navigate]);
};
