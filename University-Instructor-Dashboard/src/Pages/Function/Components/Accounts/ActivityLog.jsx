/* eslint-disable react/prop-types */
import { useState } from "react";
import {
  LuHistory,
  LuLock,
  LuPencil,
  LuShieldCheck,
  LuTrash2,
  LuUnlock,
  LuUserPlus,
} from "react-icons/lu";
import { dateTime, fromNow } from "../../../../helpers/format";
import { BTN_GHOST, PANEL } from "../../../../helpers/ui";
import { ListSkeleton } from "../../../../Components/Loader/Skeletons";

const KINDS = {
  "Added account": {
    Icon: LuUserPlus,
    verb: "added",
    tone: "bg-[#E3F6EB] text-[#0F7A47]",
  },
  "Changed account": {
    Icon: LuPencil,
    verb: "changed",
    tone: "bg-[#E4F0FB] text-[#1F5F99]",
  },
  "Deleted account": {
    Icon: LuTrash2,
    verb: "deleted",
    tone: "bg-red-50 text-red-700",
  },
  "Unlocked login": {
    Icon: LuUnlock,
    verb: "unlocked",
    tone: "bg-[#E3F6EB] text-[#0F7A47]",
  },
  "Login locked": {
    Icon: LuLock,
    verb: "locked",
    tone: "bg-amber-50 text-amber-800",
  },
  "Changed login safety": {
    Icon: LuShieldCheck,
    verb: "changed the login safety",
    tone: "bg-[#E4F0FB] text-[#1F5F99]",
  },
};
const SHOWN = 8;

// "Who changed what, when" for the dashboard accounts.
const ActivityLog = ({ data, error }) => {
  const [isAll, setIsAll] = useState(false);
  const items = data || [];
  const shown = isAll ? items : items.slice(0, SHOWN);

  return (
    <section aria-labelledby="h-log" className={`${PANEL} p-5 sm:p-6`}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47]">
          <LuHistory size={19} aria-hidden="true" />
        </span>
        <div>
          <h3
            id="h-log"
            className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
          >
            Activity
          </h3>
          <p className="text-sm text-slate-600">
            Who changed which account, and when.
          </p>
        </div>
      </div>

      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      {!data && !error && (
        <div className="mt-2">
          <ListSkeleton rows={3} />
        </div>
      )}
      {data && !items.length && (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">
          Nothing yet. Changes to accounts show here.
        </p>
      )}

      {items.length > 0 && (
        <ol className="mt-4 space-y-1">
          {shown.map((item) => {
            const kind = KINDS[item.action] || KINDS["Changed account"];
            const isSystem = item.action === "Login locked";
            return (
              <li
                key={item._id}
                className="flex gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-slate-50"
              >
                <span
                  aria-hidden="true"
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${kind.tone}`}
                >
                  <kind.Icon size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-700">
                    {isSystem ? (
                      <>
                        <b className="font-semibold text-[#0B1F14]">
                          {item.target?.name}
                        </b>{" "}
                        was locked
                      </>
                    ) : (
                      <>
                        <b className="font-semibold text-[#0B1F14]">
                          {item.by?.name}
                        </b>{" "}
                        {kind.verb}
                        {item.target?.name && (
                          <>
                            {" "}
                            <b className="font-semibold text-[#0B1F14]">
                              {item.target.name}
                            </b>
                          </>
                        )}
                      </>
                    )}
                  </p>
                  {item.details && (
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.details}
                    </p>
                  )}
                </div>
                <time
                  dateTime={item.createdAt}
                  title={dateTime(item.createdAt)}
                  className="shrink-0 text-xs text-slate-400"
                >
                  {fromNow(item.createdAt)}
                </time>
              </li>
            );
          })}
        </ol>
      )}
      {items.length > SHOWN && (
        <button
          type="button"
          onClick={() => setIsAll((old) => !old)}
          className={`${BTN_GHOST} mt-2 h-9`}
        >
          {isAll ? "Show less" : `Show all ${items.length}`}
        </button>
      )}
    </section>
  );
};

export default ActivityLog;
