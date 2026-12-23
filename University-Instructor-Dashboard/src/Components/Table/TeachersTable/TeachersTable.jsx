/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  LuBookOpen,
  LuFilterX,
  LuGraduationCap,
  LuLandmark,
  LuMail,
  LuPhone,
  LuSearch,
  LuUserPlus,
} from "react-icons/lu";
import TeacherModale from "../../Modal/TeacherModale/TeacherModale";
import EditModal from "../../Modal/EditModal/EditModal";
import RowActions from "../../Common/RowActions";
import PageHead from "../../Common/PageHead";
import EmptyState from "../../Common/EmptyState";
import StudentAvatar from "../../Common/StudentAvatar";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import { getTeacherslist } from "../../../features/Teachers/serviceApi";
import { getCourses } from "../../../features/Courses/serviceApi";
import { remove, send } from "../../../helpers/send";
import { shortDept } from "../../../helpers/students";
import { useSession } from "../../../hooks/useSession";
import { useMyFaculty } from "../../../hooks/useMyFaculty";
import { can } from "../../../helpers/access";
import {
  BTN_DARK,
  BTN_GHOST,
  CHIP_GREEN,
  INPUT,
  PANEL,
  SELECT_SM,
  plural,
} from "../../../helpers/ui";
import Dropdown from "../../Common/Dropdown";

const teacherFields = (faculties) => [
  { name: "name", label: "Name", maxLength: 80 },
  { name: "email", label: "Email", type: "email" },
  {
    name: "position",
    label: "Designation",
    type: "select",
    options: [
      "Lecturer",
      "Assistant Professor",
      "Associate Professor",
      "Professor",
    ],
  },
  {
    name: "department",
    label: "Faculty",
    type: "select",
    options: faculties?.map((item) => item.facultyName),
  },
  { name: "whatsappNumber", label: "What's App Number", type: "number" },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    options: ["Male", "Female"],
  },
  { name: "photoURL", label: "Photo", type: "photo", wide: true, round: true },
];

// The teachers as a directory of cards, with search, view, edit and delete.
const TeachersTable = ({ data, course }) => {
  const [teacher, setTeacher] = useState(null);
  const [editing, setEditing] = useState(null);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("");
  // Not admins: only the teachers of their own department.
  const isAdmin = can(useSession(), "teachers", "edit");
  const myFaculties = useMyFaculty();
  const dispatch = useDispatch();
  useEffect(() => {
    if (isAdmin) getFaculty(dispatch);
  }, [dispatch, isAdmin]);

  const coursesOf = (name) =>
    course?.filter((item) => item?.teacherName === name) || [];
  const openTeacher = (item) => {
    setTeacher(item);
    document.getElementById("my_modal_3").showModal();
  };
  const reload = () => {
    getTeacherslist(dispatch);
    getCourses(dispatch); // the courses hold the name of the teacher
  };
  const handleSave = async (values) => {
    const isSaved = await send("put", `/teachers/${editing._id}`, values);
    if (isSaved) reload();
    return isSaved;
  };
  const handleDelete = async ({ _id, name }) => {
    if (await remove(name, `/teachers/${_id}`)) reload();
  };

  const all = data || [];
  const departments = [...new Set(all.map((item) => item.department))]
    .filter(Boolean)
    .sort();
  const text = query.trim().toLowerCase();
  const shown = all
    .filter(
      (item) =>
        (!department || item.department === department) &&
        (!text ||
          `${item.name} ${item.email} ${item.position}`
            .toLowerCase()
            .includes(text))
    )
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  const teaching = all.filter((item) => coursesOf(item.name).length).length;
  const isFiltered = !!(text || department);

  return (
    <div className="space-y-5">
      <PageHead
        title="Teachers"
        note="Everyone who teaches, the courses they run and how to reach them."
        chips={[
          { label: plural(all.length, "teacher"), Icon: LuGraduationCap },
          { label: `${teaching} teaching now`, Icon: LuBookOpen },
          { label: plural(departments.length, "faculty"), Icon: LuLandmark },
        ]}
      >
        {isAdmin && (
          <Link to="/UI/teacherForm" className={BTN_DARK}>
            <LuUserPlus size={16} aria-hidden="true" />
            Add teacher
          </Link>
        )}
      </PageHead>

      <div className={`${PANEL} flex flex-wrap items-center gap-3 p-3`}>
        <label className="relative min-w-[220px] flex-1">
          <span className="sr-only">Search teachers</span>
          <LuSearch
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or designation"
            className={`${INPUT} h-10 rounded-full ps-10`}
          />
        </label>
        {departments.length > 1 && (
          <label className="flex items-center gap-2 text-sm text-slate-600">
            Faculty
            <Dropdown
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className={`${SELECT_SM} max-w-[240px]`}
            >
              <option value="">All</option>
              {departments.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </Dropdown>
          </label>
        )}
        {isFiltered && (
          <button
            type="button"
            className={`${BTN_GHOST} h-10`}
            onClick={() => {
              setQuery("");
              setDepartment("");
            }}
          >
            <LuFilterX size={16} aria-hidden="true" />
            Clear
          </button>
        )}
      </div>

      {shown.length ? (
        <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(270px,1fr))]">
          {shown.map((item) => {
            const count = coursesOf(item.name).length;
            return (
              <li
                key={item._id}
                data-card
                className={`${PANEL} flex flex-col p-5 transition duration-300 hover:-translate-y-0.5`}
              >
                <div className="flex items-start gap-3">
                  <StudentAvatar
                    student={item}
                    className="h-14 w-14 text-lg ring-4 ring-white"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-bold text-[#0B1F14]">
                      {item.name}
                    </h3>
                    <p className="truncate text-sm text-slate-600">
                      {item.position}
                    </p>
                    <span
                      className={`${CHIP_GREEN} mt-1.5 max-w-full truncate`}
                    >
                      {shortDept(item.department)}
                    </span>
                  </div>
                </div>
                <dl className="mb-4 mt-4 space-y-1.5 text-sm">
                  <div className="flex min-w-0 items-center gap-2 text-slate-600">
                    <dt>
                      <LuMail
                        size={15}
                        aria-label="Email"
                        className="text-slate-400"
                      />
                    </dt>
                    <dd className="min-w-0 truncate">
                      <a
                        href={`mailto:${item.email}`}
                        className="hover:text-[#0F7A47] hover:underline"
                      >
                        {item.email}
                      </a>
                    </dd>
                  </div>
                  {item.whatsappNumber && (
                    <div className="flex items-center gap-2 text-slate-600">
                      <dt>
                        <LuPhone
                          size={15}
                          aria-label="Phone"
                          className="text-slate-400"
                        />
                      </dt>
                      <dd>
                        <a
                          href={`tel:${item.whatsappNumber}`}
                          className="tabular-nums hover:text-[#0F7A47] hover:underline"
                        >
                          {item.whatsappNumber}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => openTeacher(item)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F14]/[0.06] px-3 py-1.5 text-xs font-bold text-[#0B1F14] transition hover:bg-[#0B1F14] hover:text-white"
                  >
                    <LuBookOpen size={14} aria-hidden="true" />
                    {count} {count === 1 ? "course" : "courses"}
                  </button>
                  <RowActions
                    className=""
                    onView={() => openTeacher(item)}
                    onEdit={isAdmin ? () => setEditing(item) : undefined}
                    onDelete={isAdmin ? () => handleDelete(item) : undefined}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className={PANEL}>
          <EmptyState
            Icon={LuGraduationCap}
            title={isFiltered ? "No teacher matches" : "No teachers yet"}
            note={
              isFiltered
                ? "Try another name, or clear the search."
                : isAdmin
                  ? "Add the first teacher, then give them courses."
                  : "Teachers show here once they are added."
            }
          >
            {!isFiltered && isAdmin && (
              <Link to="/UI/teacherForm" className={BTN_DARK}>
                <LuUserPlus size={16} aria-hidden="true" />
                Add teacher
              </Link>
            )}
          </EmptyState>
        </div>
      )}

      <TeacherModale teacher={teacher} courses={coursesOf(teacher?.name)} />
      {editing && (
        <EditModal
          title="Edit teacher"
          fields={teacherFields(myFaculties)}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default TeachersTable;
