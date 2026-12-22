/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { LuX } from "react-icons/lu";

// A panel that slides up from the bottom of the screen, over a dark backdrop.
// Tapping the backdrop, the close button or pressing Escape closes it.
const Sheet = ({ isOpen, handleClose, title, children }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && handleClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, handleClose]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[900] flex items-end justify-center">
      <div
        className="absolute inset-0 bg-[#13201A]/50"
        onClick={handleClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-xl max-h-[88vh] overflow-y-auto bg-white rounded-t-[28px] px-5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(19,32,26,0.18)]"
      >
        <div
          className="w-10 h-1.5 rounded-full bg-[#E3E9E6] mx-auto mb-2"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 className="text-[18px] font-bold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            title="Close"
            onClick={handleClose}
            className="w-11 h-11 -me-2 rounded-xl flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5]"
          >
            <LuX size={22} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Sheet;
