/* eslint-disable react/prop-types */
import { LuBookMarked, LuX } from "react-icons/lu";

const Info = ({ label, children }) => (
  <div className="rounded-2xl bg-[#F1F6F3] px-4 py-3">
    <dt className="text-[11px] font-semibold text-slate-500">{label}</dt>
    <dd className="mt-0.5 break-words text-sm font-semibold text-[#0B1F14]">
      {children || "–"}
    </dd>
  </div>
);

// One course with its books. Opened with showModal() on #my_modal_4.
const CoursesModal = ({ course }) => {
  const books = course?.relatedBooks || [];
  return (
    <dialog
      id="my_modal_4"
      className="modal bg-[#0B1F14]/40"
      aria-labelledby="h-course"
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
        <div className="rounded-t-[28px] bg-gradient-to-br from-[#0C8253] via-[#0A6E46] to-[#07532F] px-6 pb-5 pt-6 text-white">
          <span className="rounded-full bg-[#9BE15D] px-2.5 py-0.5 text-xs font-bold text-[#0B1F14]">
            {course?.courseCode}
          </span>
          <h3
            id="h-course"
            className="mt-2 pe-10 text-xl font-bold tracking-tight"
          >
            {course?.courseName}
          </h3>
          <p className="mt-0.5 text-sm text-white/75">{course?.department}</p>
        </div>
        <div className="px-6 pb-6">
          <dl className="mt-4 grid gap-2 sm:grid-cols-3">
            <Info label="Credits">{course?.credits}</Info>
            <Info label="Hours">{course?.hours}</Info>
            <Info label="Type">{course?.type}</Info>
            <Info label="Teacher">{course?.teacherName}</Info>
            <div className="sm:col-span-2">
              <Info label="Batches">{course?.batch?.join(", ")}</Info>
            </div>
          </dl>
          <h4 className="mt-6 flex items-center gap-2 text-sm font-bold text-[#0B1F14]">
            <LuBookMarked
              size={16}
              aria-hidden="true"
              className="text-[#0F7A47]"
            />
            Related books: {books.length}
          </h4>
          {books.length ? (
            <ol className="mt-3 space-y-2">
              {books.map((book, i) => (
                <li
                  key={book._id || i}
                  className="flex items-center gap-3 rounded-2xl bg-white px-4 py-2.5 ring-1 ring-slate-200/70"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#E3F6EB] text-xs font-bold text-[#0F7A47]">
                    {i + 1}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-[#0B1F14]">
                      {book.title}
                    </span>
                    {book.author && (
                      <span className="text-xs text-slate-500">
                        by {book.author}
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 rounded-2xl border border-dashed border-slate-300 px-4 py-4 text-center text-sm text-slate-500">
              No book added yet.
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
};

export default CoursesModal;
