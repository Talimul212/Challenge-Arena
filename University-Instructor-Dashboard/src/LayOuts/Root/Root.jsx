import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Top from "../../Components/Bars/Top/Top";
import Left from "../../Components/Bars/Left/Left";
import "../../index.css";
import { TOKEN_KEY, publicRequest } from "../../requestMethod";
import { send } from "../../helpers/send";
import { SessionContext } from "../../hooks/useSession";
import { useData } from "../../hooks/useData";
import { useDeskLive } from "../../hooks/useDeskLive";
import { can, canOpen, homeOf } from "../../helpers/access";
import { BTN_DARK, PANEL } from "../../helpers/ui";
import { AppSkeleton } from "../../Components/Loader/Skeletons";
import { LuRefreshCw, LuWifiOff } from "react-icons/lu";

const RAIL_KEY = "ui-menu-small";

const Root = () => {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  // On computers the menu can be made small: only the icons.
  const [isSmall, setIsSmall] = useState(
    () => localStorage.getItem(RAIL_KEY) === "1",
  );
  const toggleSmall = () =>
    setIsSmall((old) => {
      localStorage.setItem(RAIL_KEY, old ? "0" : "1");
      return !old;
    });
  const isLoggedIn = !!localStorage.getItem(TOKEN_KEY);
  // The role always comes from the server, not from the browser.
  const me = useData(isLoggedIn ? "/auth/me" : "");
  const role = me.data?.role;
  const canInbox = can(me.data, "inbox") && !me.data?.mustChangePassword;
  const inbox = useData(canInbox ? "/inbox" : "");
  // New messages, reports and student chats show up without a refresh.
  const { unreadChats } = useDeskLive(me.data, inbox);
  // A message is new until this person opens it. Opened ones count as seen
  // at once, before the list loads again.
  const [seenNow, setSeenNow] = useState(() => new Set());
  const isNewInbox = useCallback(
    (item) => !item.isSeen && !seenNow.has(item._id),
    [seenNow],
  );
  const newInbox = (inbox.data || []).filter(isNewInbox).length;
  const markSeen = useCallback(async (id) => {
    setSeenNow((old) => new Set(old).add(id));
    try {
      await publicRequest.put(`/inbox/${id}/seen`);
    } catch {
      setSeenNow((old) => {
        const next = new Set(old);
        next.delete(id);
        return next;
      });
    }
  }, []);
  const loadInbox = inbox.load;
  const markAllSeen = useCallback(async () => {
    if (await send("put", "/inbox/seen")) {
      setSeenNow((old) => {
        const next = new Set(old);
        (inbox.data || []).forEach((item) => next.add(item._id));
        return next;
      });
      loadInbox();
    }
  }, [inbox.data, loadInbox]);
  const session = useMemo(
    () => ({
      ...me.data,
      inbox,
      loadInbox,
      newInbox,
      isNewInbox,
      markSeen,
      markAllSeen,
      loadMe: me.load,
      unreadChats,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      me.data,
      me.load,
      inbox.data,
      inbox.error,
      loadInbox,
      newInbox,
      isNewInbox,
      markSeen,
      markAllSeen,
      unreadChats,
    ],
  );

  // The phone menu closes with Escape.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (!role) {
    if (!me.error) return <AppSkeleton />;
    return (
      <main className="relative isolate grid min-h-screen place-items-center p-5">
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 bg-gradient-to-br from-[#5FC074] via-[#3EA567] to-[#1F7A55]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1.2px)] bg-[length:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        </div>
        <div
          role="alert"
          className={`${PANEL} w-full max-w-md px-6 py-9 text-center`}
        >
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-amber-50 text-amber-700 ring-8 ring-amber-50/50">
            <LuWifiOff size={24} aria-hidden="true" />
          </span>
          <p className="mt-4 text-lg font-bold text-[#0B1F14]">
            Can&apos;t open the dashboard
          </p>
          <p className="mx-auto mt-1 max-w-xs text-sm text-slate-600">
            {me.error}
          </p>
          <button
            type="button"
            onClick={me.load}
            className={`${BTN_DARK} mt-6`}
          >
            <LuRefreshCw size={16} aria-hidden="true" /> Try again
          </button>
        </div>
      </main>
    );
  }
  if (!canOpen(me.data, pathname)) {
    return <Navigate to={homeOf(me.data)} replace />;
  }

  return (
    <SessionContext.Provider value={session}>
      <div className="relative isolate min-h-screen text-slate-900">
        {/* A fresh green frame with soft dots; the pages sit on one
              light sheet inside it. */}
        <div
          aria-hidden="true"
          className="fixed inset-0 -z-10 bg-gradient-to-br from-[#5FC074] via-[#3EA567] to-[#1F7A55]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1.2px)] bg-[length:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        </div>
        <Left
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          isSmall={isSmall}
          onToggleSmall={toggleSmall}
        />
        <div
          className={`transition-[padding] duration-300 lg:pe-3 lg:pt-3 ${
            isSmall ? "lg:ps-24" : "lg:ps-[15.5rem]"
          }`}
        >
          <div className="min-h-screen bg-[#F3F6F4] lg:mb-3 lg:min-h-[calc(100vh-24px)] lg:rounded-[30px] lg:shadow-[0_30px_70px_-30px_rgba(5,45,25,0.6)]">
            <Top onMenu={() => setMenuOpen(true)} />
            <main className="min-w-0 px-4 py-5 sm:px-6 lg:px-7 lg:pb-8 lg:pt-2">
              <Suspense fallback={null}>
                <Outlet></Outlet>
              </Suspense>
            </main>
          </div>
        </div>
      </div>
    </SessionContext.Provider>
  );
};

export default Root;
