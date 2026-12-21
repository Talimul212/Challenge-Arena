/* eslint-disable react/prop-types */
import { useState } from "react";
import { FaAngleDown } from "react-icons/fa";
import { FaChevronUp } from "react-icons/fa6";
import "./style.css";
import { BsTrash } from "react-icons/bs";
import { FaRegEdit } from "react-icons/fa";
import { useDispatch } from "react-redux";
import EditModal from "../../Modal/EditModal/EditModal";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import { remove, send } from "../../../helpers/send";

const fields = [{ name: "to", label: "Batch name", maxLength: 60 }];
const BatchTable = ({ facultyData }) => {
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState(null); // { id, from, to }
  const dispatch = useDispatch();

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

  const handlerOpen = () => {
    setOpen(!open);
  };

  return (
    <div className="mt-5 me-9 ms-6 mb-16 h-100%">
      <div
        style={{
          height: open ? 400 : 100,
          width: "90vw",
        }}
      >
        <p className="flex items-center  border-[1px] border-[#b3b3b3] justify-between mt-2 text-lg font-semibold shadow mb-1 bg-white rounded p-2">
          Faculty Batch List:
          {open ? (
            <span onClick={handlerOpen}>
              <FaAngleDown />
            </span>
          ) : (
            <span className="duration-300" onClick={handlerOpen}>
              <FaChevronUp />
            </span>
          )}
        </p>
        {!open ? (
          ""
        ) : (
          <div className="duration-300   ">
            <div className="flex overflow-x-auto  shadow-md w-[1230px] custom-scrollbar border-[1px] border-[#b3b3b3] rounded">
              {facultyData?.map((item) => (
                  <div key={item?._id} className="">
                    <div className="bg-white p-2 h-[90px] py-1 flex items-center justify-center text-center shadow m-1 rounded font-medium w-[290px]">
                      {item.facultyName}
                    </div>
                    {item.batchlist?.map((item1) => (
                      <div
                        key={item1}
                        className="bg-white p-2 shadow m-1 rounded font-medium text-center"
                      >
                        {item1}
                        <button
                          title={`Edit ${item1}`}
                          className="ms-3 text-[#00bf63] hover:text-[#38b6ff]"
                          onClick={() =>
                            setEditing({ id: item._id, from: item1, to: item1 })
                          }
                        >
                          <FaRegEdit size={14} />
                        </button>
                        <button
                          title={`Delete ${item1}`}
                          className="ms-2 text-[#38b6ff] hover:text-[#d33]"
                          onClick={() => handleDelete(item._id, item1)}
                        >
                          <BsTrash size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {editing && (
        <EditModal
          title="Edit batch"
          fields={fields}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default BatchTable;
