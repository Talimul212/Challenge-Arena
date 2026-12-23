/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

// The title row of an overview card, with room for a link on the right.
export const CardHead = ({ id, title, note, children }) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="min-w-0">
      <h2
        id={id}
        className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
      >
        {title}
      </h2>
      {note && <p className="mt-0.5 text-sm text-slate-600">{note}</p>}
    </div>
    {children}
  </div>
);

// A small round link: "+ New", "See all".
export const PillLink = ({ to, Icon, children, className = "" }) => (
  <Link
    to={to}
    className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-[#F3F6F4] px-3 text-xs font-bold text-[#17603D] ring-1 ring-slate-200/70 transition hover:bg-[#17603D] hover:text-white hover:ring-[#17603D] ${className}`}
  >
    {Icon && <Icon size={14} aria-hidden="true" />}
    {children}
  </Link>
);

// The thin lines in the dark green cards.
export const RINGS =
  "pointer-events-none absolute inset-0 bg-[repeating-radial-gradient(circle_at_100%_0%,rgba(255,255,255,0.07)_0_1.5px,transparent_1.5px_16px)]";

// The striped fill for "not yet" parts of bars.
export const STRIPES =
  "bg-[repeating-linear-gradient(135deg,#BFE5CE_0_3px,#EEF8F1_3px_8px)]";
