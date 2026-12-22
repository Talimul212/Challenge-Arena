import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import logo from "../../../assets/logo/BU.png";
import { clear } from "../../../features/auth/authSlice";
import PasswordField from "../../../Components/Form/PasswordField";
import AuthLogo from "../AuthLogo";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    gender: "male",
  });

  // The password is kept as typed, like on the login page.
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === "password" ? value : value.trim(),
    });
  };

  // The account is made on the next page, together with the study details.
  const handleRegister = (e) => {
    e.preventDefault();
    navigate("/profile", { state: { formData } });
  };
  useEffect(() => {
    dispatch(clear());
  }, [dispatch]);
  const isMissing =
    !formData.name ||
    !formData.password ||
    !formData.email ||
    !formData.studentId ||
    !formData.gender;

  return (
    <main className="min-h-screen bg-white px-6 pt-8 pb-8 flex flex-col max-w-md mx-auto">
      <AuthLogo src={logo} size={120} />
      <h1 className="mt-6 text-[26px] font-bold tracking-tight">
        Create your account
      </h1>
      <p className="mt-1.5 text-[15px] ui-muted">
        Step 1 of 2. Next you add your department and batch.
      </p>

      <form onSubmit={handleRegister} className="mt-6 flex flex-col gap-4">
        <div>
          <label htmlFor="name" className="ui-label">
            Full name
          </label>
          <input
            id="name"
            className="ui-input"
            type="text"
            name="name"
            minLength={2}
            maxLength={80}
            required
            autoComplete="name"
            placeholder="Your name"
            onChange={handleInputChange}
          />
        </div>
        <div>
          <label htmlFor="gender" className="ui-label">
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            className="ui-input"
            onChange={handleInputChange}
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div>
          <label htmlFor="email" className="ui-label">
            Email
          </label>
          <input
            id="email"
            className="ui-input"
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            onChange={handleInputChange}
          />
        </div>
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
            step="1"
            required
            placeholder="e.g. 10001"
            onChange={handleInputChange}
          />
        </div>
        <PasswordField
          id="password"
          label="Password"
          name="password"
          minLength={6}
          maxLength={72}
          required
          autoComplete="new-password"
          placeholder="6 or more characters"
          onChange={handleInputChange}
        />
        <button disabled={isMissing} type="submit" className="ui-btn mt-2">
          Continue
        </button>
      </form>

      <p className="mt-auto pt-8 text-center text-[15px] ui-muted">
        Already have an account?{" "}
        <Link to="/login" className="ui-link">
          Log in
        </Link>
      </p>
    </main>
  );
};

export default Register;
