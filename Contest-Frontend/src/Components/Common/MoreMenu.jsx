/* eslint-disable react/prop-types */
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { LuMoreHorizontal } from "react-icons/lu";
import { useOnlyOneMenu } from "../../hooks/useOnlyOneMenu";

// A small ⋯ menu, like on Facebook. An item with `confirm` asks first, in the
// menu itself.
// items: [{ label, icon: Icon, onClick, isDanger, confirm: "Delete this post?" }]
const MoreMenu = ({ label, items, isSmall }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [asking, setAsking] = useState(null); // the item that asks first
  const boxRef = useRef(null);
  const name = `more-${useId()}`;
  const close = useCallback(() => {
    setIsOpen(false);
    setAsking(null);
  }, []);
  useOnlyOneMenu(name, isOpen, close);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onDown = (e) => !boxRef.current?.contains(e.target) && close();
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [isOpen, close]);

  const run = (item) => {
    if (item.confirm && asking !== item) return setAsking(item);
    close();
    item.onClick();
  };

  const row =
    "w-full min-h-[44px] px-3 rounded-xl flex items-center gap-3 text-[15px] font-medium text-left hover:bg-[#F4F7F5]";
  return (
    <div className="relative shrink-0" ref={boxRef}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => (isOpen ? close() : setIsOpen(true))}
        className={`rounded-full flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5] ${
          isSmall ? "w-8 h-8" : "w-10 h-10"
        } ${isOpen ? "bg-[#EDF0EE]" : ""}`}
      >
        <LuMoreHorizontal size={isSmall ? 18 : 22} aria-hidden="true" />
      </button>
      {isOpen && (
        <div
          role="menu"
          aria-label={label}
          className="ui-pop absolute right-0 top-full mt-1 z-[60] w-56 bg-white rounded-2xl p-1.5 shadow-[0_0_0_1px_rgba(19,32,26,0.06),0_12px_28px_rgba(14,26,20,0.16)]"
        >
          {asking ? (
            <div className="p-2">
              <p className="text-[14px] font-semibold mb-2">{asking.confirm}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={close}
                  className="flex-1 h-10 rounded-xl bg-[#F4F7F5] text-[14px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => run(asking)}
                  className="flex-1 h-10 rounded-xl bg-[#B42318] text-white text-[14px] font-semibold"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => run(item)}
                className={`${row} ${
                  item.isDanger ? "!text-[#B42318] hover:!bg-[#FDF3F2]" : ""
                }`}
              >
                <item.icon
                  size={19}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={item.isDanger ? "" : "text-[#66766E]"}
                />
                {item.label}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MoreMenu;
