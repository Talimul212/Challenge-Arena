import { createElement, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { onRealtime } from "../helpers/realtime";
import InviteToast from "../Pages/SixCard/Components/Games/InviteToast";
import { gameApi } from "../Pages/SixCard/Components/Games/onlineKit";

const PING_EVERY = 30 * 1000;

// While a student has the app open, it tells the server "I'm online" every
// 30 seconds (so others can invite them to a game), and shows invites on
// any page. The live connection brings an invite at once; the check every
// 30 seconds makes sure none is missed.
export const useGameInvites = () => {
  const myId = useSelector((state) => state?.auth?.currentUser?._id);
  const navigate = useNavigate();

  useEffect(() => {
    if (!myId) return undefined;
    const shown = new Set();

    const show = (invite) => {
      if (!invite?._id || shown.has(invite._id)) return;
      shown.add(invite._id);
      const { pathname, search } = window.location;
      // The games page lists invites itself; in a match, no pop-ups.
      if (pathname === "/buI/games" && (!search || search.includes("match=")))
        return;
      const toastId = `invite-${invite._id}`;
      toast(createElement(InviteToast, { invite, toastId, navigate }), {
        toastId,
        autoClose: 30000,
        closeOnClick: false,
        icon: false,
      });
      if (navigator.userActivation?.hasBeenActive)
        navigator.vibrate?.([60, 40, 60]);
    };

    const ping = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const data = await gameApi.ping();
        data?.invites?.forEach(show);
      } catch {
        // Offline: try again later.
      }
    };

    ping();
    const timer = setInterval(ping, PING_EVERY);
    const stopInvites = onRealtime("gameInvite", show);
    const onVisible = () => document.visibilityState === "visible" && ping();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      stopInvites();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [myId, navigate]);
};
