/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { LuLayers, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import EditModal from "../../Modal/EditModal/EditModal";
import EmptyState from "../../Common/EmptyState";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import { remove, send } from "../../../helpers/send";
import { sameName } from "../../../helpers/sameName";
import { BTN_DARK, CHIP_GREEN, INPUT, PANEL } from "../../../helpers/ui";
import { can } from "../../../helpers/access";
import { useSession } from "../../../hooks/useSession";

const fields = [{ name: "to", label: "Batch name", maxLength: 60, wide: true }];

const ICON_BUTTON =
  "grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-500 transition";

// "Batch-1 (Spring-2022)" → "1"; "E1" → "1"; "Fall" → "FA".
const badgeOf = (name) =>
  String(name).match(/\d+/)?.[0] || String(name).slice(0, 2).toUpperCase();

// One faculty: its batches and a box to add one more.
const FacultyBatches = ({ faculty, students, canChange, onEdit, onDelete }) => {
  const dispatch = useDispatch();
  const isSending = useRef(false); // blocks a second tap while saving
  const [newBatch, setNewBatch] = useState("");
  const batches = faculty.batchlist || [];
  const headId = `h-batches-${faculty._id}`;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    const batch = newBatch.trim();
    if (!batch) {
      toast.error("Please enter the batch name");
      return;
    }
    isSending.current = true;
    const isSaved = await send("post", `/faculty/${faculty._id}/batches`, {
      name: batch,
    });
    isSending.current = false;
    if (!isSaved) return;
    getFaculty(dispatch);
    setNewBatch("");
  };

  return (
    <section
      data-card
      aria-labelledby={headId}
      className={`${PANEL} flex flex-col p-5`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3
          id={headId}
          className="line-clamp-2 text-[15px] font-bold leading-snug text-[#0B1F14]"
        >
          {faculty.facultyName}
        </h3>
        <span className={`${CHIP_GREEN} shrink-0`}>
          {batches.length} {batches.length === 1 ? "batch" : "batches"}
        </span>
      </div>
      {faculty.totalCredits && (
        <p className="mt-1 text-xs text-slate-500">
          {faculty.totalCredits} credits to finish
        </p>
      )}

      {batches.length ? (
        <ul className="mt-4 space-y-2">
          {batches.map((name) => {
            const count = students.filter(
              (item) =>
                item.department === faculty.facultyName &&
                sameName(item.batch, name)
            ).length;
            return (
              <li
                key={name}
                className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-slate-200/70"
              >
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E3F6EB] text-xs font-bold text-[#0F7A47]"
                >
                  {badgeOf(name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-semibold text-[#0B1F14]">
                    {name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {count} {count === 1 ? "student" : "students"}
                  </p>
                </div>
                {canChange && (
                  <>
                    <button
                      type="button"
                      title={`Edit ${name}`}
                      aria-label={`Rename ${name}`}
                      className={`${ICON_BUTTON} hover:bg-[#E7F8EF] hover:text-[#0F7A47]`}
                      onClick={() =>
                        onEdit({ id: faculty._id, from: name, to: name })
                      }
                    >
                      <LuPencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      title={`Delete ${name}`}
                      aria-label={`Delete ${name}`}
                      className={`${ICON_BUTTON} hover:bg-red-50 hover:text-red-700`}
                      onClick={() => onDelete(faculty._id, name)}
                    >
                      <LuTrash2 size={15} aria-hidden="true" />
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">
          {canChange
            ? "No batches yet. Add the first one below."
            : "No batches yet."}
        </p>
      )}

      {canChange && (
        <form onSubmit={handleAdd} className="mt-auto flex gap-2 pt-4">
          <label className="min-w-0 flex-1">
            <span className="sr-only">New batch for {faculty.facultyName}</span>
            <input
              type="text"
              name="newBatch"
              className={`${INPUT} h-10 rounded-full`}
              placeholder="Batch-1 (Spring-2022)"
              value={newBatch}
              onChange={(e) => setNewBatch(e.target.value)}
            />
          </label>
          <button type="submit" className={`${BTN_DARK} h-10`}>
            <LuPlus size={16} aria-hidden="true" />
            Add
          </button>
        </form>
      )}
    </section>
  );
};

// The batches of every faculty, as a board of cards.
const BatchTable = ({ facultyData, students = [] }) => {
  const [editing, setEditing] = useState(null); // { id, from, to }
  const dispatch = useDispatch();
  const canChange = can(useSession(), "batches", "edit");

  // Students and courses of the batch get the new name too.
  const handleSave = async ({ to }) => {
    const { id, from } = editing;
    const isSaved = await send("put", `/faculty/${id}/batches`, { from, to });
    if (isSaved) getFaculty(dispatch);
    return isSaved;
  };
  const handleDelete = async (id, name) => {
    const path = `/faculty/${id}/batches/${encodeURIComponent(name)}`;
    if (await remove(name, path)) getFaculty(dispatch);
  };

  return (
    <>
      {facultyData?.length ? (
        <div className="grid items-start gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
          {facultyData.map((item) => (
            <FacultyBatches
              key={item._id}
              faculty={item}
              students={students}
              canChange={canChange}
              onEdit={setEditing}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className={PANEL}>
          <EmptyState
            Icon={LuLayers}
            title="No faculties yet"
            note="Batches live inside a faculty. Add a faculty first."
          />
        </div>
      )}
      {editing && (
        <EditModal
          title="Rename batch"
          fields={fields}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
};

export default BatchTable;
