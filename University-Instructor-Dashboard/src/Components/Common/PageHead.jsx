/* eslint-disable react/prop-types */
import { CHIP } from "../../helpers/ui";

// The top of a page: a heading, one line about it, counts as chips and the
// page's buttons on the right. chips: [{ label, Icon }]
const PageHead = ({ title, note, chips = [], children }) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="min-w-0">
      <h2 className="text-[26px] font-semibold leading-tight tracking-tight text-[#0B1F14] sm:text-[30px]">
        {title}
      </h2>
      {note && <p className="mt-1 max-w-2xl text-sm text-slate-600">{note}</p>}
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map(({ label, Icon }) => (
            <span key={label} className={CHIP}>
              {Icon && (
                <Icon size={14} aria-hidden="true" className="text-[#0F7A47]" />
              )}
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
    {children && (
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    )}
  </div>
);

export default PageHead;
