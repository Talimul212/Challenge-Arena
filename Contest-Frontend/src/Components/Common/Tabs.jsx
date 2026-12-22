/* eslint-disable react/prop-types */
// Two or more choices side by side; the chosen one is white and raised.
const Tabs = ({ options, value, onChange, label }) => (
  <div
    role="tablist"
    aria-label={label}
    className="flex gap-1 p-1 rounded-2xl bg-[#E3E9E6]"
  >
    {options.map(([key, text]) => (
      <button
        key={key}
        type="button"
        role="tab"
        aria-selected={value === key}
        onClick={() => onChange(key)}
        className={`flex-1 min-h-[44px] rounded-xl text-[15px] font-semibold duration-200 ${
          value === key
            ? "bg-white text-[#13201A] shadow-[0_1px_2px_rgba(19,32,26,0.12)]"
            : "text-[#4F5F57]"
        }`}
      >
        {text}
      </button>
    ))}
  </div>
);

export default Tabs;
