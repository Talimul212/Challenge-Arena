/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  LuBuilding2,
  LuCheck,
  LuEye,
  LuEyeOff,
  LuKeyRound,
  LuLock,
  LuMail,
  LuShieldCheck,
  LuX,
} from "react-icons/lu";
import PageHead from "../../../../Components/Common/PageHead";
import { send } from "../../../../helpers/send";
import { canOpen } from "../../../../helpers/access";
import {
  MIN_PASSWORD,
  STRENGTH as LEVELS,
  strengthOf,
} from "../../../../helpers/password";
import { useSession } from "../../../../hooks/useSession";
import { sideBarData } from "../../../../demoData";
import {
  BTN_DARK,
  CHIP,
  CHIP_GREEN,
  INPUT,
  LABEL,
  PANEL,
} from "../../../../helpers/ui";

const ROLE_NAME = { admin: "Admin", staff: "Staff", teacher: "Teacher" };
const ROLE_NOTE = {
  admin: "You can open every page and manage the accounts.",
  staff: "You work with your department. An admin picks your functions.",
  teacher: "You work with your own courses. An admin picks your functions.",
};

const initialsOf = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

// A password box with a button to show what was typed.
const PasswordField = ({ name, label, autoComplete, minLength, onChange }) => {
  const [isShown, setIsShown] = useState(false);
  return (
    <div>
      <label htmlFor={`pw-${name}`} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <input
          id={`pw-${name}`}
          className={`${INPUT} pe-12`}
          type={isShown ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={72}
          required
          onChange={onChange}
        />
        <button
          type="button"
          onClick={() => setIsShown((old) => !old)}
          aria-label={isShown ? "Hide password" : "Show password"}
          aria-pressed={isShown}
          className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-[#17603D]"
        >
          {isShown ? (
            <LuEyeOff size={16} aria-hidden="true" />
          ) : (
            <LuEye size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
};

const Profile = () => {
  const session = useSession();
  const { name, email, role, department, mustChangePassword } = session;
  const isSending = useRef(false); // blocks a second tap while saving
  const [isSaving, setIsSaving] = useState(false);
  const [next, setNext] = useState("");
  const [again, setAgain] = useState("");
  const level = LEVELS[strengthOf(next)];
  const pages = sideBarData.filter((page) => canOpen(session, page.route));

  const handlePassword = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    if (values.next !== values.again) {
      toast.error("The two new passwords are not the same");
      return;
    }
    isSending.current = true;
    setIsSaving(true);
    const isSaved = await send("put", "/auth/password", {
      current: values.current,
      next: values.next,
    });
    if (isSaved) {
      form.reset();
      setNext("");
      setAgain("");
      if (mustChangePassword) session.loadMe?.(); // opens the other pages
    }
    isSending.current = false;
    setIsSaving(false);
  };

  return (
    <div className="space-y-5">
      <PageHead
        title="Profile"
        note="Your dashboard account, what it can open, and your password."
      />

      {mustChangePassword && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200"
        >
          <LuKeyRound
            size={18}
            aria-hidden="true"
            className="mt-0.5 shrink-0"
          />
          <p>
            <b>Please pick a new password.</b> An admin asked for it. The other
            pages open after you save it below.
          </p>
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section aria-labelledby="h-me" className={`${PANEL} overflow-hidden`}>
          <div className="relative h-24 bg-gradient-to-br from-[#5FC074] via-[#3EA567] to-[#1F7A55]">
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.25)_1px,transparent_1.2px)] bg-[length:16px_16px]"
            />
          </div>
          <div className="px-6 pb-6">
            <span className="relative -mt-10 grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-[#2E9E5B] to-[#17603D] text-2xl font-bold text-white ring-4 ring-white">
              {initialsOf(name)}
            </span>
            <h3
              id="h-me"
              className="mt-3 text-xl font-bold tracking-tight text-[#0B1F14]"
            >
              {name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-600">
              <LuMail size={14} aria-hidden="true" className="shrink-0" />
              <span className="truncate">{email}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className={CHIP_GREEN}>
                <LuShieldCheck size={13} aria-hidden="true" />
                {ROLE_NAME[role] || role}
              </span>
              {department && (
                <span className={CHIP}>
                  <LuBuilding2
                    size={13}
                    aria-hidden="true"
                    className="text-[#0F7A47]"
                  />
                  {department}
                </span>
              )}
            </div>
            <p className="mt-4 text-sm text-slate-600">{ROLE_NOTE[role]}</p>

            <h4 className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Pages you can open
            </h4>
            {pages.length ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {pages.map(({ route, title, Icon }) => (
                  <li key={route}>
                    <Link
                      to={route}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F6F4] px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/70 transition hover:bg-white hover:text-[#17603D] hover:ring-[#2E9E5B]/40"
                    >
                      <Icon
                        size={13}
                        aria-hidden="true"
                        className="text-[#0F7A47]"
                      />
                      {title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">
                {mustChangePassword
                  ? "They open after you save a new password."
                  : "No pages yet. Ask an admin for the functions you need."}
              </p>
            )}
          </div>
        </section>

        <section aria-labelledby="h-password" className={`${PANEL} p-6`}>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47]">
              <LuKeyRound size={19} aria-hidden="true" />
            </span>
            <div>
              <h3
                id="h-password"
                className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
              >
                Change password
              </h3>
              <p className="text-sm text-slate-600">
                Use 8 or more characters, with letters and numbers.
              </p>
            </div>
          </div>

          <form onSubmit={handlePassword} className="mt-5 space-y-4">
            <PasswordField
              name="current"
              label="Current password"
              autoComplete="current-password"
            />
            <div>
              <PasswordField
                name="next"
                label="New password (8 or more, with numbers)"
                autoComplete="new-password"
                minLength={MIN_PASSWORD}
                onChange={(e) => setNext(e.target.value)}
              />
              {next && (
                <div className="mt-2 flex items-center gap-3">
                  <div
                    role="meter"
                    aria-label="Password strength"
                    aria-valuemin={0}
                    aria-valuemax={4}
                    aria-valuenow={strengthOf(next)}
                    aria-valuetext={level.word}
                    className="grid flex-1 grid-cols-4 gap-1"
                  >
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 rounded-full ${
                          strengthOf(next) >= step ? level.bar : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-xs font-semibold ${level.text}`}>
                    {level.word}
                  </span>
                </div>
              )}
            </div>
            <div>
              <PasswordField
                name="again"
                label="New password again"
                autoComplete="new-password"
                minLength={MIN_PASSWORD}
                onChange={(e) => setAgain(e.target.value)}
              />
              {again && (
                <p
                  className={`mt-2 flex items-center gap-1.5 text-xs font-semibold ${
                    again === next ? "text-[#17603D]" : "text-slate-500"
                  }`}
                >
                  {again === next ? (
                    <LuCheck size={14} aria-hidden="true" />
                  ) : (
                    <LuX size={14} aria-hidden="true" />
                  )}
                  {again === next ? "The passwords match" : "Not the same yet"}
                </p>
              )}
            </div>
            <button type="submit" disabled={isSaving} className={BTN_DARK}>
              <LuLock size={16} aria-hidden="true" />
              {isSaving ? "Saving..." : "Save new password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};

export default Profile;
