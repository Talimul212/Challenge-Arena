import { useState } from "react";
import {
  LuCalendarClock,
  LuCalendarPlus,
  LuClock,
  LuLayers,
  LuUser,
} from "react-icons/lu";
import DepartmentList from "../../../../Components/Common/DepartmentList";
import PageHead from "../../../../Components/Common/PageHead";
import EmptyState from "../../../../Components/Common/EmptyState";
import RowActions from "../../../../Components/Common/RowActions";
import ClassRows from "../../../../Components/Form/RoutineForm/ClassRows";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { DAYS, readTimes } from "../../../../helpers/routine";
import { sameName } from "../../../../helpers/sameName";
import { remove, send } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useDepartment } from "../../../../hooks/useDepartment";
import {
  BTN_DARK,
  CHIP_GREEN,
  PANEL,
  TAB_OFF,
  TAB_ON,
  plural,
} from "../../../../helpers/ui";

const EMPTY_CLASS = { start: "", end: "", courseName: "", instructor: "" };
const TODAY = new Date().toLocaleDateString("en-US", { weekday: "long" });

const Classes = () => {
  const { data, error, load } = useData("/classes");
  const {
    names,
    name,
    isOld,
    select,
    canChange,
    faculties,
    batches,
    routines,
    coursesOf,
    teachersOf,
  } = useDepartment(data, "classes");
  const [form, setForm] = useState(null); // the routine in the form
  const [day, setDay] = useState("All");

  const departmentOf = (values) => values.department || name;
  const fields = [
    {
      name: "department",
      label: "Department",
      type: "select",
      options: faculties?.map((item) => item.facultyName),
      resets: ["batch"],
      showIf: () => isOld,
    },
    {
      name: "batch",
      label: "Batch",
      type: "select",
      options: (values) =>
        faculties?.find((item) => item.facultyName === departmentOf(values))
          ?.batchlist,
    },
    { name: "day", label: "Day", type: "select", options: DAYS },
    {
      name: "courses",
      label: "Classes",
      render: ({ value, onChange, values }) => (
        <ClassRows
          value={value}
          onChange={onChange}
          courses={coursesOf(departmentOf(values)).filter((course) =>
            course.batch?.some((batch) => sameName(batch, values.batch))
          )}
          teachers={teachersOf(departmentOf(values))}
        />
      ),
    },
  ];

  const handleEdit = (item) =>
    setForm({
      ...item,
      // The batch name of an old routine has to be selected again.
      batch: isOld ? undefined : item.batch,
      courses: item.courses.map((course) => ({
        ...readTimes(course),
        courseName: course.courseName,
        instructor: course.instructor,
      })),
    });
  const handleSave = async (values) => {
    const payload = { department: name, ...values };
    const isSaved = form._id
      ? await send("put", `/classes/${form._id}`, payload)
      : await send("post", "/classes", payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async ({ _id, day: dayName, batch }) => {
    if (await remove(`${dayName} of ${batch}`, `/classes/${_id}`)) load();
  };

  const groups = [
    ...new Set([
      ...(batches || []),
      ...(routines?.map((item) => item.batch) || []),
    ]),
  ];
  const all = routines || [];
  const classCount = all.reduce((sum, item) => sum + item.courses.length, 0);
  const daysOn = (dayName) => all.filter((item) => item.day === dayName).length;
  const canAdd = canChange && name && !isOld;

  return (
    <div className="space-y-5">
      <PageHead
        title="Class routine"
        note="The weekly classes of every batch. Students see today's classes on their home screen."
        chips={[
          { label: plural(groups.length, "batch"), Icon: LuLayers },
          { label: plural(all.length, "class day"), Icon: LuCalendarClock },
          { label: `${plural(classCount, "class")} a week`, Icon: LuClock },
        ]}
      >
        {canAdd && (
          <button
            type="button"
            title="Add"
            onClick={() => setForm({ courses: [EMPTY_CLASS] })}
            className={BTN_DARK}
          >
            <LuCalendarPlus size={16} aria-hidden="true" />
            Add routine
          </button>
        )}
      </PageHead>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DepartmentList names={names} selected={name} onSelect={select} />
        <div
          role="group"
          aria-label="Show a day"
          className="-mx-1 flex gap-1 overflow-x-auto rounded-full bg-white p-1 px-1 ring-1 ring-slate-200/70"
        >
          {["All", ...DAYS].map((dayName) => (
            <button
              key={dayName}
              type="button"
              aria-pressed={day === dayName}
              onClick={() => setDay(dayName)}
              className={`${day === dayName ? TAB_ON : TAB_OFF} relative h-8 px-3 ring-0`}
            >
              {dayName === "All" ? "All days" : dayName.slice(0, 3)}
              {dayName !== "All" && daysOn(dayName) > 0 && (
                <span
                  aria-label={`${daysOn(dayName)} batches`}
                  className={`ms-1 rounded-full px-1.5 text-[10px] font-bold ${
                    day === dayName
                      ? "bg-[#9BE15D] text-[#0B1F14]"
                      : "bg-[#E3F6EB] text-[#0F6B40]"
                  }`}
                >
                  {daysOn(dayName)}
                </span>
              )}
              {dayName === TODAY && (
                <span className="absolute right-1 top-0.5 h-1.5 w-1.5 rounded-full bg-[#00bf63]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {(!data || !groups.length) && (
        <div className={PANEL}>
          <EmptyState
            Icon={LuCalendarClock}
            title={error || (data ? "No batches yet" : "Loading...")}
            note={
              data && !error ? "Add batches on the Batches page first." : ""
            }
          />
        </div>
      )}

      {data && groups.length > 0 && (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {groups.map((batch) => {
            const days = all
              .filter((item) => item.batch === batch)
              .filter((item) => day === "All" || item.day === day)
              .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));
            const total = all.filter((item) => item.batch === batch);
            return (
              <section
                key={batch}
                data-card
                aria-label={batch}
                className={`${PANEL} p-5`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="min-w-0 truncate text-[15px] font-bold text-[#0B1F14]">
                    {batch}
                  </h3>
                  <span className={`${CHIP_GREEN} shrink-0`}>
                    {total.length} {total.length === 1 ? "day" : "days"}
                  </span>
                </div>
                {!total.length && (
                  <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">
                    No class routine yet
                  </p>
                )}
                {total.length > 0 && !days.length && (
                  <p className="mt-4 rounded-2xl bg-slate-50 px-4 py-4 text-center text-sm text-slate-500">
                    No class on {day}. A free day 🌿
                  </p>
                )}
                <ul className="mt-3 space-y-2">
                  {days.map((item) => (
                    <li
                      key={item._id}
                      className={`rounded-2xl p-3 ring-1 ${
                        item.day === TODAY
                          ? "bg-[#F1FAF4] ring-[#00bf63]/40"
                          : "bg-white ring-slate-200/70"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-sm font-bold text-[#0B1F14]">
                          {item.day}
                          {item.day === TODAY && (
                            <span className="rounded-full bg-[#00bf63] px-2 py-0.5 text-[10px] font-bold text-white">
                              Today
                            </span>
                          )}
                        </p>
                        {canChange && (
                          <RowActions
                            className=""
                            onEdit={() => handleEdit(item)}
                            onDelete={() => handleDelete(item)}
                          />
                        )}
                      </div>
                      <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                        {item.courses.map((course) => (
                          <div
                            key={course._id}
                            className="min-w-[160px] shrink-0 rounded-xl border-l-4 border-[#13A86F] bg-[#F7FAF8] px-3 py-2"
                          >
                            <p className="flex items-center gap-1 text-xs font-bold text-[#0F7A47]">
                              <LuClock size={12} aria-hidden="true" />
                              {course.period}
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-[#0B1F14]">
                              {course.courseName}
                            </p>
                            <p className="flex items-center gap-1 text-xs text-slate-500">
                              <LuUser size={11} aria-hidden="true" />
                              {course.instructor}
                            </p>
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {form && (
        <EditModal
          title={form._id ? "Edit class routine" : "Add class routine"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
          wide
        />
      )}
    </div>
  );
};

export default Classes;
