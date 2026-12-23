/* eslint-disable react/prop-types */
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { LuPanelLeftClose, LuPanelLeftOpen, LuX } from "react-icons/lu";
import { menuGroups, sideBarData } from "../../../demoData";
import { useSession } from "../../../hooks/useSession";
import { canOpen } from "../../../helpers/access";
import { hasFullProfile } from "../../../helpers/students";
import logo from "../../../assets/logo/UIlogo.png";

const ROLE_NAME = {
  admin: "Admin console",
  staff: "Staff console",
  teacher: "Teacher console",
};

// One look for every menu item: an icon in a small tile, then the name.
// The page you are on is a white pill; the others light up on hover.
const ITEM =
  "group relative flex h-10 items-center gap-3 rounded-2xl px-1.5 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-white/80";
const ITEM_ON =
  "bg-white font-semibold text-[#17603D] shadow-[0_10px_22px_-12px_rgba(0,0,0,0.45)]";
const ITEM_OFF = "font-medium text-white/85 hover:bg-white/10 hover:text-white";
const TILE_ON = "bg-[#E6F4EA] text-[#2E9E5B]";
const TILE_OFF = "bg-white/10 text-white group-hover:bg-white/20";

// A small count next to a menu name, such as new messages.
const Badge = ({ count, isOn, small }) =>
  count > 0 ? (
    <span
      className={`ms-auto me-1.5 min-w-5 rounded-full px-1.5 text-center text-[11px] font-bold leading-5 ${
        small ? "lg:absolute lg:-right-1.5 lg:-top-1.5 lg:me-0 lg:ms-0" : ""
      } ${isOn ? "bg-[#17603D] text-white" : "bg-white text-[#17603D]"}`}
    >
      {count}
    </span>
  ) : null;

// The side menu: white words on the green frame. On computers it can fold
// into a small dock of icons; on phones it slides in over the page.
const Left = ({ open, onClose, isSmall, onToggleSmall }) => {
  const { pathname } = useLocation();
  const session = useSession();
  const { role, name, inbox } = session;
  const { totalUser } = useSelector((state) => state?.user);
  const pages = sideBarData.filter((item) => canOpen(session, item.route));
  // The phone menu always shows the names.
  const small = isSmall && !open;
  const counts = { "/UI/notifications": inbox?.data?.length || 0 };
  const students = totalUser?.length || 0;
  const complete = students
    ? Math.round((totalUser.filter(hasFullProfile).length / students) * 100)
    : 0;

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-[#0B1F14]/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gradient-to-b from-[#4DB46A] to-[#22805A] text-white transition-[transform,width] duration-300 lg:inset-y-3 lg:left-3 lg:translate-x-0 lg:rounded-[28px] lg:bg-none lg:bg-transparent ${
          open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        } ${small ? "lg:w-[84px]" : ""}`}
      >
        <div
          className={`flex shrink-0 items-center gap-3 pt-4 ${
            small ? "lg:justify-center lg:px-0" : "h-[72px] px-5 lg:pt-0"
          }`}
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white shadow-[0_8px_20px_-10px_rgba(0,0,0,0.4)]">
            <img src={logo} alt="" className="h-7 w-7 object-contain" />
          </span>
          <div
            className={`min-w-0 flex-1 leading-tight ${small ? "lg:hidden" : ""}`}
          >
            <p className="truncate text-[15px] font-extrabold tracking-tight text-white">
              University Instructor
            </p>
            <p className="text-xs font-medium text-white/75">
              {ROLE_NAME[role]}
            </p>
          </div>

          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full text-white/80 hover:bg-white/15 lg:hidden"
          >
            <LuX size={20} aria-hidden="true" />
          </button>
        </div>

        {/* Folds the menu into icons, from the edge of the panel. */}
        <button
          type="button"
          onClick={onToggleSmall}
          aria-label={small ? "Show the menu names" : "Make the menu small"}
          title={small ? "Show the menu names" : "Make the menu small"}
          className="absolute -right-3.5 top-[30px] z-10 hidden h-7 w-7 place-items-center rounded-full bg-white text-[#17603D] shadow-md ring-1 ring-slate-900/5 transition hover:bg-[#17603D] hover:text-white lg:grid"
        >
          {small ? (
            <LuPanelLeftOpen size={15} aria-hidden="true" />
          ) : (
            <LuPanelLeftClose size={15} aria-hidden="true" />
          )}
        </button>

        <nav
          aria-label="Pages"
          className={`flex-1 overflow-y-auto pb-3 [&::-webkit-scrollbar-thumb:hover]:bg-white/60 [&::-webkit-scrollbar-thumb]:bg-white/30 ${
            small ? "pt-3" : "pt-1"
          }`}
        >
          {menuGroups.map((group, index) => {
            const items = pages.filter((item) => item.group === group);
            if (!items.length) return null;
            return (
              <div
                key={group}
                className={`mb-3 px-3 ${small ? "lg:mb-2 lg:px-[18px]" : ""}`}
              >
                {small && index > 0 && (
                  <span
                    aria-hidden="true"
                    className="mx-auto mb-2 hidden h-px w-8 bg-white/25 lg:block"
                  />
                )}
                <p
                  className={`mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60 ${
                    small ? "lg:hidden" : ""
                  }`}
                >
                  {group}
                </p>
                <div className="space-y-0.5">
                  {items.map(({ route, title, Icon }) => {
                    const isHere = pathname === route;
                    return (
                      <Link
                        key={route}
                        to={route}
                        onClick={onClose}
                        title={small ? title : undefined}
                        aria-current={isHere ? "page" : undefined}
                        className={`${ITEM} ${
                          small
                            ? "lg:h-12 lg:w-12 lg:justify-center lg:px-0"
                            : ""
                        } ${isHere ? ITEM_ON : ITEM_OFF}`}
                      >
                        <span
                          className={`grid h-7 w-7 shrink-0 place-items-center rounded-[10px] transition ${
                            isHere ? TILE_ON : TILE_OFF
                          }`}
                        >
                          <Icon size={16} aria-hidden="true" />
                        </span>
                        <span
                          className={`truncate ${small ? "lg:sr-only" : ""}`}
                        >
                          {title}
                        </span>
                        <Badge
                          count={counts[route]}
                          isOn={isHere}
                          small={small}
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {!small && students > 0 && (
          // How many students finished their profile in the app. Only on
          // tall screens, so the menu never needs to scroll for it.
          <div className="hidden shrink-0 p-3 [@media(min-height:820px)]:block">
            <div className="rounded-[22px] bg-white/15 p-4 ring-1 ring-white/25">
              <p className="flex items-center justify-between text-xs font-semibold text-white/85">
                Student profiles done
                <span className="text-sm font-bold text-white">
                  {complete}%
                </span>
              </p>
              <div
                role="progressbar"
                aria-label="Student profiles done"
                aria-valuenow={complete}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-2 h-2 overflow-hidden rounded-full bg-white/25"
              >
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${complete}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-white/75">
                Photo and gender added, of {students} students
              </p>
            </div>
            <div className="mt-3 flex items-center gap-3 px-1">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-[#17603D]">
                {name?.charAt(0)?.toUpperCase() || "?"}
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-sm font-semibold text-white">
                  {name}
                </span>
                <span className="block text-xs text-white/70">
                  {ROLE_NAME[role]}
                </span>
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Left;
