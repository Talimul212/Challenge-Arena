/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LuArrowUpRight,
  LuChevronDown,
  LuLogOut,
  LuMail,
  LuMenu,
  LuSearch,
  LuUser,
} from "react-icons/lu";
import { can, canOpen } from "../../../helpers/access";
import { TOKEN_KEY } from "../../../requestMethod";
import { useSession } from "../../../hooks/useSession";
import { pageTitle } from "../../../demoData";

const ROLE_LABEL = { admin: "Admin", staff: "Staff", teacher: "Teacher" };

const initialsOf = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

const today = () =>
  new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const Top = ({ onMenu }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const session = useSession();
  const { role, name, email, newInbox } = session;
  // The round white buttons on the right.
  const SOFT =
    "bg-white text-slate-700 ring-1 ring-slate-200/80 hover:text-[#17603D] hover:ring-[#2E9E5B]/40";
  // Only the messages this person has not opened yet.
  const count = newInbox;
  const canSearch = canOpen(session, "/UI/students");
  const [query, setQuery] = useState("");
  const searchBox = useRef(null);

  // Ctrl+K (or Cmd+K) jumps to the search box.
  useEffect(() => {
    if (!canSearch) return;
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchBox.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canSearch]);

  const handleSearch = (e) => {
    e.preventDefault();
    const text = query.trim();
    if (!text) return;
    navigate(`/UI/students?q=${encodeURIComponent(text)}`);
    setQuery("");
    searchBox.current?.blur();
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200/70 bg-[#F3F6F4] px-4 sm:px-6 lg:top-3 lg:h-[78px] lg:rounded-t-[30px] lg:border-0 lg:px-7">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="grid h-10 w-10 place-items-center rounded-full text-slate-700 hover:bg-slate-100 lg:hidden"
      >
        <LuMenu size={22} aria-hidden="true" />
      </button>

      <div className="min-w-0 flex-1 md:flex-none">
        <h1 className="truncate text-lg font-extrabold tracking-tight text-[#0B1F14] sm:text-xl">
          {pageTitle(pathname)}
        </h1>
        <p className="hidden text-xs font-medium text-slate-500 sm:block">
          {today()}
        </p>
      </div>

      {canSearch ? (
        <form
          role="search"
          onSubmit={handleSearch}
          className="mx-auto hidden w-full max-w-md md:block"
        >
          <label className="relative block">
            <span className="sr-only">Search students</span>
            <LuSearch
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              ref={searchBox}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search students by name or ID"
              className="h-11 w-full rounded-full bg-white pe-20 ps-11 text-sm text-slate-800 outline-none ring-1 ring-slate-200/80 transition placeholder:text-slate-500 focus:ring-2 focus:ring-[#2E9E5B]/50"
            />
            <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md bg-white px-2 py-0.5 font-sans text-[11px] font-semibold text-slate-500 shadow-sm ring-1 ring-slate-200 lg:block">
              Ctrl K
            </kbd>
          </label>
        </form>
      ) : (
        <div className="hidden flex-1 md:block" />
      )}

      {can(session, "inbox") && !session.mustChangePassword && (
        <Link
          to="/UI/notifications"
          title="Messages"
          aria-label={count ? `Messages, ${count} new` : "Messages"}
          className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition ${SOFT}`}
        >
          <LuMail size={19} aria-hidden="true" />
          {count > 0 && (
            <p className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[11px] font-bold leading-5 text-white ring-2 ring-white">
              {count}
            </p>
          )}
        </Link>
      )}

      <div className="dropdown dropdown-end">
        <div
          tabIndex={0}
          role="button"
          aria-label="Account menu"
          className={`flex h-11 items-center gap-2.5 rounded-full pe-3 ps-1 transition ${SOFT}`}
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#2E9E5B] to-[#17603D] text-xs font-bold text-white">
            {initialsOf(name)}
          </span>
          <span className="hidden text-left leading-tight md:block">
            <span className="block max-w-40 truncate text-sm font-semibold text-slate-900">
              {name}
            </span>
            <span className="block text-xs text-slate-500">
              {ROLE_LABEL[role]}
            </span>
          </span>
          <LuChevronDown
            size={16}
            aria-hidden="true"
            className="text-slate-500"
          />
        </div>
        <ul
          tabIndex={0}
          className="menu dropdown-content z-[1] mt-2 w-60 rounded-2xl bg-white p-2 shadow-xl ring-1 ring-slate-900/5"
        >
          <li className="pointer-events-none px-3 py-2">
            <span className="block p-0 text-sm font-semibold text-slate-900">
              {name}
            </span>
            <span className="block truncate p-0 text-xs text-slate-500">
              {email}
            </span>
          </li>
          <li>
            <Link to="/UI/profile">
              <LuUser size={16} aria-hidden="true" />
              Profile and password
            </Link>
          </li>
          <li>
            <a
              href="https://university-instructor-app.vercel.app/"
              target="_blank"
              rel="noreferrer"
            >
              <LuArrowUpRight size={16} aria-hidden="true" />
              Open the student app
            </a>
          </li>
          <li>
            <button onClick={handleLogout} className="text-red-700">
              <LuLogOut size={16} aria-hidden="true" />
              Logout
            </button>
          </li>
        </ul>
      </div>
    </header>
  );
};

export default Top;
