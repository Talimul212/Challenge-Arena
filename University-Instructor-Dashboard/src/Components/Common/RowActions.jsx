/* eslint-disable react/prop-types */
import {
  LuClipboardCheck,
  LuEye,
  LuMessageCircle,
  LuPencil,
  LuTrash2,
} from "react-icons/lu";

const BUTTON =
  "inline-grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors cursor-pointer";
const NORMAL = `${BUTTON} hover:border-[#00bf63] hover:bg-[#E7F8EF] hover:text-[#0F7A47]`;
const DANGER = `${BUTTON} hover:border-red-300 hover:bg-red-50 hover:text-red-700`;

// The buttons of one table row. A button without a handler is not shown.
const RowActions = ({
  onView,
  onMessage,
  onMarks,
  onEdit,
  onDelete,
  className = "h-full",
}) => (
  <div className={`flex justify-start items-center gap-1.5 ${className}`}>
    {onView && (
      <button
        title="View"
        aria-label="View"
        className={NORMAL}
        onClick={onView}
      >
        <LuEye size={16} aria-hidden="true" />
      </button>
    )}
    {onMessage && (
      <button
        title="Message"
        aria-label="Message"
        className={NORMAL}
        onClick={onMessage}
      >
        <LuMessageCircle size={16} aria-hidden="true" />
      </button>
    )}
    {onMarks && (
      <button
        title="Marks"
        aria-label="Marks"
        className={NORMAL}
        onClick={onMarks}
      >
        <LuClipboardCheck size={16} aria-hidden="true" />
      </button>
    )}
    {onEdit && (
      <button
        title="Edit"
        aria-label="Edit"
        className={NORMAL}
        onClick={onEdit}
      >
        <LuPencil size={16} aria-hidden="true" />
      </button>
    )}
    {onDelete && (
      <button
        title="Delete"
        aria-label="Delete"
        className={DANGER}
        onClick={onDelete}
      >
        <LuTrash2 size={16} aria-hidden="true" />
      </button>
    )}
  </div>
);

export default RowActions;
