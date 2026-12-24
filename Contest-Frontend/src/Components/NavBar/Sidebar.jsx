/* eslint-disable react/prop-types */
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuLogOut } from "react-icons/lu";
import bulb from "../../assets/logo/bulb.png";
import Avatar from "../Common/Avatar";
import { shortDepartment } from "../../helpers/format";
import { MENU_GROUPS } from "./menuGroups";

// The menu on wide screens (tablets and computers): always open on the left,
// instead of the bottom bar and the ☰ side menu of the phone.
const Sidebar = ({ currentUser, onLogout }) => {
  const { pathname } = useLocation();
  // Chats with a message not read yet, like on the bottom bar.
  const unread = useSelector(
    (state) =>
      state?.campus?.lists?.chats?.data?.filter((chat) => chat.isUnread)
        .length || 0,
  );

  return (
    <aside
      aria-label="Pages"
      className="hidden min-[769px]:flex fixed inset-y-0 left-0 z-40 w-[248px] flex-col bg-white border-r border-[#E8EEEA]"
    >
      <Link to="/" className="h-[72px] shrink-0 px-5 flex items-center gap-3">
        <span className="w-10 h-10 shrink-0 rounded-[14px] bg-[#E7F8EF] flex items-center justify-center">
          <img src={bulb} alt="" className="w-6 h-6" />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-bold leading-5 text-[#13201A]">
            University Instructor
          </span>
          <span className="block text-[12px] text-[#5B6B63]">
            Your campus app
          </span>
        </span>
      </Link>

      <nav
        aria-label="All pages"
        className="flex-1 overflow-y-auto no-scrollbar px-3 pb-3"
      >
        {MENU_GROUPS.map(({ title, items }, index) => (
          <div key={title || index} className={index ? "mt-4" : ""}>
            {title && (
              <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8A968F]">
                {title}
              </p>
            )}
            <ul>
              {items.map(({ to, title: name, Icon }) => {
                const isHere = pathname === to;
                const count = to === "/buI/messages" ? unread : 0;
                return (
                  <li key={to}>
                    <Link
                      to={to}
                      aria-current={isHere ? "page" : undefined}
                      className={`h-10 px-3 rounded-[12px] flex items-center gap-3 text-[14px] duration-150 ${
                        isHere
                          ? "bg-[#E7F8EF] text-[#0B5E37] font-semibold"
                          : "text-[#26352D] font-medium hover:bg-[#F4F7F5]"
                      }`}
                    >
                      <Icon
                        size={19}
                        strokeWidth={isHere ? 2.1 : 1.75}
                        className={isHere ? "text-[#0F7A47]" : "text-[#66766E]"}
                        aria-hidden="true"
                      />
                      <span className="flex-1 truncate">{name}</span>
                      {count > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#D92D20] text-white text-[11px] font-bold leading-5 text-center">
                          {count > 9 ? "9+" : count}
                          <span className="sr-only"> unread</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {currentUser && (
        <div className="shrink-0 border-t border-[#EDF0EE] p-3">
          <Link
            to="/profile"
            aria-label={`View profile of ${currentUser.name}`}
            className="p-2 rounded-[14px] flex items-center gap-3 hover:bg-[#F4F7F5]"
          >
            <Avatar person={currentUser} className="w-10 h-10 rounded-full" />
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold truncate text-[#13201A]">
                {currentUser.name}
              </span>
              <span className="block text-[12px] text-[#5B6B63] truncate">
                {currentUser.department
                  ? `${shortDepartment(currentUser.department)} · `
                  : ""}
                ID {currentUser.studentId}
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="mt-1 h-10 w-full px-3 rounded-[12px] flex items-center gap-3 text-[14px] font-medium text-[#B42318] hover:bg-[#FDF3F2]"
          >
            <LuLogOut size={19} strokeWidth={1.75} aria-hidden="true" />
            Log out
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
