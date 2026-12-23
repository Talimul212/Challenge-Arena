/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuChevronRight, LuX } from "react-icons/lu";
import SearchBox from "../../../../Components/Common/SearchBox";
import StudentAvatar from "../../../../Components/Common/StudentAvatar";
import { getUser } from "../../../../features/users/serviceApi";
import { shortDept } from "../../../../helpers/students";
import { useSession } from "../../../../hooks/useSession";

const SHOWN = 50;

// "New chat": find a student by name or ID.
const StudentPicker = ({ onClose, onPick }) => {
  const dispatch = useDispatch();
  const { _id: myId } = useSession();
  const { totalUser, isLoading } = useSelector((state) => state?.user);
  const [query, setQuery] = useState("");
  const panel = useRef(null);

  useEffect(() => {
    if (!totalUser) getUser(dispatch);
  }, [dispatch, totalUser]);

  // The search box gets the focus; Escape closes.
  useEffect(() => {
    panel.current?.querySelector("input")?.focus();
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const text = query.trim().toLowerCase();
  const found = (totalUser || []).filter(
    (student) =>
      student._id !== myId &&
      (!text ||
        student.name?.toLowerCase().includes(text) ||
        String(student.studentId).includes(text))
  );

  return (
    <div
      className="fixed inset-0 z-[60] grid place-items-center bg-[#0B1F14]/40 p-4"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="picker-title"
        className="flex max-h-[80vh] w-full max-w-md flex-col overflow-hidden rounded-[24px] bg-white shadow-2xl ring-1 ring-slate-100"
      >
        <div className="flex items-start justify-between gap-3 px-5 pt-5">
          <div>
            <h3
              id="picker-title"
              className="text-lg font-bold tracking-tight text-[#0B1F14]"
            >
              New chat
            </h3>
            <p className="text-sm text-slate-500">
              Pick the student you want to write to.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="px-5 pt-4">
          <SearchBox
            value={query}
            onChange={setQuery}
            placeholder="Search by name or ID"
            label="Search students"
          />
        </div>
        <ul
          aria-label="Students"
          className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-3 pb-3"
        >
          {!totalUser ? (
            <li className="px-3 py-6 text-center text-sm text-slate-500">
              {isLoading ? "Loading students..." : "No students yet"}
            </li>
          ) : found.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-slate-500">
              No student matches
            </li>
          ) : (
            found.slice(0, SHOWN).map((student) => (
              <li key={student._id}>
                <button
                  type="button"
                  onClick={() => onPick(student)}
                  className="group flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E9E5B]/40"
                >
                  <StudentAvatar
                    student={student}
                    className="h-10 w-10 text-sm"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[#0B1F14]">
                      {student.name}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      ID {student.studentId} · {shortDept(student.department)}
                      {student.batch ? ` · ${student.batch}` : ""}
                    </span>
                  </span>
                  <LuChevronRight
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-slate-300 group-hover:text-[#17603D]"
                  />
                </button>
              </li>
            ))
          )}
        </ul>
        {found.length > SHOWN && (
          <p className="border-t border-slate-100 px-5 py-2.5 text-xs text-slate-500">
            {found.length - SHOWN} more: type a name or ID to find them.
          </p>
        )}
      </div>
    </div>
  );
};

export default StudentPicker;
