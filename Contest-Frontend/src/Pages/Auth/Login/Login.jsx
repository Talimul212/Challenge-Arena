import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { LuHash, LuLoader2, LuLock } from "react-icons/lu";
import { login } from "../../../features/auth/service";
import PasswordField from "../../../Components/Form/PasswordField";
import AuthFrame from "../AuthFrame";

// Only the student ID is remembered on this phone, never the password.
const LAST_ID = "lastStudentId";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lastId = localStorage.getItem(LAST_ID) || "";
  const [formData, setFormData] = useState({
    studentId: lastId ? parseInt(lastId) : null,
    password: "",
  });
  const [isChecked, setIsChecked] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const isSending = useRef(false); // blocks a second tap while saving

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: name === "studentId" ? parseInt(value) : value,
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    setIsBusy(true);
    await login(dispatch, formData, () => {
      localStorage.setItem(LAST_ID, String(formData.studentId));
      navigate("/");
    });
    isSending.current = false;
    setIsBusy(false);
  };

  return (
    <AuthFrame
      title="Welcome back 👋"
      note="Log in with your student ID."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="ui-link">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleLogin} className="flex flex-col gap-3.5">
        <div>
          <label htmlFor="studentId" className="ui-label">
            Student ID
          </label>
          <div className="relative">
            <LuHash
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5B6B63]"
            />
            <input
              id="studentId"
              className="ui-input pl-11"
              type="number"
              inputMode="numeric"
              name="studentId"
              min="1"
              required
              autoComplete="username"
              placeholder="e.g. 10001"
              defaultValue={lastId}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <PasswordField
          id="password"
          label="Password"
          name="password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          Icon={LuLock}
          onChange={handleInputChange}
          aside={
            <button
              type="button"
              className="ui-link text-sm"
              onClick={() =>
                toast.info(
                  "Please ask your department office. They can set a new password for you.",
                )
              }
            >
              Forgot password?
            </button>
          }
        />

        <label
          htmlFor="radio"
          className={`flex items-start gap-3 rounded-2xl px-3.5 py-3 text-sm leading-5 transition-colors ${
            isChecked
              ? "bg-[#E6F4EC] text-[#13201A]"
              : "bg-[#F4F7F5] text-[#5B6B63]"
          }`}
        >
          <input
            type="checkbox"
            id="radio"
            name="radios"
            checked={isChecked}
            onChange={() => setIsChecked(!isChecked)}
            className="mt-px h-5 w-5 shrink-0 accent-[#0F7A47]"
          />
          <span>
            I accept the{" "}
            <Link to="/buI/privacyPolicy" className="ui-link">
              Privacy Policy
            </Link>{" "}
            and the{" "}
            <Link to="/buI/termsConditions" className="ui-link">
              Terms
            </Link>
            .
          </span>
        </label>

        <button
          disabled={!isChecked || isBusy}
          type="submit"
          className="ui-btn shadow-[0_12px_24px_-12px_rgba(15,122,71,0.8)] disabled:shadow-none"
        >
          {isBusy && (
            <LuLoader2 size={18} aria-hidden="true" className="animate-spin" />
          )}
          {isBusy ? "Logging in..." : "Log in"}
        </button>
      </form>
    </AuthFrame>
  );
};

export default Login;
