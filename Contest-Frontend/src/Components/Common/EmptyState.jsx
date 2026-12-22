/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { LuInbox } from "react-icons/lu";

// What a page shows when it has nothing yet: a small picture (an icon with a
// friendly emoji), a title, one helpful line and, if it helps, a button.
// action: { label, to } for a page, or { label, onClick }.
const EmptyState = ({ icon: Icon = LuInbox, emoji, title, text, action }) => {
  const buttonClass =
    "mt-5 inline-flex items-center justify-center min-h-[44px] px-5 rounded-2xl bg-[#0F7A47] text-white text-[14px] font-semibold active:scale-[0.98] duration-150";
  return (
    <div className="flex flex-col items-center text-center px-6 py-12 ui-fade">
      <div className="relative w-28 h-28 mb-5" aria-hidden="true">
        <span className="absolute inset-0 rounded-full bg-[#EBF4EF]" />
        <span className="absolute inset-3 rounded-full bg-white shadow-[0_1px_3px_rgba(19,32,26,0.10)]" />
        <span className="absolute -left-1 top-6 w-2.5 h-2.5 rounded-full bg-[#BFE3CF]" />
        <span className="absolute right-1 top-0 w-2 h-2 rounded-full bg-[#F5B544]" />
        <span className="absolute left-5 -bottom-0.5 w-1.5 h-1.5 rounded-full bg-[#9CC9B2]" />
        <Icon
          size={38}
          strokeWidth={1.5}
          className="absolute inset-0 m-auto text-[#0F7A47]"
        />
        {emoji && (
          <span className="absolute -right-2 bottom-0 w-11 h-11 rounded-full bg-white shadow-[0_2px_10px_rgba(19,32,26,0.14)] flex items-center justify-center text-[22px] leading-none ui-float">
            {emoji}
          </span>
        )}
      </div>
      <p className="text-[17px] font-semibold text-[#13201A]">{title}</p>
      {text && (
        <p className="text-[14px] leading-5 text-[#5B6B63] mt-1 max-w-[280px]">
          {text}
        </p>
      )}
      {action?.to && (
        <Link to={action.to} className={buttonClass}>
          {action.label}
        </Link>
      )}
      {action?.onClick && (
        <button type="button" onClick={action.onClick} className={buttonClass}>
          {action.label}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
