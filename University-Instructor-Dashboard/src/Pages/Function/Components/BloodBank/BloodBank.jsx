/* eslint-disable react/prop-types */
import { useState } from "react";
import {
  LuAlertTriangle,
  LuCheck,
  LuCheckCircle2,
  LuClock,
  LuDroplet,
  LuDroplets,
  LuHeartHandshake,
  LuMapPin,
  LuPhone,
  LuUsers,
} from "react-icons/lu";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import RowActions from "../../../../Components/Common/RowActions";
import Segments from "../../../../Components/Common/Segments";
import StudentAvatar from "../../../../Components/Common/StudentAvatar";
import { dateTime, fromNow } from "../../../../helpers/format";
import { remove, send } from "../../../../helpers/send";
import { PANEL, SELECT_SM, plural } from "../../../../helpers/ui";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";
import { can } from "../../../../helpers/access";
import Dropdown from "../../../../Components/Common/Dropdown";

const GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const DAY = 24 * 60 * 60 * 1000;

// Open, closed (blood found) or the needed time is over.
const statusOf = (request) =>
  request.isClosed
    ? "Closed"
    : new Date(request.neededAt) < Date.now()
      ? "Time passed"
      : "Open";
const STATUS_STYLE = {
  Open: "bg-red-50 text-red-700 ring-red-200",
  Closed: "bg-[#E3F6EB] text-[#0F6B40] ring-[#BFE5CE]",
  "Time passed": "bg-slate-100 text-slate-500 ring-slate-200",
};
// Needed within a day and still open.
const isUrgent = (request) =>
  statusOf(request) === "Open" && new Date(request.neededAt) - Date.now() < DAY;
// Open ones first, the soonest at the top; then the others, newest first.
const ORDER = { Open: 0, "Time passed": 1, Closed: 2 };
const byNeed = (a, b) =>
  ORDER[statusOf(a)] - ORDER[statusOf(b)] ||
  (statusOf(a) === "Open"
    ? new Date(a.neededAt) - new Date(b.neededAt)
    : new Date(b.createdAt) - new Date(a.createdAt));

const Stat = ({ title, value, note, Icon, tone }) => (
  <div
    className={`${PANEL} flex flex-col items-start gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:p-5`}
  >
    <span
      aria-hidden="true"
      className={`grid h-10 w-10 shrink-0 sm:h-12 sm:w-12 place-items-center rounded-2xl ${tone}`}
    >
      <Icon size={22} />
    </span>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-slate-600 sm:text-sm">{title}</p>
      <p className="text-2xl font-bold leading-tight text-[#0B1F14]">{value}</p>
      {note && (
        <p className="hidden truncate text-xs text-slate-500 sm:block">
          {note}
        </p>
      )}
    </div>
  </div>
);

const Request = ({ request, canChange, onClose, onDelete }) => {
  const state = statusOf(request);
  const urgent = isUrgent(request);
  return (
    <li
      data-card
      className={`${PANEL} flex flex-wrap items-start gap-4 p-5 sm:flex-nowrap ${
        state === "Open" ? "" : "opacity-85"
      } ${urgent ? "ring-2 ring-red-200" : ""}`}
    >
      <span
        aria-hidden="true"
        className={`relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-center leading-none ${
          state === "Open"
            ? "bg-gradient-to-br from-[#E5484D] to-[#B4232A] text-white shadow-[0_12px_24px_-14px_rgba(180,35,42,0.9)]"
            : "bg-slate-100 text-slate-500"
        }`}
      >
        <span>
          <span className="block text-xl font-bold">{request.bloodGroup}</span>
          <span className="mt-1 block text-[10px] font-semibold opacity-85">
            {plural(request.bags, "bag")}
          </span>
        </span>
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-[#0B1F14]">
            {request.author?.name || "Former student"}
          </span>
          {request.author?.studentId && (
            <span className="text-xs text-slate-500">
              ID {request.author.studentId}
            </span>
          )}
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-bold ring-1 ${STATUS_STYLE[state]}`}
          >
            {state}
          </span>
          {urgent && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-bold text-white">
              <LuAlertTriangle size={11} aria-hidden="true" />
              Urgent
            </span>
          )}
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-slate-700">
          <li className="flex items-center gap-1.5">
            <LuMapPin size={14} aria-hidden="true" className="text-slate-400" />
            {request.location}
          </li>
          <li className="flex items-center gap-1.5">
            <LuClock size={14} aria-hidden="true" className="text-slate-400" />
            Needed {dateTime(request.neededAt)}
            {state === "Open" && (
              <span
                className={
                  urgent ? "font-semibold text-red-700" : "text-slate-500"
                }
              >
                ({fromNow(request.neededAt)})
              </span>
            )}
          </li>
          <li className="flex items-center gap-1.5">
            <LuPhone size={14} aria-hidden="true" className="text-slate-400" />
            <a
              href={`tel:${request.phone}`}
              className="font-semibold text-[#0F7A47] hover:underline"
            >
              {request.phone}
            </a>
          </li>
        </ul>
        {request.note && (
          <p className="mt-2 break-words rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700">
            {request.note}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500">
          Posted {fromNow(request.createdAt)}
          {request.closedAt && ` · blood found ${fromNow(request.closedAt)}`}
        </p>
      </div>
      {canChange && (
        <div className="flex w-full shrink-0 items-center justify-end gap-1.5 sm:w-auto">
          {state === "Open" && (
            <button
              type="button"
              title="Close request"
              onClick={onClose}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0F7A47] px-3 text-xs font-semibold text-white transition hover:bg-[#0B6A3D]"
            >
              <LuCheck size={14} aria-hidden="true" />
              Blood found
            </button>
          )}
          <RowActions className="" onDelete={onDelete} />
        </div>
      )}
    </li>
  );
};

const Donor = ({ donor, canChange, onDelete }) => (
  <li data-card className={`${PANEL} flex flex-col gap-3 p-5`}>
    <div className="flex items-start gap-3">
      <StudentAvatar
        student={donor.user}
        className="h-11 w-11 text-sm ring-2 ring-white"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-bold text-[#0B1F14]">{donor.user.name}</p>
        <p className="text-xs text-slate-500">ID {donor.user.studentId}</p>
      </div>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-red-50 text-sm font-bold text-red-700 ring-1 ring-red-100">
        {donor.bloodGroup}
      </span>
    </div>
    <ul className="space-y-1.5 text-sm text-slate-700">
      <li className="flex items-center gap-1.5">
        <LuPhone size={14} aria-hidden="true" className="text-slate-400" />
        <a
          href={`tel:${donor.phone}`}
          className="font-semibold text-[#0F7A47] hover:underline"
        >
          {donor.phone}
        </a>
      </li>
      <li className="flex items-center gap-1.5">
        <LuMapPin size={14} aria-hidden="true" className="text-slate-400" />
        {donor.location}
      </li>
    </ul>
    <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
      {donor.isAvailable ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F6EB] px-2.5 py-1 text-xs font-bold text-[#0F6B40]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00bf63]" />
          Can donate
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-500">
          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
          Not now
        </span>
      )}
      <span
        className="text-[11px] text-slate-400"
        title={dateTime(donor.updatedAt)}
      >
        Updated {fromNow(donor.updatedAt)}
      </span>
      {canChange && <RowActions className="" onDelete={onDelete} />}
    </div>
  </li>
);

// The blood requests and the donors of the students.
// People with the Blood bank function see them. With "Can change" they
// close or delete a request and delete a wrong donor profile.
const BloodBank = () => {
  const canChange = can(useSession(), "blood", "edit");
  const { data, error, load } = useData("/blood/overview");
  const [view, setView] = useState("requests");
  const [group, setGroup] = useState("");
  const [status, setStatus] = useState("");

  const requests = data?.requests || [];
  const donors = data?.donors || [];
  const open = requests.filter((item) => statusOf(item) === "Open");
  const shownRequests = requests
    .filter(
      (item) =>
        (!group || item.bloodGroup === group) &&
        (!status || statusOf(item) === status)
    )
    .sort(byNeed);
  const shownDonors = donors
    .filter((donor) => !group || donor.bloodGroup === group)
    .sort((a, b) => b.isAvailable - a.isAvailable);
  const list = view === "requests" ? requests : donors;
  const groupCount = (name) =>
    list.filter((item) => item.bloodGroup === name).length;
  const urgent = open.filter(isUrgent).length;

  const handleClose = async (request) => {
    if (await send("put", `/blood/requests/${request._id}/close`)) load();
  };
  const handleDelete = async (request) => {
    const name = `the blood request of ${request.author?.name || "a former student"}`;
    if (await remove(name, `/blood/requests/${request._id}`)) load();
  };
  const handleDeleteDonor = async (donor) => {
    if (
      await remove(
        `the donor profile of ${donor.user.name}`,
        `/blood/donors/${donor._id}`
      )
    )
      load();
  };

  const isEmpty =
    view === "requests" ? !shownRequests.length : !shownDonors.length;

  return (
    <div className="space-y-5">
      <PageHead
        title="Blood bank"
        note={
          canChange
            ? "Blood requests and donors from the student app. Mark a request as found when a donor is there."
            : "Blood requests and donors from the student app."
        }
        chips={[
          { label: `${open.length} open`, Icon: LuDroplet },
          ...(urgent
            ? [{ label: `${urgent} urgent`, Icon: LuAlertTriangle }]
            : []),
        ]}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Stat
          title="Open requests"
          value={open.length}
          note={urgent ? `${urgent} needed within a day` : "None needed today"}
          Icon={LuDroplet}
          tone="bg-red-50 text-red-600"
        />
        <Stat
          title="Blood found"
          value={requests.filter((item) => item.isClosed).length}
          note="In the last 90 days"
          Icon={LuCheckCircle2}
          tone="bg-[#E3F6EB] text-[#0F7A47]"
        />
        <Stat
          title="Donors ready"
          value={donors.filter((donor) => donor.isAvailable).length}
          note="Can give blood now"
          Icon={LuHeartHandshake}
          tone="bg-[#FDF1E3] text-[#B45309]"
        />
        <Stat
          title="All donors"
          value={donors.length}
          note="Signed up in the app"
          Icon={LuUsers}
          tone="bg-[#E4F0FB] text-[#1F5F99]"
        />
      </div>

      <section aria-label="Blood bank list" className={`${PANEL} p-4 sm:p-5`}>
        <div className="flex flex-wrap items-center gap-3">
          <Segments
            label="Show"
            items={[
              { key: "requests", label: "Requests", count: requests.length },
              { key: "donors", label: "Donors", count: donors.length },
            ]}
            value={view}
            onChange={setView}
          />
          {view === "requests" && (
            <Dropdown
              aria-label="Status"
              className={`${SELECT_SM} ms-auto`}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">Every status</option>
              <option>Open</option>
              <option>Closed</option>
              <option>Time passed</option>
            </Dropdown>
          )}
        </div>
        <div
          role="group"
          aria-label="Blood group"
          className="mt-4 flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={!group}
            onClick={() => setGroup("")}
            className={`h-9 rounded-full px-4 text-sm font-semibold transition ${
              !group
                ? "bg-[#17603D] text-white"
                : "bg-white text-slate-700 ring-1 ring-slate-200 hover:ring-slate-300"
            }`}
          >
            All groups
          </button>
          {GROUPS.map((name) => {
            const count = groupCount(name);
            const isOn = group === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={isOn}
                aria-label={`${name}, ${count}`}
                onClick={() => setGroup(isOn ? "" : name)}
                className={`inline-flex h-9 min-w-[64px] items-center justify-center gap-1.5 rounded-full px-3 text-sm font-bold transition ${
                  isOn
                    ? "bg-red-600 text-white shadow-[0_8px_18px_-10px_rgba(220,38,38,0.9)]"
                    : count
                      ? "bg-white text-red-700 ring-1 ring-red-100 hover:ring-red-300"
                      : "bg-slate-50 text-slate-400 ring-1 ring-slate-100"
                }`}
              >
                <LuDroplets size={13} aria-hidden="true" />
                {name}
                <span
                  className={`text-[11px] ${isOn ? "text-white/80" : "text-slate-400"}`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {isEmpty && (
        <div className={PANEL}>
          <EmptyState
            Icon={view === "requests" ? LuDroplet : LuHeartHandshake}
            title={
              error ||
              (!data
                ? "Loading..."
                : view === "requests"
                  ? "No blood requests"
                  : "No donors")
            }
            note={
              data && !error
                ? group || status
                  ? "Try another blood group or status."
                  : view === "requests"
                    ? "When a student asks for blood in the app, it shows here."
                    : "Students sign up as donors in the app."
                : ""
            }
          />
        </div>
      )}

      {view === "requests" && shownRequests.length > 0 && (
        <ul className="space-y-3">
          {shownRequests.map((request) => (
            <Request
              key={request._id}
              request={request}
              canChange={canChange}
              onClose={() => handleClose(request)}
              onDelete={() => handleDelete(request)}
            />
          ))}
        </ul>
      )}

      {view === "donors" && shownDonors.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {shownDonors.map((donor) => (
            <Donor
              key={donor._id}
              donor={donor}
              canChange={canChange}
              onDelete={() => handleDeleteDonor(donor)}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

export default BloodBank;
