import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../../../assets/logo/BU.png";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { login } from "../../../features/auth/service";
import PasswordField from "../../../Components/Form/PasswordField";
import AuthLogo from "../AuthLogo";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    studentId: null,
    password: "",
  });
  const [isChecked, setIsChecked] = useState(false);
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
    await login(dispatch, formData, () => navigate("/"));
    isSending.current = false;
  };

  return (
    <main className="min-h-screen bg-white px-6 pt-10 pb-8 flex flex-col max-w-md mx-auto">
      <AuthLogo src={logo} />
      <h1 className="mt-7 text-[26px] font-bold tracking-tight">
        Welcome back
      </h1>
      <p className="mt-1.5 text-[15px] ui-muted">
        Log in with your student ID.
      </p>

      <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-4">
        <div>
          <label htmlFor="studentId" className="ui-label">
            Student ID
          </label>
          <input
            id="studentId"
            className="ui-input"
            type="number"
            inputMode="numeric"
            name="studentId"
            min="1"
            required
            placeholder="e.g. 10001"
            onChange={handleInputChange}
          />
        </div>
        <div>
          <PasswordField
            id="password"
            label="Password"
            name="password"
            required
            autoComplete="current-password"
            placeholder="Your password"
            onChange={handleInputChange}
          />
          <div className="flex justify-end">
            <button
              type="button"
              className="ui-link text-sm py-2"
              onClick={() =>
                toast.info(
                  "Please ask your department office. They can set a new password for you.",
                )
              }
            >
              Forgot password?
            </button>
          </div>
        </div>

        <label
          htmlFor="radio"
          className="flex gap-3 items-start text-sm leading-5 ui-muted"
        >
          <input
            type="checkbox"
            id="radio"
            name="radios"
            checked={isChecked}
            onChange={() => setIsChecked(!isChecked)}
            className="w-5 h-5 shrink-0 accent-[#0F7A47]"
          />
          <span>
            I accept the{" "}
            <Link to="/buI/privacyPolicy" className="ui-link">
              Privacy Policy
            </Link>{" "}
            and the{" "}
            <Link to="/buI/termsConditions" className="ui-link">
              Terms &amp; Conditions
            </Link>{" "}
            of University Instructor.
          </span>
        </label>

        <button disabled={!isChecked} type="submit" className="ui-btn">
          Log in
        </button>
      </form>

      <p className="mt-auto pt-8 text-center text-[15px] ui-muted">
        New here?{" "}
        <Link to="/register" className="ui-link">
          Create an account
        </Link>
      </p>
    </main>
  );
};

export default Login;
