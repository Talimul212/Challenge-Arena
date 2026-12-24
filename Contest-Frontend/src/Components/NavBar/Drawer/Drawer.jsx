/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LuBookOpen,
  LuBuilding2,
  LuCalculator,
  LuCalendarDays,
  LuChevronRight,
  LuClipboardList,
  LuDroplet,
  LuFileText,
  LuGamepad2,
  LuGlobe,
  LuGraduationCap,
  LuHome,
  LuInfo,
  LuLineChart,
  LuLogOut,
  LuMail,
  LuStar,
  LuMessageSquare,
  LuNewspaper,
  LuShieldCheck,
  LuShoppingCart,
  LuUsers,
  LuX,
} from "react-icons/lu";
import bulb from "../../../assets/logo/bulb.png";
import Avatar from "../../Common/Avatar";
import { shortDepartment } from "../../../helpers/format";
import { useNoScroll } from "../../../hooks/useOnlyOneMenu";

const groups = [
  {
    items: [
      { to: "/", title: "Home", Icon: LuHome },
      { to: "/buI/newsfeed", title: "Newsfeed", Icon: LuNewspaper },
      { to: "/buI/messages", title: "Messages", Icon: LuMessageSquare },
      { to: "/buI/classmate", title: "Classmates", Icon: LuUsers },
    ],
  },
  {
    title: "Campus life",
    items: [
      { to: "/buI/tuition", title: "Tuition", Icon: LuGraduationCap },
      { to: "/buI/bloodBank", title: "Blood bank", Icon: LuDroplet },
      { to: "/buySell", title: "Buy & Sell", Icon: LuShoppingCart },
      { to: "/buI/games", title: "Games", Icon: LuGamepad2 },
      { to: "/buI/news", title: "News", Icon: LuGlobe },
    ],
  },
  {
    title: "Study",
    items: [
      { to: "/buI/course", title: "Courses", Icon: LuBookOpen },
      { to: "/buI/examSchedules", title: "Exams", Icon: LuClipboardList },
      { to: "/buI/classes", title: "Class routine", Icon: LuCalendarDays },
      { to: "/buI/faculty", title: "Faculty", Icon: LuBuilding2 },
      { to: "/buI/cgpa", title: "CGPA calculator", Icon: LuCalculator },
      { to: "/buI/cgpaAnalyzer", title: "CGPA analyzer", Icon: LuLineChart },
    ],
  },
  {
    title: "Help",
    items: [
      { to: "/buI/feedback", title: "Feedback", Icon: LuStar },
      { to: "/buI/contact", title: "Contact us", Icon: LuMail },
      {
        to: "/buI/privacyPolicy",
        title: "Privacy policy",
        Icon: LuShieldCheck,
      },
      { to: "/buI/termsConditions", title: "Terms", Icon: LuFileText },
      { to: "/buI/about", title: "About", Icon: LuInfo },
    ],
  },
];

const row =
  "h-11 px-3 rounded-[10px] flex items-center gap-3.5 text-[15px] leading-none";

// The side menu that opens from the ☰ button.
const Drawer = ({
  mobileMenuOpen,
  menuRef,
  CloseMobileMenu,
  currentUser,
  onLogout,
}) => {
  const { pathname } = useLocation();
  const panelRef = useRef(null);
  useNoScroll(mobileMenuOpen);
  // Focus goes to the panel itself, so screen readers start here,
  // without a focus ring on a button.
  useEffect(() => {
    if (mobileMenuOpen) panelRef.current?.focus({ preventScroll: true });
  }, [mobileMenuOpen]);

  return (
    <>
      <div
        className={`fixed inset-0 z-[9998] bg-[#0E1A14]/45 transition-opacity duration-300 ${
          mobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={CloseMobileMenu}
        aria-hidden="true"
      />
      <aside
        ref={(node) => {
          panelRef.current = node;
          if (menuRef) menuRef.current = node;
        }}
        tabIndex={-1}
        aria-label="Menu"
        aria-hidden={!mobileMenuOpen}
        className={`fixed top-0 bottom-0 left-0 z-[9999] w-[296px] max-w-[86vw] bg-white rounded-r-2xl flex flex-col outline-none shadow-[1px_0_0_rgba(19,32,26,0.06),12px_0_32px_rgba(14,26,20,0.14)] transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-[105%] invisible"
        }`}
      >
        <header className="px-4 pt-[max(14px,env(safe-area-inset-top))] pb-3 border-b border-[#EDF0EE]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 ps-1 text-[13px] font-semibold text-[#5B6B63]">
              <img src={bulb} alt="" className="w-5 h-5" />
              University Instructor
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={CloseMobileMenu}
              className="w-10 h-10 -me-2 rounded-full flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5] hover:text-[#13201A]"
            >
              <LuX size={20} aria-hidden="true" />
            </button>
          </div>
          {currentUser && (
            <Link
              to="/profile"
              onClick={CloseMobileMenu}
              aria-label={`View profile of ${currentUser.name}`}
              className="mt-2 -mx-2 px-2 py-2 rounded-xl flex items-center gap-3 hover:bg-[#F6F8F7]"
            >
              <Avatar person={currentUser} className="w-11 h-11 rounded-full" />
              <span className="flex-1 min-w-0">
                <span className="block text-[16px] font-semibold tracking-[-0.01em] truncate">
                  {currentUser.name}
                </span>
                <span className="block text-[13px] text-[#5B6B63] truncate mt-0.5">
                  {currentUser.department
                    ? `${shortDepartment(currentUser.department)} · `
                    : ""}
                  ID {currentUser.studentId}
                </span>
              </span>
              <LuChevronRight
                size={18}
                className="text-[#9AA7A0] shrink-0"
                aria-hidden="true"
              />
            </Link>
          )}
        </header>

        <nav className="flex-1 overflow-y-auto overscroll-contain no-scrollbar px-2.5 pt-2 pb-3">
          {groups.map(({ title, items }, index) => (
            <div
              key={title || index}
              className={index ? "mt-2 pt-2 border-t border-[#EDF0EE]" : ""}
            >
              {title && (
                <p className="px-3 pt-1.5 pb-1.5 text-[12px] font-medium text-[#6B7A72]">
                  {title}
                </p>
              )}
              <ul>
                {items.map(({ to, title: name, Icon }) => {
                  const isHere = pathname === to;
                  return (
                    <li key={to}>
                      <Link
                        to={to}
                        onClick={CloseMobileMenu}
                        aria-current={isHere ? "page" : undefined}
                        className={`${row} ${
                          isHere
                            ? "bg-[#EBF4EF] text-[#0B5E37] font-semibold"
                            : "text-[#26352D] font-medium hover:bg-[#F4F7F5]"
                        }`}
                      >
                        <Icon
                          size={20}
                          strokeWidth={isHere ? 2.1 : 1.75}
                          className={
                            isHere ? "text-[#0F7A47]" : "text-[#66766E]"
                          }
                          aria-hidden="true"
                        />
                        {name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {currentUser && (
            <div className="mt-2 pt-2 border-t border-[#EDF0EE]">
              <button
                type="button"
                onClick={() => {
                  CloseMobileMenu();
                  onLogout();
                }}
                className={`${row} w-full font-medium text-[#B42318] hover:bg-[#FDF3F2]`}
              >
                <LuLogOut size={20} strokeWidth={1.75} aria-hidden="true" />
                Log out
              </button>
            </div>
          )}
          <p className="px-3 pt-3 text-[12px] text-[#6B7A72]">Version 2.0.0</p>
        </nav>
      </aside>
    </>
  );
};

export default Drawer;
