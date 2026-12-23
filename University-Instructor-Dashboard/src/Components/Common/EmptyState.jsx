/* eslint-disable react/prop-types */
import { ListSkeleton } from "../Loader/Skeletons";

// What a list shows when it has nothing yet, or while it loads: the pages
// pass the title "Loading..." until their data is there.
const EmptyState = ({ Icon, title, note, children, className = "" }) =>
  title === "Loading..." ? (
    <div className={`w-full ${className}`}>
      <ListSkeleton rows={4} />
    </div>
  ) : (
    <div
      className={`flex flex-col items-center justify-center gap-2 px-6 py-12 text-center ${className}`}
    >
      {Icon && (
        <span className="mb-1 grid h-14 w-14 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47] ring-8 ring-[#E3F6EB]/40">
          <Icon size={24} aria-hidden="true" />
        </span>
      )}
      <p className="text-base font-semibold text-[#0B1F14]">{title}</p>
      {note && <p className="max-w-sm text-sm text-slate-500">{note}</p>}
      {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
    </div>
  );

export default EmptyState;
