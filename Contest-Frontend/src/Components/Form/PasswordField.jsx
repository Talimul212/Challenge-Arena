/* eslint-disable react/prop-types */
import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";

// A password box with an eye button that shows or hides what is typed.
const PasswordField = ({ id, label, ...inputProps }) => {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="ui-label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          {...inputProps}
          type={shown ? "text" : "password"}
          className="ui-input pr-14"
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
