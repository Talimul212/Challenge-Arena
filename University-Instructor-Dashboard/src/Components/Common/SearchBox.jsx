/* eslint-disable react/prop-types */
import { LuSearch, LuX } from "react-icons/lu";
import { INPUT } from "../../helpers/ui";

// A round search box with a clear button.
const SearchBox = ({ value, onChange, placeholder, label, className = "" }) => (
  <label className={`relative block min-w-[200px] ${className}`}>
    <span className="sr-only">{label || placeholder}</span>
    <LuSearch
      size={16}
      aria-hidden="true"
      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
    />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`${INPUT} h-10 rounded-full pe-9 ps-10 [&::-webkit-search-cancel-button]:hidden`}
    />
    {value && (
      <button
        type="button"
        aria-label="Clear the search"
        onClick={() => onChange("")}
        className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
      >
        <LuX size={14} aria-hidden="true" />
      </button>
    )}
  </label>
);

export default SearchBox;
