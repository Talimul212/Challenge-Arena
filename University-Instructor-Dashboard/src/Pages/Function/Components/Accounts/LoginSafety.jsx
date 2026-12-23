/* eslint-disable react/prop-types */
import { useState } from "react";
import { LuLock, LuShieldAlert, LuUnlock } from "react-icons/lu";
import Dropdown from "../../../../Components/Common/Dropdown";
import { send } from "../../../../helpers/send";
import { dateTime, fromNow } from "../../../../helpers/format";
import { BTN_DARK, INPUT, LABEL, PANEL } from "../../../../helpers/ui";
import { lockText } from "./accountHelpers";

const TRIES = [3, 4, 5, 6, 7, 8, 9, 10];
// The lock is 15 minutes or longer.
const LOCKS = [15, 30, 60, 120, 360, 720, 1440];
const timeOf = (date) =>
  new Date(date).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// How many wrong passwords lock a login, and for how long. Also the logins
// that are locked now, with Unlock.
const LoginSafety = ({ data, error, onChange }) => {
  const [tries, setTries] = useState(null);
  const [minutes, setMinutes] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const maxTries = tries ?? data?.maxTries ?? 5;
  const lockMinutes = minutes ?? data?.lockMinutes ?? 15;
  const isChanged =
    !!data && (maxTries !== data.maxTries || lockMinutes !== data.lockMinutes);
  const locks = LOCKS.includes(lockMinutes)
    ? LOCKS
    : [...LOCKS, lockMinutes].sort((a, b) => a - b);
  const locked = data?.locked || [];

  const save = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const isSaved = await send("put", "/accounts/settings", {
      maxTries,
      lockMinutes,
    });
    setIsSaving(false);
    if (isSaved) {
      setTries(null);
      setMinutes(null);
      onChange();
    }
  };
  const unlock = async (email) => {
    if (await send("put", "/accounts/unlock", { email })) onChange();
  };

  return (
    <section aria-labelledby="h-safety" className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47]">
          <LuShieldAlert size={19} aria-hidden="true" />
        </span>
        <div>
          <h3
            id="h-safety"
            className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
          >
            Login safety
          </h3>
          <p className="text-sm text-slate-600">
            {`After ${maxTries} wrong passwords, the login is locked for ${lockText(
              lockMinutes
            )}.`}
          </p>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}

      <form onSubmit={save} className="mt-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Wrong passwords allowed</span>
            <Dropdown
              name="maxTries"
              value={String(maxTries)}
              onChange={(e) => setTries(Number(e.target.value))}
              className={INPUT}
            >
              {TRIES.map((count) => (
                <option key={count} value={count}>
                  {`${count} tries`}
                </option>
              ))}
            </Dropdown>
          </label>
          <label className="block">
            <span className={LABEL}>Then locked for</span>
            <Dropdown
              name="lockMinutes"
              value={String(lockMinutes)}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className={INPUT}
            >
              {locks.map((count) => (
                <option key={count} value={count}>
                  {lockText(count)}
                </option>
              ))}
            </Dropdown>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {data?.updatedBy
              ? `Last changed by ${data.updatedBy}, ${fromNow(data.updatedAt)}.`
              : "These are the first settings. Admins can unlock a login below."}
          </p>
          <button
            type="submit"
            disabled={!isChanged || isSaving}
            className={BTN_DARK}
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </form>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
          Locked now
        </h4>
        {locked.length ? (
          <ul className="mt-2 space-y-2">
            {locked.map((item) => (
              <li
                key={item.email}
                className="flex items-center gap-3 rounded-2xl bg-red-50/60 px-3 py-2 ring-1 ring-red-100"
              >
                <LuLock
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-red-600"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-[#0B1F14]">
                    {item.email}
                  </span>
                  <span
                    className="block text-xs text-slate-500"
                    title={dateTime(item.lockedUntil)}
                  >
                    {`Until ${timeOf(item.lockedUntil)}`}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => unlock(item.email)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-bold text-[#17603D] ring-1 ring-slate-200 transition hover:bg-[#17603D] hover:text-white"
                >
                  <LuUnlock size={14} aria-hidden="true" />
                  Unlock
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-slate-500">
            No login is locked. Good.
          </p>
        )}
      </div>
    </section>
  );
};

export default LoginSafety;
