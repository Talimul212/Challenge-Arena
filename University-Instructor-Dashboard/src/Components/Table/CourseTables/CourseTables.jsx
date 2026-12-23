/* eslint-disable react/prop-types */
import { DataGrid } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuBookMarked, LuBookOpen, LuSearch } from "react-icons/lu";
import CoursesModal from "../../Modal/CoursesModal/CoursesModal";
import EditModal from "../../Modal/EditModal/EditModal";
import MarksModal from "../../Modal/MarksModal/MarksModal";
import RowActions from "../../Common/RowActions";
import EmptyState from "../../Common/EmptyState";
import { getCourses } from "../../../features/Courses/serviceApi";
import { getTeacherslist } from "../../../features/Teachers/serviceApi";
import { sameName } from "../../../helpers/sameName";
import { remove, send } from "../../../helpers/send";
import { useSession } from "../../../hooks/useSession";
import { useMyFaculty } from "../../../hooks/useMyFaculty";
import { can } from "../../../helpers/access";
import {
  CHIP,
  GRID_SX,
  INPUT,
  PANEL,
  TAB_OFF,
  TAB_ON,
  plural,
} from "../../../helpers/ui";

const HOURS = {
  name: "hours",
  label: "Hours",
  type: "number",
  min: 1,
  max: 500,
};
const BOOKS = { name: "relatedBooks", label: "Related Books", type: "books" };
const TYPES = ["All", "Theory", "Lab"];

// A teacher can change only the hours and the books.
const courseFields = (role, faculties, teachers) =>
  role === "teacher"
    ? [HOURS, BOOKS]
    : [
        { name: "courseName", label: "Course Name" },
        { name: "courseCode", label: "Course Code" },
        {
          name: "credits",
          label: "Credits",
          type: "number",
          min: 0.5,
          max: 20,
        },
        HOURS,
        {
          name: "type",
          label: "Course Type",
          type: "select",
          options: ["Theory", "Lab"],
        },
        {
          name: "department",
          label: "Department",
          type: "select",
          options: faculties?.map((item) => item.facultyName),
          resets: ["batch", "teacherName"],
        },
        {
          name: "teacherName",
          label: "Course Teacher",
          type: "select",
          options: ({ department }) =>
            teachers
              ?.filter((item) => item.department === department)
              .map((item) => item.name),
        },
        {
          name: "batch",
          label: "Batch",
          type: "checks",
          options: ({ department }) =>
            faculties?.find((item) => item.facultyName === department)
              ?.batchlist,
        },
        BOOKS,
      ];

const TYPE_CHIP = {
  Theory: "bg-[#E3F6EB] text-[#0F6B40]",
  Lab: "bg-[#E4F0FB] text-[#1F5F99]",
};

// The courses of one faculty, with search, view, marks, edit and delete.
const CourseTables = ({ data, type, faculty }) => {
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const [marking, setMarking] = useState(null); // the course with open marks
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("All");
  const session = useSession();
  const { role } = session;
  // Not admins: only their own department.
  const faculties = useMyFaculty();
  const canEdit = can(session, "courses", "edit");
  const canAdd = canEdit && role !== "teacher";
  const canMark = can(session, "marks");
  const { data: teachers } = useSelector((state) => state?.teachersList);
  const dispatch = useDispatch();
  useEffect(() => {
    if (canAdd) getTeacherslist(dispatch);
  }, [dispatch, canAdd]);

  const openView = (course) => {
    setViewing(course);
    document.getElementById("my_modal_4").showModal();
  };
  const openEdit = (course) => {
    const batchlist = faculties?.find(
      (item) => item.facultyName === course.department
    )?.batchlist;
    setEditing({
      ...course,
      // Old courses write the batch a little differently.
      batch: course.batch?.map(
        (name) => batchlist?.find((item) => sameName(item, name)) || name
      ),
      relatedBooks: course.relatedBooks?.map(({ title, author }) => ({
        title,
        author,
      })),
    });
  };
  const handleSave = async (values) => {
    const isSaved = await send("put", `/courses/${editing._id}`, values);
    if (isSaved) getCourses(dispatch);
    return isSaved;
  };
  const handleDelete = async ({ _id, courseName, courseCode }) => {
    const name = `${courseName} (${courseCode})`;
    if (await remove(name, `/courses/${_id}`)) getCourses(dispatch);
  };

  const all = data?.filter((item) => item.department === type) || [];
  const text = query.trim().toLowerCase();
  const shown = all.filter(
    (item) =>
      (kind === "All" || item.type === kind) &&
      (!text ||
        `${item.courseName} ${item.courseCode} ${item.teacherName}`
          .toLowerCase()
          .includes(text))
  );
  const credits = all.reduce(
    (sum, item) => sum + (Number(item.credits) || 0),
    0
  );
  const labs = all.filter((item) => item.type === "Lab").length;

  const columns = [
    {
      field: "courseName",
      headerName: "Course",
      flex: 1.6,
      minWidth: 180,
      renderCell: ({ row }) => (
        <div className="flex h-full min-w-0 flex-col justify-center leading-tight">
          <p className="truncate font-semibold text-[#0B1F14]">
            {row.courseName}
          </p>
          <p className="truncate text-xs font-semibold text-slate-500">
            {row.courseCode}
          </p>
        </div>
      ),
    },
    { field: "credits", headerName: "Credits", width: 76 },
    { field: "hours", headerName: "Hours", width: 72 },
    {
      field: "type",
      headerName: "Type",
      width: 88,
      renderCell: ({ value }) => (
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-bold ${
            TYPE_CHIP[value] || "bg-slate-100 text-slate-600"
          }`}
        >
          {value}
        </span>
      ),
    },
    {
      field: "batch",
      headerName: "Batch",
      flex: 1,
      minWidth: 130,
      sortable: false,
      renderCell: ({ value = [] }) => (
        <div
          className="flex h-full min-w-0 items-center gap-1"
          title={value.join(", ")}
        >
          {value.slice(0, 1).map((name) => (
            <span
              key={name}
              className="truncate rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700"
            >
              {name}
            </span>
          ))}
          {value.length > 1 && (
            <span className="shrink-0 rounded-full bg-[#17603D] px-2 py-0.5 text-xs font-bold text-white">
              +{value.length - 1}
            </span>
          )}
        </div>
      ),
    },
    {
      field: "teacherName",
      headerName: "Teacher",
      flex: 1,
      minWidth: 130,
      renderCell: ({ value }) => (
        <div className="flex h-full min-w-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#E7F8EF] text-xs font-bold text-[#0F7A47]"
          >
            {value?.charAt(0)?.toUpperCase() || "?"}
          </span>
          <span className="truncate">{value}</span>
        </div>
      ),
    },
    {
      field: "relatedBooks",
      headerName: "Books",
      width: 96,
      sortable: false,
      renderCell: ({ row }) => (
        <button
          type="button"
          onClick={() => openView(row)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F14]/[0.06] px-2.5 py-1 text-xs font-bold text-[#0B1F14] transition hover:bg-[#0B1F14] hover:text-white"
        >
          <LuBookMarked size={13} aria-hidden="true" />
          {row.relatedBooks?.length || 0}
        </button>
      ),
    },
    {
      field: "action",
      headerName: "Actions",
      width: 166,
      sortable: false,
      renderCell: ({ row }) => (
        <RowActions
          onView={() => openView(row)}
          onMarks={canMark ? () => setMarking(row) : undefined}
          onEdit={canEdit ? () => openEdit(row) : undefined}
          onDelete={canAdd ? () => handleDelete(row) : undefined}
        />
      ),
    },
  ];

  return (
    <>
      <section
        aria-labelledby="h-course-list"
        className={`${PANEL} p-4 sm:p-5`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2
              id="h-course-list"
              className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
            >
              {type || "Courses"}
            </h2>
            <div className="mt-2 flex flex-wrap gap-2">
              <span className={CHIP}>{plural(all.length, "course")}</span>
              <span className={CHIP}>{plural(credits, "credit")}</span>
              <span className={CHIP}>
                {all.length - labs} theory · {labs} lab
              </span>
              {faculty?.batchlist?.length > 0 && (
                <span className={CHIP}>{faculty.batchlist.length} batches</span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Course type"
              className="flex gap-1 rounded-full bg-[#EFF4F1] p-1"
            >
              {TYPES.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={kind === name}
                  onClick={() => setKind(name)}
                  className={`${kind === name ? TAB_ON : TAB_OFF} h-8 px-3`}
                >
                  {name}
                </button>
              ))}
            </div>
            <label className="relative w-full sm:w-64">
              <span className="sr-only">Search courses</span>
              <LuSearch
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Name, code or teacher"
                className={`${INPUT} h-10 rounded-full ps-10`}
              />
            </label>
          </div>
        </div>

        <div className="mt-4">
          {all.length ? (
            <DataGrid
              autoHeight
              rowHeight={62}
              rows={shown.map((item) => ({ ...item, id: item._id }))}
              columns={columns}
              sx={GRID_SX}
              initialState={{
                pagination: { paginationModel: { page: 0, pageSize: 10 } },
              }}
              pageSizeOptions={[10, 25, 50]}
              rowSelection={false}
              disableColumnMenu
              localeText={{ noRowsLabel: "No course matches." }}
            />
          ) : (
            <EmptyState
              Icon={LuBookOpen}
              title="No courses here yet"
              note={
                canAdd
                  ? "Add the first course of this faculty with the Add course button."
                  : "Courses show here once they are added."
              }
            />
          )}
        </div>
      </section>

      <CoursesModal course={viewing} />
      {marking && (
        <MarksModal course={marking} onClose={() => setMarking(null)} />
      )}
      {editing && (
        <EditModal
          title="Edit course"
          fields={courseFields(role, faculties, teachers)}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
};

export default CourseTables;
