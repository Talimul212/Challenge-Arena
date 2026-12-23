/* eslint-disable react/prop-types */
import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

// A password box with an eye button that shows or hides what is typed.
// Optional: an icon in the box, and something next to the label (a link).
const PasswordField = ({ id, label, Icon, aside, ...inputProps }) => {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="ui-label">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        {Icon && (
          <Icon
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5B6B63]"
          />
        )}
        <input
          id={id}
          {...inputProps}
          type={shown ? "text" : "password"}
          className={`ui-input pr-14 ${Icon ? "pl-11" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShown((value) => !value)}
          aria-label={shown ? "Hide password" : "Show password"}
          aria-pressed={shown}
          className="absolute right-1 top-1 w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ color: shown ? "#00703B" : "#5B6B63" }}
        >
          {shown ? (
            <FiEyeOff size={22} aria-hidden="true" />
          ) : (
            <FiEye size={22} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};

export default PasswordField;
