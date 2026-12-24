import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import NavBar from "../../Components/NavBar/Navbar/NavBar";
import BottomBar from "../../Components/BottomBar/BottomBar";
import { useRealtime } from "../../hooks/useRealtime";
import { useGameInvites } from "../../hooks/useGameInvites";
import CallLayer from "../../Components/Calls/CallLayer";

const Main = () => {
  useRealtime();
  useGameInvites();
  const location = useLocation();
  const path = location.pathname.split("/")[1];
  const excludeRoute = [
    "login",
    "register",
    "adsForm",
    "booksDetalis",
    "profile",
    "chatBox",
  ];
  const hasBars = !excludeRoute.includes(path);
  return (
    // On wide screens the menu is a sidebar on the left: room for it.
    <div className={hasBars ? "min-[769px]:pl-[248px]" : ""}>
      {hasBars && <NavBar />}
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>

      {/* room for the floating bottom bar */}
      {!excludeRoute.includes(path) && (
        <div className="h-6" aria-hidden="true" />
      )}
      {!excludeRoute.includes(path) && (
        <div className="hidden max-[768px]:block cursor-pointer">
          <BottomBar />
        </div>
      )}
      <CallLayer />
    </div>
  );
};

export default Main;
