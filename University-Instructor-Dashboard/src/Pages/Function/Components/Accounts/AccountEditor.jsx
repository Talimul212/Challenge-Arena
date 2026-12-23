/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  LuCheck,
  LuCopy,
  LuEye,
  LuEyeOff,
  LuKeyRound,
  LuRotateCcw,
  LuShieldCheck,
  LuSlidersHorizontal,
  LuSparkles,
  LuUserCog,
  LuX,
} from "react-icons/lu";
import Dropdown from "../../../../Components/Common/Dropdown";
import { send } from "../../../../helpers/send";
import {
  BTN_DARK,
  BTN_GHOST,
  BTN_LIGHT,
  INPUT,
  LABEL,
} from "../../../../helpers/ui";
import {
  MIN_PASSWORD,
  STRENGTH,
  isStrongEnough,
  makePassword,
  strengthOf,
} from "../../../../helpers/password";
import { ROLE_NAMES, defaultsOf, levelName } from "./accountHelpers";

const ROLES = [
  { value: "admin", label: "Admin - everything" },
  { value: "staff", label: "Staff - one department" },
  { value: "teacher", label: "Teacher - own courses" },
];
const LEVEL_ON = {
  none: "bg-white text-slate-700 shadow-sm ring-1 ring-slate-200",
  view: "bg-[#E3F6EB] text-[#0F6B40] shadow-sm ring-1 ring-[#2E9E5B]/30",
  edit: "bg-[#17603D] text-white shadow-[0_6px_14px_-8px_rgba(23,96,61,0.9)]",
};

const SWITCH =
  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30 disabled:cursor-not-allowed disabled:opacity-50";

// "No access / Can see / Can change" for one area. Arrow keys move too.
const LevelPicker = ({ area, value, isChanged, onChange }) => {
  const onKey = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[
      e.key
    ];
    if (!step) return;
    e.preventDefault();
    const { levels } = area;
    const next =
      levels[(levels.indexOf(value) + step + levels.length) % levels.length];
    onChange(next);
    e.currentTarget.querySelector(`[data-level="${next}"]`)?.focus();
  };
  return (
    <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#0B1F14]">
          {area.label}
          {isChanged && (
            <span className="rounded-full bg-amber-50 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-amber-800 ring-1 ring-amber-200">
              Changed
            </span>
          )}
        </p>
        <p className="text-xs text-slate-500">{area.note}</p>
      </div>
      <div
        role="radiogroup"
        aria-label={area.label}
        onKeyDown={onKey}
        className="inline-flex shrink-0 gap-1 self-start rounded-full bg-slate-100 p-1 sm:self-auto"
      >
        {area.levels.map((level) => {
          const isOn = value === level;
          return (
            <button
              key={level}
              type="button"
              role="radio"
              aria-checked={isOn}
              tabIndex={isOn ? 0 : -1}
              data-level={level}
              onClick={() => onChange(level)}
              className={`h-8 rounded-full px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30 ${
                isOn
                  ? LEVEL_ON[level]
                  : "text-slate-600 hover:bg-white hover:text-[#17603D]"
              }`}
            >
              {levelName(area, level)}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const Section = ({ Icon, title, note, children, action }) => (
  <section className="border-t border-slate-100 pt-5 first:border-0 first:pt-0">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E3F6EB] text-[#0F7A47]">
          <Icon size={17} aria-hidden="true" />
        </span>
        <div>
          <h4 className="text-[15px] font-bold text-[#0B1F14]">{title}</h4>
          {note && <p className="text-xs text-slate-500">{note}</p>}
        </div>
      </div>
      {action}
    </div>
    <div className="mt-4">{children}</div>
  </section>
);

// Adds or changes one dashboard account: the login, the password and what
// the person can do.
const AccountEditor = ({
  account,
  catalog,
  teachers,
  faculties,
  myId,
  onClose,
  onSaved,
}) => {
  const isNew = !account?._id;
  const isMe = !isNew && account._id === myId;
  const [values, setValues] = useState(() => ({
    role: account?.role || "staff",
    teacher: account?.teacher || "",
    name: account?.name || "",
    department: account?.department || "",
    email: account?.email || "",
    password: "",
    // New people pick their own password after the first login.
    mustChangePassword: isNew ? true : !!account?.mustChangePassword,
    isActive: isNew ? true : account?.isActive !== false,
  }));
  // Only the levels picked here; the rest follow the role.
  const [picked, setPicked] = useState(() => account?.permissions || {});
  const [isShown, setIsShown] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const isSending = useRef(false);
  const passwordRef = useRef(null);

  const { role } = values;
  const areas = catalog?.areas || [];
  const defaults = useMemo(() => defaultsOf(catalog, role), [catalog, role]);
  const levels = { ...defaults, ...(role === "admin" ? {} : picked) };
  const changed = areas.filter(
    (area) => levels[area.key] !== defaults[area.key]
  );
  const openCount = areas.filter((area) => levels[area.key] !== "none").length;
  const editCount = areas.filter((area) => levels[area.key] === "edit").length;
  const strength = strengthOf(values.password);
  const level = STRENGTH[strength];

  const set = (name, value) => setValues((old) => ({ ...old, [name]: value }));
  const onField = (e) => set(e.target.name, e.target.value);
  const changeRole = (e) => {
    set("role", e.target.value);
    setPicked({}); // a new role starts with its own defaults
  };

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const generate = () => {
    set("password", makePassword());
    setIsShown(true);
    setIsCopied(false);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(values.password);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      passwordRef.current?.select();
      toast.error("Could not copy. Select the password and copy it.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    if (values.password && !isStrongEnough(values.password)) {
      toast.error(
        `Use at least ${MIN_PASSWORD} characters with letters and numbers`
      );
      passwordRef.current?.focus();
      return;
    }
    const payload = {
      role,
      mustChangePassword: values.mustChangePassword,
      ...(values.email.trim() && { email: values.email.trim() }),
      ...(role === "teacher"
        ? { teacher: values.teacher }
        : { name: values.name.trim() }),
      ...(role === "staff" && { department: values.department }),
      ...(values.password && { password: values.password }),
      ...(!isNew && { isActive: values.isActive }),
      ...(role !== "admin" && { permissions: levels }),
    };
    isSending.current = true;
    setIsSaving(true);
    const isSaved = isNew
      ? await send("post", "/accounts", payload)
      : await send("put", `/accounts/${account._id}`, payload);
    isSending.current = false;
    setIsSaving(false);
    if (isSaved) {
      onSaved();
      onClose();
    }
  };

  const title = isNew ? "Add account" : `Edit ${account.name}`;
  return (
    <div
      className="modal modal-open bg-[#0B1F14]/40"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="modal-box max-h-[92vh] max-w-3xl whitespace-normal rounded-[28px] bg-white p-0 text-left shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] ring-1 ring-slate-100">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-6 py-4">
          <div className="min-w-0">
            <h3 className="truncate text-lg font-bold tracking-tight text-[#0B1F14]">
              {title}
            </h3>
            <p className="text-xs text-slate-500">
              {isNew
                ? "A login for the dashboard. Students use only the app."
                : account.email}
            </p>
          </div>
          <button
            type="button"
            title="Close"
            aria-label="Close"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 px-6 pb-6 pt-5">
            <Section
              Icon={LuUserCog}
              title="Login"
              note="Who logs in, and which department they work in."
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className={LABEL}>Role</span>
                  <Dropdown
                    name="role"
                    value={role}
                    onChange={changeRole}
                    disabled={isMe}
                    className={INPUT}
                  >
                    {ROLES.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </Dropdown>
                </label>

                {role === "teacher" ? (
                  <label className="block">
                    <span className={LABEL}>Teacher</span>
                    <Dropdown
                      name="teacher"
                      value={values.teacher}
                      onChange={onField}
                      required
                      className={INPUT}
                    >
                      <option value="" disabled>
                        Select the teacher
                      </option>
                      {teachers?.map((item) => (
                        <option key={item._id} value={item._id}>
                          {`${item.name} (${item.department})`}
                        </option>
                      ))}
                    </Dropdown>
                  </label>
                ) : (
                  <label className="block">
                    <span className={LABEL}>Name</span>
                    <input
                      name="name"
                      className={INPUT}
                      required
                      minLength={2}
                      maxLength={80}
                      value={values.name}
                      onChange={onField}
                    />
                  </label>
                )}

                {role === "staff" && (
                  <label className="block">
                    <span className={LABEL}>Department</span>
                    <Dropdown
                      name="department"
                      value={values.department}
                      onChange={onField}
                      required
                      className={INPUT}
                    >
                      <option value="" disabled>
                        Select the department
                      </option>
                      {faculties?.map((item) => (
                        <option key={item._id}>{item.facultyName}</option>
                      ))}
                    </Dropdown>
                  </label>
                )}

                <label className="block">
                  <span className={LABEL}>Email</span>
                  <input
                    name="email"
                    type="email"
                    autoComplete="off"
                    className={INPUT}
                    required={!(isNew && role === "teacher")}
                    placeholder={
                      isNew && role === "teacher"
                        ? "Empty: the email of the teacher"
                        : ""
                    }
                    value={values.email}
                    onChange={onField}
                  />
                </label>
              </div>
              {isMe && (
                <p className="mt-3 rounded-2xl bg-slate-50 px-4 py-2.5 text-xs text-slate-600 ring-1 ring-slate-200/70">
                  This is your own account. You can&apos;t remove your own admin
                  access.
                </p>
              )}
            </Section>

            <Section
              Icon={LuKeyRound}
              title="Password"
              note={`At least ${MIN_PASSWORD} characters with letters and numbers.`}
            >
              <label htmlFor="account-password" className={LABEL}>
                {isNew ? "Password" : "New password (empty: no change)"}
              </label>
              <div className="flex flex-wrap gap-2">
                <div className="relative min-w-[200px] flex-1">
                  <input
                    ref={passwordRef}
                    id="account-password"
                    name="password"
                    type={isShown ? "text" : "password"}
                    autoComplete="new-password"
                    className={`${INPUT} pr-12 font-mono tracking-wide`}
                    required={isNew}
                    minLength={MIN_PASSWORD}
                    maxLength={72}
                    value={values.password}
                    onChange={(e) => {
                      onField(e);
                      setIsCopied(false);
                    }}
                  />
                  <button
                    type="button"
                    title={isShown ? "Hide password" : "Show password"}
                    aria-label={isShown ? "Hide password" : "Show password"}
                    aria-pressed={isShown}
                    onClick={() => setIsShown((old) => !old)}
                    className="absolute right-1.5 top-1.5 grid h-8 w-8 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-[#17603D]"
                  >
                    {isShown ? (
                      <LuEyeOff size={16} aria-hidden="true" />
                    ) : (
                      <LuEye size={16} aria-hidden="true" />
                    )}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={generate}
                  className={`${BTN_LIGHT} h-11`}
                >
                  <LuSparkles size={16} aria-hidden="true" />
                  Make one
                </button>
                <button
                  type="button"
                  onClick={copy}
                  disabled={!values.password}
                  className={`${BTN_LIGHT} h-11`}
                >
                  {isCopied ? (
                    <LuCheck size={16} aria-hidden="true" />
                  ) : (
                    <LuCopy size={16} aria-hidden="true" />
                  )}
                  {isCopied ? "Copied" : "Copy"}
                </button>
              </div>
              {values.password && (
                <div className="mt-2 flex items-center gap-3">
                  <div
                    role="meter"
                    aria-label="Password strength"
                    aria-valuemin={0}
                    aria-valuemax={4}
                    aria-valuenow={strength}
                    aria-valuetext={level.word}
                    className="grid flex-1 grid-cols-4 gap-1"
                  >
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1.5 rounded-full ${
                          strength >= step ? level.bar : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-xs font-semibold ${level.text}`}>
                    {level.word}
                  </span>
                </div>
              )}
              {values.password && (
                <p className="mt-2 text-xs text-slate-500">
                  Copy it now and give it to the person. It is not shown again.
                </p>
              )}

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-[#F3F6F4] p-3.5 ring-1 ring-slate-200/70">
                  <input
                    type="checkbox"
                    name="mustChangePassword"
                    checked={values.mustChangePassword}
                    onChange={(e) =>
                      set("mustChangePassword", e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#17603D]"
                  />
                  <span>
                    <span className="block text-sm font-semibold text-[#0B1F14]">
                      New password at the next login
                    </span>
                    <span className="block text-xs text-slate-500">
                      They open only their profile until they pick their own.
                    </span>
                  </span>
                </label>
                {!isNew && (
                  <div className="flex items-start justify-between gap-3 rounded-2xl bg-[#F3F6F4] p-3.5 ring-1 ring-slate-200/70">
                    <span>
                      <span
                        id="can-log-in"
                        className="block text-sm font-semibold text-[#0B1F14]"
                      >
                        Can log in
                      </span>
                      <span className="block text-xs text-slate-500">
                        {values.isActive
                          ? "The account works."
                          : "Closed: the login stops at once."}
                      </span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      name="isActive"
                      aria-checked={values.isActive}
                      aria-labelledby="can-log-in"
                      disabled={isMe}
                      onClick={() => set("isActive", !values.isActive)}
                      className={`${SWITCH} ${
                        values.isActive ? "bg-[#17603D]" : "bg-slate-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${
                          values.isActive
                            ? "translate-x-[22px]"
                            : "translate-x-0.5"
                        }`}
                      />
                    </button>
                  </div>
                )}
              </div>
            </Section>

            <Section
              Icon={LuSlidersHorizontal}
              title="Functions"
              note={
                role === "admin"
                  ? "What this person can open and change."
                  : `What this person can open and change, ${
                      role === "staff"
                        ? "in their own department"
                        : "for their own courses and department"
                    }.`
              }
              action={
                role !== "admin" && (
                  <button
                    type="button"
                    onClick={() => setPicked({})}
                    disabled={!changed.length}
                    className={`${BTN_GHOST} h-9`}
                  >
                    <LuRotateCcw size={15} aria-hidden="true" />
                    {`${ROLE_NAMES[role]} defaults`}
                  </button>
                )
              }
            >
              {role === "admin" ? (
                <p className="flex items-start gap-3 rounded-2xl bg-[#E3F6EB] px-4 py-3 text-sm text-[#0F6B40]">
                  <LuShieldCheck
                    size={18}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0"
                  />
                  Admins can do everything, in every department, and manage
                  these accounts. There is nothing to pick.
                </p>
              ) : !areas.length ? (
                <p className="text-sm text-slate-500">
                  Loading the functions...
                </p>
              ) : (
                <>
                  <p
                    aria-live="polite"
                    className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold text-slate-600"
                  >
                    <span>{`${openCount} of ${areas.length} open`}</span>
                    <span>{`${editCount} can change`}</span>
                    <span
                      className={changed.length ? "text-amber-700" : undefined}
                    >
                      {changed.length
                        ? `${changed.length} changed from ${ROLE_NAMES[role]}`
                        : `Same as every ${ROLE_NAMES[role]}`}
                    </span>
                  </p>
                  <div className="divide-y divide-slate-100 rounded-2xl px-4 ring-1 ring-slate-200/70">
                    {areas.map((area) => (
                      <LevelPicker
                        key={area.key}
                        area={area}
                        value={levels[area.key]}
                        isChanged={levels[area.key] !== defaults[area.key]}
                        onChange={(next) =>
                          setPicked((old) => ({ ...old, [area.key]: next }))
                        }
                      />
                    ))}
                  </div>
                </>
              )}
            </Section>
          </div>

          <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 bg-white px-6 py-4">
            <button type="button" onClick={onClose} className={BTN_GHOST}>
              Cancel
            </button>
            <button type="submit" disabled={isSaving} className={BTN_DARK}>
              <LuCheck size={16} aria-hidden="true" />
              {isSaving ? "Saving..." : isNew ? "Add account" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccountEditor;
