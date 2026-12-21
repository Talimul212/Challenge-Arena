import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { publicRequest, TOKEN_KEY } from "../../requestMethod";
import logo from "../../assets/logo/BU.png";

const Login = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError("");
    setLoading(true);
    try {
      const res = await publicRequest.post("/auth/login/dashboard", {
        email: form.get("email"),
        password: form.get("password"),
      });
      localStorage.setItem(TOKEN_KEY, res.data.data.accessToken);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Can't reach the server");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form
        onSubmit={handleLogin}
        className="bg-white shadow-lg rounded p-8 w-full max-w-sm flex flex-col gap-4"
      >
        <img src={logo} alt="University Instructor" className="h-32 mx-auto" />
        <h1 className="text-xl font-semibold text-center">Dashboard Login</h1>
        <label>
          Email
          <input
            className="input input-bordered w-full mt-1"
            type="email"
            name="email"
            autoComplete="username"
            required
          />
        </label>
        <label>
          Password
          <input
            className="input input-bordered w-full mt-1"
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p role="alert" className="text-red-600 text-sm">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="bg-[#00bf63] text-white font-semibold rounded py-2 disabled:bg-gray-400"
        >
          {loading ? "Please wait..." : "Login"}
        </button>
      </form>
    </div>
  );
};

export default Login;
