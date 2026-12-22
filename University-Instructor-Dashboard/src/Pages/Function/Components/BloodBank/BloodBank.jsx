/* eslint-disable react/prop-types */
import { useState } from "react";
import { FaCheck } from "react-icons/fa";
import PageTitle from "../../../../Components/Common/PageTitle";
import RowActions from "../../../../Components/Common/RowActions";
import { dateTime } from "../../../../helpers/format";
import { remove, send } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";

const GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Open, closed (blood found) or the needed time is over.
const statusOf = (request) =>
  request.isClosed
    ? "Closed"
    : new Date(request.neededAt) < Date.now()
      ? "Time passed"
      : "Open";
const statusColor = {
  Open: "bg-[#d33] text-white",
  Closed: "bg-[#00bf63] text-white",
  "Time passed": "bg-gray-200 text-gray-600",
};

const Stat = ({ title, value }) => (
  <div className="lg:w-[220px] md:w-48 border-[1px] bg-base-100 rounded shadow-lg p-4">
    <p className="text-gray-500 font-semibold">{title}</p>
    <p className="text-2xl font-semibold text-[#00bf63]">{value}</p>
  </div>
);

const Tab = ({ isOn, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-1 rounded shadow border duration-700 ${
      isOn
        ? "bg-[#00bf63] text-white"
        : "bg-white hover:border-[#38b6ff] hover:text-[#38b6ff]"
    }`}
  >
    {children}
  </button>
);

// The blood requests and the donors of the students.
// Admin and staff can see them. The admin can close or delete a request
// and delete a wrong donor profile.
const BloodBank = () => {
  const { role } = useSession();
  const isAdmin = role === "admin";
  const { data, error, load } = useData("/blood/overview");
  const [view, setView] = useState("requests");
  const [group, setGroup] = useState("");
  const [status, setStatus] = useState("");

  const requests = data?.requests || [];
  const donors = data?.donors || [];
  const shownRequests = requests.filter(
    (item) =>
      (!group || item.bloodGroup === group) &&
      (!status || statusOf(item) === status),
  );
  const shownDonors = donors.filter(
    (donor) => !group || donor.bloodGroup === group,
  );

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
        `/blood/donors/${donor._id}`,
      )
    )
      load();
  };

  return (
    <div className="me-6 mb-16">
      <PageTitle title="Blood Bank:" />
      <div className="flex flex-wrap gap-2 my-3">
        <Stat
          title="Open requests"
          value={requests.filter((item) => statusOf(item) === "Open").length}
        />
        <Stat
          title="Blood found"
          value={requests.filter((item) => item.isClosed).length}
        />
        <Stat
          title="Donors ready"
          value={donors.filter((donor) => donor.isAvailable).length}
        />
        <Stat title="All donors" value={donors.length} />
      </div>

      <div className="bg-white rounded shadow p-3 mb-2 flex flex-wrap items-center gap-2">
        <Tab isOn={view === "requests"} onClick={() => setView("requests")}>
          Requests ({requests.length})
        </Tab>
        <Tab isOn={view === "donors"} onClick={() => setView("donors")}>
          Donors ({donors.length})
        </Tab>
        <select
          aria-label="Blood group"
          className="ms-auto border rounded px-2 py-1 bg-white"
          value={group}
          onChange={(e) => setGroup(e.target.value)}
        >
          <option value="">All groups</option>
          {GROUPS.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {view === "requests" && (
          <select
            aria-label="Status"
            className="border rounded px-2 py-1 bg-white"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Every status</option>
            <option>Open</option>
            <option>Closed</option>
            <option>Time passed</option>
          </select>
        )}
      </div>

      {(view === "requests" ? !shownRequests.length : !shownDonors.length) && (
        <p className="bg-white rounded shadow p-6 text-center text-gray-400">
          {error ||
            (!data
              ? "Loading..."
              : view === "requests"
                ? "No blood requests"
                : "No donors")}
        </p>
      )}

      {view === "requests" &&
        shownRequests.map((request) => {
          const state = statusOf(request);
          return (
            <div
              key={request._id}
              role="row"
              className="bg-white rounded shadow p-4 mb-2 flex justify-between items-start gap-5"
            >
              <div className="flex gap-4 min-w-0">
                <span className="w-14 h-14 shrink-0 rounded bg-[#ffe9e9] text-[#d33] flex flex-col items-center justify-center font-bold">
                  {request.bloodGroup}
                  <span className="text-xs font-semibold">
                    {request.bags} bag{request.bags > 1 ? "s" : ""}
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold">
                    {request.author?.name || "Former student"}
                    {request.author?.studentId && (
                      <span className="text-sm text-gray-400 font-normal ms-2">
                        ID {request.author.studentId}
                      </span>
                    )}
                    <span
                      className={`text-xs font-semibold rounded px-2 py-[2px] ms-3 ${statusColor[state]}`}
                    >
                      {state}
                    </span>
                  </p>
                  <p className="text-sm mt-1">
                    <b>Place:</b> {request.location} · <b>Needed:</b>{" "}
                    {dateTime(request.neededAt)} · <b>Phone:</b> {request.phone}
                  </p>
                  {request.note && (
                    <p className="text-sm text-gray-600 break-words">
                      {request.note}
                    </p>
                  )}
                  <p className="text-sm text-gray-400">
                    Posted {dateTime(request.createdAt)}
                    {request.closedAt &&
                      ` · closed ${dateTime(request.closedAt)}`}
                  </p>
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-2 items-center shrink-0">
                  {state === "Open" && (
                    <button
                      title="Close request"
                      className="bg-[#00bf63] text-white border px-2 rounded shadow hover:bg-transparent hover:border-[#38b6ff] hover:text-[#38b6ff] cursor-pointer duration-700"
                      onClick={() => handleClose(request)}
                    >
                      <FaCheck size={17} />
                    </button>
                  )}
                  <RowActions
                    className=""
                    onDelete={() => handleDelete(request)}
                  />
                </div>
              )}
            </div>
          );
        })}

      {view === "donors" && !!shownDonors.length && (
        <div className="bg-white rounded shadow overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Group</th>
                <th>Phone</th>
                <th>Location</th>
                <th>Ready</th>
                <th>Updated</th>
                {isAdmin && <th></th>}
              </tr>
            </thead>
            <tbody>
              {shownDonors.map((donor) => (
                <tr key={donor._id} role="row">
                  <td>
                    <p className="font-semibold">{donor.user.name}</p>
                    <p className="text-xs text-gray-400">
                      ID {donor.user.studentId}
                    </p>
                  </td>
                  <td className="font-bold text-[#d33]">{donor.bloodGroup}</td>
                  <td>{donor.phone}</td>
                  <td>{donor.location}</td>
                  <td>
                    {donor.isAvailable ? (
                      <span className="text-[#00bf63] font-semibold">Yes</span>
                    ) : (
                      <span className="text-gray-400">No</span>
                    )}
                  </td>
                  <td className="text-sm text-gray-500">
                    {dateTime(donor.updatedAt)}
                  </td>
                  {isAdmin && (
                    <td>
                      <RowActions
                        className=""
                        onDelete={() => handleDeleteDonor(donor)}
                      />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default BloodBank;
