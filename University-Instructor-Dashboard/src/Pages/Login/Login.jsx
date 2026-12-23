import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LuAlertCircle,
  LuBookOpen,
  LuCalendarDays,
  LuEye,
  LuEyeOff,
  LuLoader2,
  LuLock,
  LuMail,
  LuMegaphone,
  LuShieldCheck,
  LuSmartphone,
  LuUsers,
  LuWifiOff,
} from "react-icons/lu";
import { publicRequest, TOKEN_KEY } from "../../requestMethod";
import logo from "../../assets/logo/BU.png";
import campus from "../../assets/bu-hills-bg.webp";
import { BTN_DARK } from "../../helpers/ui";

const FEATURES = [
  { icon: LuUsers, text: "Students, teachers and staff" },
  { icon: LuBookOpen, text: "Courses, marks and results" },
  { icon: LuCalendarDays, text: "Class routines and exams" },
  { icon: LuMegaphone, text: "Newsfeed, notices and messages" },
];
const STUDENT_APP = "https://university-instructor-app.vercel.app";
const LAST_EMAIL = "dashLastEmail"; // only the email, never the password

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

// What went wrong, and how it looks: a lock, a wrong password or no internet.
const problemOf = (err) => {
  const status = err.response?.status;
  const text = err.response?.data?.error;
  if (!err.response) {
    return {
      icon: LuWifiOff,
      tone: "amber",
      text: "Can't reach the server. Check the internet and try again.",
    };
  }
  if (status === 429 || /locked/i.test(text || "")) {
    return {
      icon: LuLock,
      tone: "amber",
      text: text || "This login is locked for a while.",
      help: "Wait, or ask an admin to unlock it in Accounts.",
    };
  }
  return {
    icon: LuAlertCircle,
    tone: "red",
    text: text || "Something went wrong",
  };
};
const TONES = {
  red: "border-red-200 bg-red-50 text-red-700",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
};

const FIELD =
  "h-12 w-full rounded-2xl border border-slate-200 bg-[#F3F6F4] pl-11 text-[15px] text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#00bf63] focus:bg-white focus:ring-4 focus:ring-[#00bf63]/15";

const Login = () => {
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [email] = useState(() => localStorage.getItem(LAST_EMAIL) || "");

  const handleLogin = async (e) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setProblem(null);
    setLoading(true);
    try {
      const res = await publicRequest.post("/auth/login/dashboard", {
        email: form.get("email"),
        password: form.get("password"),
      });
      localStorage.setItem(TOKEN_KEY, res.data.data.accessToken);
      localStorage.setItem(LAST_EMAIL, String(form.get("email")).trim());
      navigate("/", { replace: true });
    } catch (err) {
      setProblem(problemOf(err));
      setLoading(false);
    }
  };

  const checkCapsLock = (e) => setCapsLock(e.getModifierState?.("CapsLock"));
  const ProblemIcon = problem?.icon;

  return (
    <main className="relative isolate h-[100dvh] overflow-y-auto overflow-x-hidden text-slate-900 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {/* The same green frame with soft dots as the dashboard. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-br from-[#5FC074] via-[#3EA567] to-[#1F7A55]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1.2px)] bg-[length:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>

      <div className="flex min-h-full flex-col items-center gap-4 p-4 sm:p-6">
        <div className="my-auto grid w-full max-w-5xl overflow-hidden rounded-[30px] bg-white shadow-[0_30px_70px_-30px_rgba(5,45,25,0.6)] md:grid-cols-[1.05fr_1fr]">
          {/* The campus side, only on bigger screens. */}
          <aside className="relative isolate hidden flex-col justify-between gap-8 overflow-hidden p-8 text-white md:flex">
            <img
              src={campus}
              alt=""
              className="absolute inset-0 -z-10 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-gradient-to-b from-[#0B3B24]/80 via-[#0F5534]/70 to-[#0B3B24]/95"
            />
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white shadow-lg">
                <img src={logo} alt="" className="h-9 w-9 object-contain" />
              </span>
              <div>
                <p className="text-[15px] font-bold leading-5">
                  University Instructor
                </p>
                <p className="text-xs font-medium text-white/70">Dashboard</p>
              </div>
            </div>

            <div>
              <h2 className="max-w-sm text-[28px] font-bold leading-[1.15] tracking-tight">
                Your whole campus, in one calm place.
              </h2>
              <ul className="mt-6 space-y-2.5">
                {FEATURES.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15 ring-1 ring-white/15">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <span className="text-[15px] text-white/95">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {["Admin", "Staff", "Teacher"].map((role) => (
                <span
                  key={role}
                  className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/20"
                >
                  {role}
                </span>
              ))}
              <span className="text-xs text-white/70">can log in here</span>
            </div>
          </aside>

          <form
            onSubmit={handleLogin}
            onInput={() => problem && setProblem(null)}
            className="flex flex-col justify-center gap-4 px-6 py-7 sm:px-12 sm:py-9 [@media(max-height:720px)]:sm:py-7"
          >
            <div className="flex items-center gap-3 md:hidden">
              <img
                src={logo}
                alt="University Instructor"
                className="h-12 w-auto"
              />
              <p className="text-[15px] font-bold leading-5">
                University Instructor
                <span className="block text-xs font-medium text-slate-500">
                  Dashboard
                </span>
              </p>
            </div>

            <div>
              <p className="text-sm font-semibold text-[#0F7A47]">
                {greeting()} 👋
              </p>
              <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-[#0B1F14]">
                Log in to the dashboard
              </h1>
              <p className="mt-1.5 text-sm text-slate-600">
                Use the email and password the admin gave you.
              </p>
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                Email
              </span>
              <span className="relative mt-1.5 block">
                <LuMail
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  className={`${FIELD} pr-4`}
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="username"
                  defaultValue={email}
                  autoFocus={!email}
                  required
                />
              </span>
            </label>

            <div>
              <label
                htmlFor="password"
                className="text-sm font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <LuLock
                  size={18}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="password"
                  className={`${FIELD} pr-14`}
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Your password"
                  autoComplete="current-password"
                  autoFocus={!!email}
                  onKeyDown={checkCapsLock}
                  onKeyUp={checkCapsLock}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Show password"
                  aria-pressed={showPassword}
                  aria-controls="password"
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-xl text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#00bf63]"
                >
                  {showPassword ? (
                    <LuEyeOff size={19} aria-hidden="true" />
                  ) : (
                    <LuEye size={19} aria-hidden="true" />
                  )}
                </button>
              </div>
              {capsLock && (
                <p className="mt-1.5 text-xs font-semibold text-amber-700">
                  Caps Lock is on
                </p>
              )}
            </div>

            {problem && (
              <div
                role="alert"
                className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm ${TONES[problem.tone]}`}
              >
                <ProblemIcon
                  size={18}
                  aria-hidden="true"
                  className="mt-px shrink-0"
                />
                <span>
                  {problem.text}
                  {problem.help && (
                    <span className="mt-0.5 block text-xs opacity-80">
                      {problem.help}
                    </span>
                  )}
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`${BTN_DARK} !h-12 w-full !text-[15px] disabled:cursor-wait`}
            >
              {loading && (
                <LuLoader2
                  size={18}
                  aria-hidden="true"
                  className="animate-spin"
                />
              )}
              {loading ? "Logging in..." : "Log in"}
            </button>

            <div className="space-y-2 rounded-2xl bg-[#F3F6F4] px-4 py-3 text-xs leading-5 text-slate-600">
              <p className="flex items-start gap-2">
                <LuShieldCheck
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#0F7A47]"
                />
                Forgot your password? An admin can set a new one in Accounts.
              </p>
              <p className="flex items-start gap-2">
                <LuSmartphone
                  size={16}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-[#0F7A47]"
                />
                <span>
                  Students use the mobile app.{" "}
                  <a
                    href={STUDENT_APP}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-[#0F7A47] underline-offset-2 hover:underline"
                  >
                    Open the student app
                  </a>
                </span>
              </p>
            </div>
          </form>
        </div>

        <p className="text-xs font-medium text-white/80 [@media(max-height:720px)]:hidden">
          © {new Date().getFullYear()} University Instructor
        </p>
      </div>
    </main>
  );
};

export default Login;
