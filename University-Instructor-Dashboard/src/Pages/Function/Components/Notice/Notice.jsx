/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  LuCalendarClock,
  LuCalendarDays,
  LuClock,
  LuMegaphone,
  LuPlus,
  LuUser,
} from "react-icons/lu";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import RowActions from "../../../../Components/Common/RowActions";
import SearchBox from "../../../../Components/Common/SearchBox";
import Segments from "../../../../Components/Common/Segments";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { RINGS } from "../../../../Components/Home/parts";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import { dateTime, fromNow, toInputTime } from "../../../../helpers/format";
import { remove, send } from "../../../../helpers/send";
import { ACCENT, facultyShort } from "../../../../helpers/students";
import { BTN_DARK, PANEL, SELECT_SM, plural } from "../../../../helpers/ui";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";
import { can } from "../../../../helpers/access";
import Dropdown from "../../../../Components/Common/Dropdown";

const LONG = 260; // longer texts open with "Read more"
const isEvent = (item) => item.kind === "event";
const isComing = (item) =>
  isEvent(item) && item.date && new Date(item.date) >= Date.now();

// An event shows its day on a small calendar; a notice shows a megaphone.
const Tile = ({ item }) => {
  if (!isEvent(item) || !item.date) {
    return (
      <span
        aria-hidden="true"
        className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[#E3F6EB] text-[#0F7A47]"
      >
        <LuMegaphone size={22} />
      </span>
    );
  }
  const time = new Date(item.date);
  const isOver = !isComing(item);
  return (
    <span
      aria-hidden="true"
      className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-center leading-none ${
        isOver
          ? "bg-slate-100 text-slate-400"
          : "bg-[#1F5F99] text-white shadow-[0_10px_22px_-14px_rgba(31,95,153,0.9)]"
      }`}
    >
      <span>
        <span className="block text-[10px] font-semibold uppercase">
          {time.toLocaleDateString("en-US", { month: "short" })}
        </span>
        <span className="mt-0.5 block text-xl font-bold">{time.getDate()}</span>
      </span>
    </span>
  );
};

const Item = ({ item, canChange, onEdit, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const text = item.description || "";
  const isLong = text.length > LONG;
  const event = isEvent(item);
  const coming = isComing(item);
  return (
    <li data-card className={`${PANEL} flex gap-4 p-5`}>
      <Tile item={item} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  event
                    ? "bg-[#E4F0FB] text-[#1F5F99]"
                    : "bg-[#E3F6EB] text-[#0F6B40]"
                }`}
              >
                {event ? "Event" : "Notice"}
              </span>
              <span
                title={item.department || "All departments"}
                className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600"
              >
                {item.department
                  ? facultyShort(item.department)
                  : "All departments"}
              </span>
              {event && !coming && item.date && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-400">
                  Finished
                </span>
              )}
            </p>
            <h3 className="mt-1.5 break-words text-base font-bold text-[#0B1F14]">
              {item.title}
            </h3>
          </div>
          {canChange && (
            <RowActions className="" onEdit={onEdit} onDelete={onDelete} />
          )}
        </div>
        {event && item.date && (
          <p
            className={`mt-1 flex flex-wrap items-center gap-1.5 text-sm font-semibold ${
              coming ? "text-[#1F5F99]" : "text-slate-400"
            }`}
          >
            <LuClock size={14} aria-hidden="true" />
            {dateTime(item.date)}
            <span className="font-normal text-slate-500">
              · {fromNow(item.date)}
            </span>
          </p>
        )}
        {text && (
          <p
            className={`mt-2 max-w-3xl whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700 ${
              isLong && !isOpen ? "line-clamp-4" : ""
            }`}
          >
            {text}
          </p>
        )}
        {isLong && (
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
            className="mt-1 text-sm font-semibold text-[#0F7A47] hover:underline"
          >
            {isOpen ? "Show less" : "Read more"}
          </button>
        )}
        <p className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <LuUser size={12} aria-hidden="true" />
          {item.createdByName || "Dashboard"}
          <span title={dateTime(item.createdAt)}>
            · {fromNow(item.createdAt)}
          </span>
        </p>
      </div>
    </li>
  );
};

const Notice = () => {
  const session = useSession();
  const { role, department } = session;
  const canWrite = can(session, "notices", "edit");
  const dispatch = useDispatch();
  const { data, error, load } = useData("/notices");
  const { totalFaculty } = useSelector((state) => state?.facultyList);
  const [form, setForm] = useState(null); // the notice in the form
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");
  const [forWhom, setForWhom] = useState("");
  const isAdmin = role === "admin";
  // Not admins: only the notices of their own department.
  const canChange = (item) =>
    isAdmin || (canWrite && item.department === department);

  useEffect(() => {
    if (isAdmin) getFaculty(dispatch);
  }, [dispatch, isAdmin]);

  const fields = [
    {
      name: "kind",
      label: "Type",
      type: "select",
      options: [
        { value: "notice", label: "Notice" },
        { value: "event", label: "Event" },
      ],
    },
    { name: "title", label: "Title", maxLength: 150 },
    {
      name: "date",
      label: "Date of the event",
      type: "datetime-local",
      showIf: ({ kind: type }) => type === "event",
    },
    {
      name: "department",
      label: "For",
      type: "select",
      required: false,
      placeholder: "All departments",
      options: totalFaculty?.map((item) => item.facultyName),
      showIf: () => isAdmin,
    },
    {
      name: "description",
      label: "Text",
      type: "textarea",
      maxLength: 3000,
      wide: true,
    },
  ];

  const handleSave = async (values) => {
    const payload = {
      ...values,
      date: values.date ? new Date(values.date).toISOString() : null,
    };
    const isSaved = form._id
      ? await send("put", `/notices/${form._id}`, payload)
      : await send("post", "/notices", payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async (item) => {
    if (await remove(`"${item.title}"`, `/notices/${item._id}`)) load();
  };

  const all = data || [];
  const coming = all
    .filter(isComing)
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  const next = coming[0];
  const text = query.trim().toLowerCase();
  const departments = [
    ...new Set(all.map((item) => item.department).filter(Boolean)),
  ];
  const shown = all.filter(
    (item) =>
      (kind === "all" ||
        (kind === "coming" ? isComing(item) : item.kind === kind)) &&
      (!forWhom ||
        (forWhom === "all" ? !item.department : item.department === forWhom)) &&
      (!text ||
        `${item.title} ${item.description}`.toLowerCase().includes(text))
  );
  const tabs = [
    { key: "all", label: "All", count: all.length },
    {
      key: "notice",
      label: "Notices",
      count: all.filter((item) => !isEvent(item)).length,
    },
    { key: "event", label: "Events", count: all.filter(isEvent).length },
    { key: "coming", label: "Coming up", count: coming.length },
  ];

  return (
    <div className="space-y-5">
      <PageHead
        title="Notices & events"
        note="What you post here shows in the student app at once, with a live notification."
        chips={[
          {
            label: plural(
              all.filter((item) => !isEvent(item)).length,
              "notice"
            ),
            Icon: LuMegaphone,
          },
          {
            label: plural(all.filter(isEvent).length, "event"),
            Icon: LuCalendarDays,
          },
          { label: `${coming.length} coming up`, Icon: LuCalendarClock },
        ]}
      >
        {canWrite && (
          <button
            type="button"
            title="Add"
            onClick={() => setForm({ kind: "notice" })}
            className={BTN_DARK}
          >
            <LuPlus size={16} aria-hidden="true" />
            Add notice or event
          </button>
        )}
      </PageHead>

      {next && (
        <section
          aria-label="Next event"
          className={`${ACCENT} relative overflow-hidden p-6`}
        >
          <div className={RINGS} />
          <div className="relative flex flex-wrap items-center gap-6">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-[22px] bg-white/10 text-center ring-1 ring-white/20">
              <span>
                <span className="block text-xs font-semibold uppercase text-white/75">
                  {new Date(next.date).toLocaleDateString("en-US", {
                    month: "short",
                  })}
                </span>
                <span className="block text-4xl font-bold leading-none">
                  {new Date(next.date).getDate()}
                </span>
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#9BE15D]">
                <LuCalendarClock size={14} aria-hidden="true" />
                Next event · {fromNow(next.date)}
              </p>
              <p className="mt-1 break-words text-2xl font-bold tracking-tight">
                {next.title}
              </p>
              <p className="mt-1 text-sm text-white/80">
                {dateTime(next.date)} · {next.department || "All departments"}
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Segments label="Show" items={tabs} value={kind} onChange={setKind} />
        <SearchBox
          value={query}
          onChange={setQuery}
          placeholder="Search notices"
          className="flex-1 sm:max-w-xs"
        />
        {isAdmin && departments.length > 0 && (
          <Dropdown
            aria-label="For"
            value={forWhom}
            onChange={(e) => setForWhom(e.target.value)}
            className={`${SELECT_SM} max-w-[240px]`}
          >
            <option value="">Every audience</option>
            <option value="all">All departments</option>
            {departments.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Dropdown>
        )}
      </div>

      {!shown.length ? (
        <div className={PANEL}>
          <EmptyState
            Icon={LuMegaphone}
            title={
              error ||
              (!data
                ? "Loading..."
                : all.length
                  ? "Nothing matches"
                  : "No notices yet")
            }
            note={
              data && !all.length && canWrite
                ? "Post the first notice. Students get it on their phone at once."
                : ""
            }
          />
        </div>
      ) : (
        <ul className="grid gap-3 2xl:grid-cols-2">
          {shown.map((item) => (
            <Item
              key={item._id}
              item={item}
              canChange={canChange(item)}
              onEdit={() => setForm({ ...item, date: toInputTime(item.date) })}
              onDelete={() => handleDelete(item)}
            />
          ))}
        </ul>
      )}

      {form && (
        <EditModal
          title={form._id ? "Edit" : "Add notice or event"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default Notice;
