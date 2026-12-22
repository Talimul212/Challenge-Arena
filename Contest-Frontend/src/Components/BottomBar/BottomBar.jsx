import { Link, useLocation } from "react-router-dom";
import { useCallback, useState } from "react";
import { useSelector } from "react-redux";
import {
  LuHome,
  LuLayoutGrid,
  LuMessageSquare,
  LuNewspaper,
  LuShoppingCart,
} from "react-icons/lu";
import BottomBarM from "../Modal/BottomBarM";
import { useOnlyOneMenu } from "../../hooks/useOnlyOneMenu";

const tabs = [
  { to: "/", label: "Home", Icon: LuHome },
  { to: "/buI/newsfeed", label: "Newsfeed", Icon: LuNewspaper },
  { more: true, label: "More", Icon: LuLayoutGrid },
  { to: "/buI/messages", label: "Messages", Icon: LuMessageSquare },
  { to: "/buySell", label: "Buy & Sell", Icon: LuShoppingCart },
];

// A floating bar. A soft green bubble slides to the open page and its icon
// jumps a little; More is a round button that stands out in the middle.
const BottomBar = () => {
  const { pathname } = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  useOnlyOneMenu("more", isOpen, close);
  // Chats with a message not read yet; the list stays fresh in the background.
  const unread = useSelector(
    (state) =>
      state?.campus?.lists?.chats?.data?.filter((chat) => chat.isUnread)
        .length || 0,
  );
  const active = tabs.findIndex((tab) => tab.to === pathname);

  return (
    <>
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-[99] px-3 pointer-events-none"
        style={{ paddingBottom: "calc(10px + env(safe-area-inset-bottom))" }}
      >
        <div className="relative max-w-xl mx-auto h-16 px-1 grid grid-cols-5 pointer-events-auto rounded-[26px] bg-white/95 backdrop-blur shadow-[0_10px_30px_rgba(14,26,20,0.16),0_0_0_1px_rgba(19,32,26,0.05)]">
          {active >= 0 && (
            <span
              aria-hidden="true"
              className="absolute top-2 bottom-2 rounded-[20px] bg-[#E7F8EF] duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)]"
              style={{
                width: "calc((100% - 8px) / 5 - 8px)",
                left: `calc(8px + ${active} * (100% - 8px) / 5)`,
              }}
            />
          )}
          {tabs.map(({ to, more, label, Icon }) => {
            if (more) {
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  aria-expanded={isOpen}
                  aria-haspopup="dialog"
                  aria-label="More"
                  className="group relative flex flex-col items-center justify-end pb-2"
                >
                  <span
                    className={`absolute -top-6 w-14 h-14 rounded-full flex items-center justify-center text-white ring-[5px] ring-[#F4F7F5] duration-300 ${
                      isOpen
                        ? "bg-[#13201A] shadow-[0_8px_20px_rgba(19,32,26,0.35)]"
                        : "bg-gradient-to-br from-[#1FB36B] to-[#0F7A47] shadow-[0_8px_20px_rgba(15,122,71,0.45)]"
                    } group-active:scale-90`}
                  >
                    <span
                      className={`duration-300 ${isOpen ? "rotate-45" : ""}`}
                      aria-hidden="true"
                    >
                      {isOpen ? (
                        <span className="block text-[30px] leading-none font-light">
                          +
                        </span>
                      ) : (
                        <Icon size={24} />
                      )}
                    </span>
                  </span>
                  <span
                    className={`text-[11px] font-semibold ${
                      isOpen ? "text-[#13201A]" : "text-[#5B6B63]"
                    }`}
                    aria-hidden="true"
                  >
                    {label}
                  </span>
                </button>
              );
            }
            const isActive = pathname === to;
            const count = to === "/buI/messages" ? unread : 0;
            return (
              <Link
                key={to}
                to={to}
                onClick={close}
                aria-current={isActive ? "page" : undefined}
                aria-label={count ? `${label}, ${count} new` : undefined}
                className={`relative z-[1] rounded-[20px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold duration-200 ${
                  isActive ? "text-[#00703B]" : "text-[#5B6B63]"
                }`}
              >
                <span
                  key={isActive ? `on-${pathname}` : "off"}
                  className={`relative block ${isActive ? "ui-bounce" : ""}`}
                >
                  <Icon
                    size={22}
                    strokeWidth={isActive ? 2.4 : 2}
                    aria-hidden="true"
                  />
                  {count > 0 && (
                    <span
                      key={count}
                      className="ui-pop absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D92D20] text-white text-[10px] font-bold leading-[18px] text-center ring-2 ring-white"
                      aria-hidden="true"
                    >
                      {count > 9 ? "9+" : count}
                    </span>
                  )}
                </span>
                {label}
              </Link>
            );
          })}
        </div>
      </nav>
      <BottomBarM handleClose={close} isOpen={isOpen} />
    </>
  );
};

export default BottomBar;
