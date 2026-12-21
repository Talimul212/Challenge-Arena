import { Suspense, useMemo } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import Top from "../../Components/Bars/Top/Top";
import Left from "../../Components/Bars/Left/Left";
import "../../index.css";
import { TOKEN_KEY } from "../../requestMethod";
import { SessionContext } from "../../hooks/useSession";
import { useData } from "../../hooks/useData";
import { canOpen, homeOf } from "../../helpers/access";

const Root = () => {
  const { pathname } = useLocation();
  const isLoggedIn = !!localStorage.getItem(TOKEN_KEY);
  // The role always comes from the server, not from the browser.
  const me = useData(isLoggedIn ? "/auth/me" : "");
  const role = me.data?.role;
  const inbox = useData(role === "admin" ? "/inbox" : "");
  const session = useMemo(
    () => ({ ...me.data, inbox, loadInbox: inbox.load }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [me.data, inbox.data, inbox.error, inbox.load]
  );

  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (!role) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        {me.error ? (
          <>
            <p>{me.error}</p>
            <button
              onClick={me.load}
              className="bg-[#00bf63] text-white font-semibold px-5 py-1 rounded shadow-lg"
            >
              Try again
            </button>
          </>
        ) : (
          <span className="loading loading-spinner loading-lg text-[#00bf63]" />
        )}
      </div>
    );
  }
  if (!canOpen(role, pathname)) return <Navigate to={homeOf(role)} replace />;

  return (
    <SessionContext.Provider value={session}>
      <div className=" ">
        <Top />
        <div className="drawer lg:drawer-open pt-[70px] ps-[90px]">
          <input
            id="my-drawer-2"
            type="checkbox"
            className="drawer-toggle  w-80 "
          />

          <div className="drawer-content flex flex-col  mt-5 ">
            <Suspense fallback={null}>
              <Outlet></Outlet>
            </Suspense>
          </div>
          <Left />
        </div>
      </div>
    </SessionContext.Provider>
  );
};

export default Root;
