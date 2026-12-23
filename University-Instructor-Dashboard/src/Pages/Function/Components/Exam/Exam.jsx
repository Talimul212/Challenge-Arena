/* eslint-disable react/prop-types */
import { useState } from "react";
import {
  LuCalendarCheck,
  LuCalendarPlus,
  LuClipboardList,
  LuHourglass,
} from "react-icons/lu";
import DepartmentList from "../../../../Components/Common/DepartmentList";
import PageHead from "../../../../Components/Common/PageHead";
import EmptyState from "../../../../Components/Common/EmptyState";
import RowActions from "../../../../Components/Common/RowActions";
import ExamRows from "../../../../Components/Form/RoutineForm/ExamRows";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { isoDate, showDate, today } from "../../../../helpers/routine";
import { remove, send } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useDepartment } from "../../../../hooks/useDepartment";
import { RINGS } from "../../../../Components/Home/parts";
import { ACCENT } from "../../../../helpers/students";
import { BTN_DARK, PANEL } from "../../../../helpers/ui";

// Whole days from today to an exam day ("2026-12-20").
const daysTo = (date) =>
  Math.round(
    (new Date(`${isoDate(date)}T00:00`) - new Date(`${today()}T00:00`)) / 864e5
  );
const whenText = (days) =>
  days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;

// The date as a small calendar tile.
const DateTile = ({ date, isOver }) => {
  const time = new Date(`${isoDate(date)}T00:00`);
  const isDate = !isNaN(time);
  return (
    <div
      aria-hidden="true"
      className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-center leading-none ${
        isOver
          ? "bg-slate-100 text-slate-400"
          : "bg-[#17603D] text-white shadow-[0_10px_22px_-14px_rgba(23,96,61,0.9)]"
      }`}
    >
      <span>
        <span className="block text-[11px] font-semibold uppercase">
          {isDate ? time.toLocaleDateString("en-US", { month: "short" }) : ""}
        </span>
        <span className="mt-0.5 block text-2xl font-bold">
          {isDate ? time.getDate() : "?"}
        </span>
      </span>
    </div>
  );
};

const Exam = () => {
  const { data, error, load } = useData("/examSchedules");
  const {
    names,
    name,
    isOld,
    select,
    canChange,
    faculties,
    routines,
    coursesOf,
  } = useDepartment(data, "exams");
  const [form, setForm] = useState(null); // the exam day in the form

  // The coming exams first, then the finished ones.
  const isOver = (item) => isoDate(item.date) < today();
  const exams = routines
    ?.slice()
    .sort(
      (a, b) =>
        isOver(a) - isOver(b) || isoDate(a.date).localeCompare(isoDate(b.date))
    );
  const coming = exams?.filter((item) => !isOver(item)) || [];
  const finished = exams?.filter(isOver) || [];
  const next = coming[0];

  const fields = [
    {
      name: "department",
      label: "Department",
      type: "select",
      options: faculties?.map((item) => item.facultyName),
      showIf: () => isOld,
    },
    { name: "date", label: "Date", type: "date" },
    {
      name: "courses",
      label: "Exams",
      render: ({ value, onChange, values }) => (
        <ExamRows
          value={value}
          onChange={onChange}
          courses={coursesOf(values.department || name)}
        />
      ),
    },
  ];

  const handleSave = async (values) => {
    const payload = { department: name, ...values };
    const isSaved = form._id
      ? await send("put", `/examSchedules/${form._id}`, payload)
      : await send("post", "/examSchedules", payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async ({ _id, date }) => {
    const label = `the exams of ${showDate(date)}`;
    if (await remove(label, `/examSchedules/${_id}`)) load();
  };

  const renderDay = (item) => {
    const over = isOver(item);
    const days = daysTo(item.date);
    return (
      <li
        key={item._id}
        data-card
        className={`${PANEL} flex items-start gap-4 p-4 ${over ? "opacity-80" : ""}`}
      >
        <DateTile date={item.date} isOver={over} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#0B1F14]">
            {showDate(item.date)} · {item.day}
            {!over && (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  days <= 1
                    ? "bg-amber-100 text-amber-800"
                    : "bg-[#E3F6EB] text-[#0F6B40]"
                }`}
              >
                {whenText(days)}
              </span>
            )}
          </p>
          <ul className="mt-2 space-y-1.5">
            {item.courses.map((course) => (
              <li
                key={course._id}
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <span className="font-semibold text-slate-800">
                  {course.courseCode} - {course.courseName}
                </span>
                {course.semester.map((semester) => (
                  <span
                    key={semester}
                    className="rounded-full bg-[#E4F0FB] px-2 py-0.5 text-[11px] font-bold text-[#1F5F99]"
                  >
                    {semester}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
        {canChange && (
          <RowActions
            className=""
            onEdit={() => setForm({ ...item, date: isoDate(item.date) })}
            onDelete={() => handleDelete(item)}
          />
        )}
      </li>
    );
  };

  return (
    <div className="space-y-5">
      <PageHead
        title="Exam schedules"
        note="Exam days of each faculty. Students only see the exams of their own semester."
        chips={[
          { label: `${coming.length} coming up`, Icon: LuCalendarCheck },
          { label: `${finished.length} finished`, Icon: LuClipboardList },
        ]}
      >
        {canChange && name && !isOld && (
          <button
            type="button"
            title="Add"
            onClick={() =>
              setForm({
                courses: [{ courseCode: "", courseName: "", semester: [] }],
              })
            }
            className={BTN_DARK}
          >
            <LuCalendarPlus size={16} aria-hidden="true" />
            Add exam day
          </button>
        )}
      </PageHead>

      <DepartmentList names={names} selected={name} onSelect={select} />

      {next && (
        <section
          aria-label="Next exam"
          className={`${ACCENT} relative overflow-hidden p-6`}
        >
          <div className={RINGS} />
          <div className="relative flex flex-wrap items-center gap-6">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-[22px] bg-white/10 text-center ring-1 ring-white/20">
              <span>
                <span className="block text-4xl font-bold leading-none">
                  {daysTo(next.date)}
                </span>
                <span className="mt-1 block text-xs text-white/75">
                  {daysTo(next.date) === 1 ? "day left" : "days left"}
                </span>
              </span>
            </div>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[#9BE15D]">
                <LuHourglass size={14} aria-hidden="true" />
                Next exam · {whenText(daysTo(next.date))}
              </p>
              <p className="mt-1 text-2xl font-bold tracking-tight">
                {showDate(next.date)}, {next.day}
              </p>
              <p className="mt-1 text-sm text-white/80">
                {next.courses
                  .map((course) => `${course.courseCode} ${course.courseName}`)
                  .join(" · ")}
              </p>
            </div>
          </div>
        </section>
      )}

      {!exams?.length && (
        <div className={PANEL}>
          <EmptyState
            Icon={LuCalendarCheck}
            title={error || (data ? "No exam routine yet" : "Loading...")}
            note={
              data && !error && canChange && !isOld
                ? "Add the first exam day with the Add exam day button."
                : ""
            }
          />
        </div>
      )}

      {coming.length > 0 && (
        <section aria-labelledby="h-coming-exams">
          <h2
            id="h-coming-exams"
            className="mb-3 px-1 text-sm font-bold text-[#0B1F14]"
          >
            Coming up
          </h2>
          <ul className="grid gap-3 lg:grid-cols-2">{coming.map(renderDay)}</ul>
        </section>
      )}
      {finished.length > 0 && (
        <section aria-labelledby="h-finished-exams">
          <h2
            id="h-finished-exams"
            className="mb-3 px-1 text-sm font-bold text-slate-500"
          >
            Already finished
          </h2>
          <ul className="grid gap-3 lg:grid-cols-2">
            {finished.map(renderDay)}
          </ul>
        </section>
      )}

      {form && (
        <EditModal
          title={form._id ? "Edit exam routine" : "Add exam routine"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default Exam;
