/* eslint-disable react/prop-types */
import { LuBookOpen, LuX } from "react-icons/lu";
import StudentAvatar from "../../Common/StudentAvatar";
import { CHIP_GREEN } from "../../../helpers/ui";

const Info = ({ label, children }) => (
  <div className="rounded-2xl bg-[#F1F6F3] px-4 py-3">
    <dt className="text-[11px] font-semibold text-slate-500">{label}</dt>
    <dd className="mt-0.5 break-words text-sm font-semibold text-[#0B1F14]">
      {children || "–"}
    </dd>
  </div>
);

// One teacher's details and the courses they run. Opened with showModal().
const TeacherModale = ({ teacher, courses = [] }) => (
  <dialog
    id="my_modal_3"
    className="modal bg-[#0B1F14]/40"
    aria-labelledby="h-teacher"
  >
    <div className="modal-box max-w-2xl rounded-[28px] bg-white p-0 shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] ring-1 ring-slate-100">
      <form method="dialog">
        <button
          title="Close"
          aria-label="Close"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white"
        >
          <LuX size={18} aria-hidden="true" />
        </button>
      </form>
      <div className="flex items-center gap-4 rounded-t-[28px] bg-gradient-to-br from-[#E3F6EB] to-white px-6 pb-5 pt-6">
        <StudentAvatar
          student={teacher}
          className="h-20 w-20 text-2xl ring-4 ring-white"
        />
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#0F7A47]">
            Teacher Personal Information
          </p>
          <h3
            id="h-teacher"
            className="truncate text-xl font-bold tracking-tight text-[#0B1F14]"
          >
            {teacher?.name}
          </h3>
          <p className="text-sm text-slate-600">{teacher?.position}</p>
        </div>
      </div>
      <div className="px-6 pb-6">
        <dl className="mt-4 grid gap-2 sm:grid-cols-2">
          <Info label="Faculty">{teacher?.department}</Info>
          <Info label="Email">{teacher?.email}</Info>
          <Info label="Mobile number">{teacher?.whatsappNumber}</Info>
          <Info label="Gender">{teacher?.gender}</Info>
          <Info label="Added on">
            {teacher?.createdAt &&
              new Date(teacher.createdAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
          </Info>
        </dl>
        <h4 className="mt-6 flex items-center gap-2 text-sm font-bold text-[#0B1F14]">
          <LuBookOpen size={16} aria-hidden="true" className="text-[#0F7A47]" />
          Running Courses: {courses.length}
        </h4>
        {courses.length ? (
          <ul className="mt-3 space-y-2">
            {courses.map((item) => (
              <li
                key={item._id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-2.5 ring-1 ring-slate-200/70"
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-[#0B1F14]">
                    {item.courseName}
                  </span>
                  <span className="text-xs text-slate-500">
                    {item.credits} credits · {item.type}
                  </span>
                </span>
                <span className={CHIP_GREEN}>{item.courseCode}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-center text-sm text-slate-500">
            No course yet.
          </p>
        )}
      </div>
    </div>
    <form method="dialog" className="modal-backdrop">
      <button tabIndex={-1} aria-hidden="true">
        close
      </button>
    </form>
  </dialog>
);

export default TeacherModale;
