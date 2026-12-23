/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid } from "@mui/x-data-grid";
import {
  LuBuilding2,
  LuGraduationCap,
  LuLock,
  LuShieldCheck,
  LuUnlock,
  LuUserCog,
  LuUserPlus,
} from "react-icons/lu";
import PageHead from "../../../../Components/Common/PageHead";
import RowActions from "../../../../Components/Common/RowActions";
import SearchBox from "../../../../Components/Common/SearchBox";
import Segments from "../../../../Components/Common/Segments";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import { getTeacherslist } from "../../../../features/Teachers/serviceApi";
import { remove, send } from "../../../../helpers/send";
import { facultyShort } from "../../../../helpers/students";
import { dateTime, fromNow } from "../../../../helpers/format";
import { BTN_DARK, GRID_SX, PANEL, plural } from "../../../../helpers/ui";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";
import AccountEditor from "./AccountEditor";
import { ROLE_NAMES, defaultsOf } from "./accountHelpers";
import LoginSafety from "./LoginSafety";
import ActivityLog from "./ActivityLog";

// What each role starts with, for the cards at the top.
const ROLE_INFO = {
  admin: {
    Icon: LuShieldCheck,
    tone: "bg-[#17603D] text-white",
    chip: "bg-[#17603D] text-white",
    can: "Every page and department, always. Manages these accounts.",
  },
  staff: {
    Icon: LuBuilding2,
    tone: "bg-[#E4F0FB] text-[#1F5F99]",
    chip: "bg-[#E4F0FB] text-[#1F5F99]",
    can: (count) =>
      `One department. Starts with ${count} functions; you can change them.`,
  },
  teacher: {
    Icon: LuGraduationCap,
    tone: "bg-[#E3F6EB] text-[#0F7A47]",
    chip: "bg-[#E3F6EB] text-[#0F6B40]",
    can: (count) =>
      `Own courses and marks. Starts with ${count} functions; you can change them.`,
  },
};

const isLocked = (row) =>
  !!row.lockedUntil && new Date(row.lockedUntil) > Date.now();

// The state of an account, in words and with a dot.
const Status = ({ row }) => {
  const [text, look, dot] = !row.isActive
    ? ["Can't log in", "bg-red-50 text-red-700", "bg-red-500"]
    : isLocked(row)
      ? ["Locked", "bg-amber-50 text-amber-800", "bg-amber-500"]
      : row.mustChangePassword
        ? ["New password due", "bg-[#E4F0FB] text-[#1F5F99]", "bg-[#1F5F99]"]
        : ["Can log in", "bg-[#E3F6EB] text-[#0F6B40]", "bg-[#00bf63]"];
  return (
    <span
      title={
        isLocked(row) ? `Locked until ${dateTime(row.lockedUntil)}` : undefined
      }
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${look}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {text}
    </span>
  );
};

// "12 of 15 open" with the number that can change.
const Functions = ({ row, total }) => {
  if (row.role === "admin") {
    return (
      <span className="text-sm font-semibold text-slate-500">Everything</span>
    );
  }
  const levels = Object.values(row.permissions || {});
  const open = levels.filter((level) => level !== "none").length;
  const edit = levels.filter((level) => level === "edit").length;
  return (
    <div className="leading-tight">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-[#0B1F14]">
        {`${open} of ${total} open`}
        {row.isCustom && (
          <span
            title="Changed from the role"
            className="rounded-full bg-amber-50 px-1.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200"
          >
            Own
          </span>
        )}
      </p>
      <p className="text-xs text-slate-500">{`${edit} can change`}</p>
    </div>
  );
};

const Accounts = () => {
  const session = useSession();
  const dispatch = useDispatch();
  const { data, error, load } = useData("/accounts");
  const catalog = useData("/accounts/catalog");
  const safety = useData("/accounts/settings");
  const log = useData("/accounts/log");
  const { totalFaculty } = useSelector((state) => state?.facultyList);
  const { data: teachers } = useSelector((state) => state?.teachersList);
  const [editing, setEditing] = useState(null); // {} for a new account
  const [role, setRole] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    getFaculty(dispatch);
    getTeacherslist(dispatch);
  }, [dispatch]);

  const loadAccounts = load;
  const loadSafety = safety.load;
  const loadLog = log.load;
  const reload = useCallback(() => {
    loadAccounts();
    loadSafety();
    loadLog();
  }, [loadAccounts, loadSafety, loadLog]);
  const closeEditor = useCallback(() => setEditing(null), []);

  const handleDelete = async ({ name, _id }) => {
    if (await remove(`the account of ${name}`, `/accounts/${_id}`)) reload();
  };
  const unlock = async ({ email }) => {
    if (await send("put", "/accounts/unlock", { email })) reload();
  };

  const all = data || [];
  const total = catalog.data?.areas?.length || 15;
  const countOf = (type) => all.filter((item) => item.role === type).length;
  const closed = all.filter((item) => !item.isActive).length;
  // How many functions a role opens before any change.
  const startOf = (type) =>
    Object.values(defaultsOf(catalog.data, type)).filter(
      (level) => level !== "none"
    ).length;
  const locked = all.filter(isLocked).length;
  const text = query.trim().toLowerCase();
  const rows = all
    .filter(
      (item) =>
        (role === "all" || item.role === role) &&
        (!text ||
          `${item.name} ${item.email} ${item.department || ""}`
            .toLowerCase()
            .includes(text))
    )
    .map((item, i) => ({ ...item, id: i + 1 }));

  const columns = [
    {
      field: "name",
      headerName: "Person",
      flex: 1.4,
      minWidth: 210,
      renderCell: ({ row }) => (
        <div className="flex h-full items-center gap-3">
          <span
            aria-hidden="true"
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${
              (ROLE_INFO[row.role] || ROLE_INFO.teacher).tone
            }`}
          >
            {row.name?.charAt(0)?.toUpperCase() || "?"}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="flex items-center gap-2 truncate font-semibold text-[#0B1F14]">
              {row.name}
              {row._id === session._id && (
                <span className="rounded-full bg-[#9BE15D]/40 px-1.5 text-[10px] font-bold text-[#0B1F14]">
                  You
                </span>
              )}
            </p>
            <p className="truncate text-xs text-slate-500">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      field: "role",
      headerName: "Role",
      width: 100,
      renderCell: ({ row }) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
            ROLE_INFO[row.role]?.chip || "bg-slate-100"
          }`}
        >
          {ROLE_NAMES[row.role] || row.role}
        </span>
      ),
    },
    {
      field: "department",
      headerName: "Department",
      flex: 0.8,
      minWidth: 100,
      renderCell: ({ row }) => (
        <span title={row.department || ""} className="text-slate-700">
          {row.department ? (
            facultyShort(row.department)
          ) : (
            <span className="text-slate-400">Every one</span>
          )}
        </span>
      ),
    },
    {
      field: "permissions",
      headerName: "Functions",
      width: 145,
      sortable: false,
      renderCell: ({ row }) => (
        <div className="flex h-full items-center">
          <Functions row={row} total={total} />
        </div>
      ),
    },
    {
      field: "isActive",
      headerName: "Status",
      width: 145,
      renderCell: ({ row }) => <Status row={row} />,
    },
    {
      field: "lastLoginAt",
      headerName: "Last login",
      width: 105,
      renderCell: ({ row }) =>
        row.lastLoginAt ? (
          <span title={dateTime(row.lastLoginAt)} className="text-slate-700">
            {fromNow(row.lastLoginAt)}
          </span>
        ) : (
          <span className="text-slate-400">Never</span>
        ),
    },
    {
      field: "action",
      headerName: "Actions",
      sortable: false,
      width: 135,
      renderCell: ({ row }) => (
        <div className="flex h-full items-center gap-1">
          {isLocked(row) && (
            <button
              type="button"
              title="Unlock"
              aria-label={`Unlock ${row.name}`}
              onClick={() => unlock(row)}
              className="grid h-9 w-9 place-items-center rounded-full text-amber-700 transition hover:bg-amber-50"
            >
              <LuUnlock size={16} aria-hidden="true" />
            </button>
          )}
          <RowActions
            className=""
            onEdit={() => setEditing(row)}
            onDelete={
              row._id === session._id ? undefined : () => handleDelete(row)
            }
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHead
        title="Dashboard accounts"
        note="Who can log in, what each person can do, and how logins stay safe."
        chips={[
          { label: plural(all.length, "account"), Icon: LuUserCog },
          ...(closed
            ? [{ label: `${closed} can't log in`, Icon: LuShieldCheck }]
            : []),
          ...(locked ? [{ label: `${locked} locked`, Icon: LuLock }] : []),
        ]}
      >
        <button
          type="button"
          title="Add"
          onClick={() => setEditing({})}
          className={BTN_DARK}
        >
          <LuUserPlus size={16} aria-hidden="true" />
          Add account
        </button>
      </PageHead>

      <div className="grid gap-3 md:grid-cols-3">
        {Object.entries(ROLE_INFO).map(([key, info]) => (
          <button
            key={key}
            type="button"
            aria-pressed={role === key}
            onClick={() => setRole(role === key ? "all" : key)}
            className={`${PANEL} flex items-start gap-4 p-5 text-left transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30 ${
              role === key ? "ring-2 ring-[#17603D]" : ""
            }`}
          >
            <span
              aria-hidden="true"
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${info.tone}`}
            >
              <info.Icon size={20} />
            </span>
            <span className="min-w-0">
              <span className="flex items-baseline gap-2">
                <span className="font-bold text-[#0B1F14]">
                  {ROLE_NAMES[key]}
                </span>
                <span className="text-2xl font-bold leading-none text-[#0B1F14]">
                  {countOf(key)}
                </span>
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                {typeof info.can === "function"
                  ? info.can(startOf(key))
                  : info.can}
              </span>
            </span>
          </button>
        ))}
      </div>

      <section aria-label="Account list" className={`${PANEL} overflow-hidden`}>
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 sm:px-5">
          <Segments
            label="Role"
            items={[
              { key: "all", label: "All", count: all.length },
              { key: "admin", label: "Admins", count: countOf("admin") },
              { key: "staff", label: "Staff", count: countOf("staff") },
              { key: "teacher", label: "Teachers", count: countOf("teacher") },
            ]}
            value={role}
            onChange={setRole}
          />
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search name, email or department"
            className="flex-1 sm:max-w-xs"
          />
        </div>
        {error && <p className="px-5 pt-3 text-sm text-red-700">{error}</p>}
        <div className="p-3">
          <DataGrid
            autoHeight
            loading={!data && !error}
            rows={rows}
            columns={columns}
            rowHeight={62}
            sx={GRID_SX}
            initialState={{
              pagination: { paginationModel: { page: 0, pageSize: 10 } },
            }}
            pageSizeOptions={[5, 10, 25]}
            rowSelection={false}
            disableColumnMenu
          />
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <LoginSafety
          data={safety.data}
          error={safety.error}
          onChange={reload}
        />
        <ActivityLog data={log.data} error={log.error} />
      </div>

      {editing && (
        <AccountEditor
          account={editing._id ? editing : null}
          catalog={catalog.data}
          teachers={teachers}
          faculties={totalFaculty}
          myId={session._id}
          onClose={closeEditor}
          onSaved={reload}
        />
      )}
    </div>
  );
};

export default Accounts;
