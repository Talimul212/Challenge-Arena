/* eslint-disable react/prop-types */

// A row of round tabs that filter a list, each with a count.
// items: [{ key, label, count, Icon }]
const Segments = ({ items, value, onChange, label, className = "" }) => (
  <div
    role="tablist"
    aria-label={label}
    className={`inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-white p-1 ring-1 ring-slate-200/70 ${className}`}
  >
    {items.map(({ key, label: text, count, Icon }) => {
      const isOn = key === value;
      return (
        <button
          key={key}
          type="button"
          role="tab"
          aria-selected={isOn}
          onClick={() => onChange(key)}
          className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30 ${
            isOn
              ? "bg-[#17603D] text-white shadow-[0_8px_18px_-10px_rgba(23,96,61,0.8)]"
              : "text-slate-600 hover:bg-slate-50 hover:text-[#17603D]"
          }`}
        >
          {Icon && <Icon size={14} aria-hidden="true" />}
          {text}
          {count !== undefined && (
            <span
              className={`rounded-full px-1.5 text-[11px] font-bold ${
                isOn ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
              }`}
            >
              {count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default Segments;
