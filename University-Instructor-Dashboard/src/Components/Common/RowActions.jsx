/* eslint-disable react/prop-types */
import { FaClipboardCheck, FaEye, FaRegEdit } from "react-icons/fa";
import { BsTrash } from "react-icons/bs";

// The buttons of one table row. A button without a handler is not shown.
const RowActions = ({
  onView,
  onMarks,
  onEdit,
  onDelete,
  className = "mt-4",
}) => (
  <div className={`flex justify-start items-center gap-2 ${className}`}>
    {onView && (
      <button
        title="View"
        className="bg-[#00bf63] text-white border px-2 rounded shadow hover:bg-transparent hover:border-[#38b6ff] hover:text-[#38b6ff] cursor-pointer duration-700"
        onClick={onView}
      >
        <FaEye size={17} />
      </button>
    )}
    {onMarks && (
      <button
        title="Marks"
        className="bg-[#00bf63] text-white border px-2 rounded shadow hover:bg-transparent hover:border-[#38b6ff] hover:text-[#38b6ff] cursor-pointer duration-700"
        onClick={onMarks}
      >
        <FaClipboardCheck size={17} />
      </button>
    )}
    {onEdit && (
      <button
        title="Edit"
        className="bg-[#00bf63] text-white border px-2 rounded shadow hover:bg-transparent hover:border-[#38b6ff] hover:text-[#38b6ff] cursor-pointer duration-700"
        onClick={onEdit}
      >
        <FaRegEdit size={17} />
      </button>
    )}
    {onDelete && (
      <button
        title="Delete"
        className="bg-[#38b6ff] text-white border px-2 rounded shadow hover:bg-transparent hover:border-[#d33] hover:text-[#d33] cursor-pointer duration-700"
        onClick={onDelete}
      >
        <BsTrash size={17} />
      </button>
    )}
  </div>
);

export default RowActions;
