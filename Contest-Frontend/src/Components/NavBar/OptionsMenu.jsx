/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuBell,
  LuLogIn,
  LuLogOut,
  LuMail,
  LuStar,
  LuMoreVertical,
  LuUser,
} from "react-icons/lu";
import Avatar from "../Common/Avatar";
import { useOnlyOneMenu } from "../../hooks/useOnlyOneMenu";

const item =
  "w-full h-11 px-3 rounded-[10px] flex items-center gap-3 text-[15px] font-medium text-[#26352D] hover:bg-[#F4F7F5]";
const icon = { size: 19, strokeWidth: 1.75, "aria-hidden": true };

// The ⋮ menu at the top right. A tap anywhere else closes it.
const OptionsMenu = ({ currentUser, onLogout, buttonClass }) => {
  const [isOpen, setIsOpen] = useState(false);
  const boxRef = useRef(null);
  const close = useCallback(() => setIsOpen(false), []);
  useOnlyOneMenu("options", isOpen, close);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onDown = (e) => !boxRef.current?.contains(e.target) && close();
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [isOpen, close]);

  return (
    <div className="relative" ref={boxRef}>
      <button
        type="button"
        aria-label="More options"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={`${buttonClass} ${isOpen ? "bg-[#EDF0EE]" : ""}`}
      >
        <LuMoreVertical size={22} aria-hidden="true" />
      </button>
      {isOpen && (
        <div
          role="menu"
          className="ui-pop absolute right-0 top-12 z-[100] w-60 bg-white rounded-2xl p-1.5 shadow-[0_0_0_1px_rgba(19,32,26,0.06),0_12px_28px_rgba(14,26,20,0.16)]"
        >
          {currentUser ? (
            <>
              <div className="flex items-center gap-3 px-3 pt-2 pb-3 mb-1 border-b border-[#EDF0EE]">
                <Avatar person={currentUser} className="w-9 h-9 rounded-full" />
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold truncate">
                    {currentUser.name}
                  </span>
                  <span className="block text-[12px] text-[#5B6B63] truncate">
                    ID {currentUser.studentId}
                  </span>
                </span>
              </div>
              <Link
                to="/profile"
                role="menuitem"
                onClick={close}
                className={item}
              >
                <LuUser {...icon} className="text-[#66766E]" />
                My profile
              </Link>
              <Link
                to="/buI/notifications"
                role="menuitem"
                onClick={close}
                className={item}
              >
                <LuBell {...icon} className="text-[#66766E]" />
                Notifications
              </Link>
              <Link
                to="/buI/feedback"
                role="menuitem"
                onClick={close}
                className={item}
              >
                <LuStar {...icon} className="text-[#66766E]" />
                Feedback
              </Link>
              <Link
                to="/buI/contact"
                role="menuitem"
                onClick={close}
                className={item}
              >
                <LuMail {...icon} className="text-[#66766E]" />
                Contact us
              </Link>
              <div className="h-px bg-[#EDF0EE] my-1 mx-1" />
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  close();
                  onLogout();
                }}
                className={`${item} !text-[#B42318] hover:!bg-[#FDF3F2]`}
              >
                <LuLogOut {...icon} />
                Log out
              </button>
            </>
          ) : (
            <Link to="/login" role="menuitem" onClick={close} className={item}>
              <LuLogIn {...icon} />
              Log in
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default OptionsMenu;
