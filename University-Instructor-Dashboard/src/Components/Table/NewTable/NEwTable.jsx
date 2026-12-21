import { vercel } from "../../../helpers/api";
import { DataGrid } from "@mui/x-data-grid";
import { useEffect, useState } from "react";
import { FaAngleDown } from "react-icons/fa";
import { FaChevronUp } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { getUser } from "../../../features/users/serviceApi";
import NewStudentModale from "../../Modal/NewStudentModale/NewStudentModale";
import EditModal from "../../Modal/EditModal/EditModal";
import RowActions from "../../Common/RowActions";
import LoaderHub from "../../Loader/LoaderHub";
import { useMyFaculty } from "../../../hooks/useMyFaculty";
import { remove, send } from "../../../helpers/send";

const between = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const studentFields = (faculties) => [
  { name: "name", label: "Name", maxLength: 80 },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    options: ["male", "female"],
  },
  {
    name: "department",
    label: "Department",
    type: "select",
    options: faculties?.map((item) => item.facultyName),
    resets: ["batch"],
  },
  {
    name: "batch",
    label: "Batch",
    type: "select",
    options: ({ department }) =>
      faculties?.find((item) => item.facultyName === department)?.batchlist,
  },
  {
    name: "semseter",
    label: "Semester",
    type: "select",
    options: between(1, 12),
  },
  { name: "credits", label: "Credits", type: "number", min: 0, max: 250 },
  { name: "cgpa", label: "CGPA", type: "number", min: 0, max: 4 },
  {
    name: "password",
    label: "New password (empty: no change)",
    type: "password",
    required: false,
    minLength: 6,
    maxLength: 72,
  },
];

const NEwTable = () => {
  const [open, setOpen] = useState(true);
  const hanlderOpen = () => {
    setOpen(!open);
  };

  const { totalUser, isLoading } = useSelector((state) => state?.user);
  const [student, setStudent] = useState(null);
  const [editing, setEditing] = useState(null);
  const faculties = useMyFaculty();
  const dispatch = useDispatch();

  useEffect(() => {
    getUser(dispatch);
  }, [dispatch]);

  if (isLoading && !totalUser) {
    return <LoaderHub type={"Student"} />;
  }
  const toggleModal = (id) => {
    document.getElementById("my_modal_3").showModal();
    const single = totalUser.find((item) => item._id == id);
    setStudent(single);
  };
  const handleSave = async (values) => {
    const isSaved = await send("put", `/users/${editing._id}`, values);
    if (isSaved) getUser(dispatch);
    return isSaved;
  };
  const handleDelete = async ({ _id, name, studentId }) => {
    const isDeleted = await remove(`${name} (${studentId})`, `/users/${_id}`);
    if (isDeleted) getUser(dispatch);
  };
  const columns = [
    { field: "studentId", headerName: "S.ID", width: 90 },
    {
      field: "photoURL",
      headerName: "",
      renderCell: (params) => {
        return (
          <div className="">
            <img
              className="rounded"
              src={`${vercel}/images/${params?.row?.photoURL?.filename}`}
              alt="avatar"
            />
            {params.row.name}
          </div>
        );
      },
      width: 70,
    },
    { field: "name", headerName: "Name", width: 150 },
    { field: "email", headerName: "Email", width: 200 },
    { field: "department", headerName: "Department", width: 150 },
    { field: "batch", headerName: "Batch", width: 90 },
    { field: "semseter", headerName: "Semester", width: 90 },
    { field: "gender", headerName: "Gender", width: 90 },
    {
      field: "createdAt",
      headerName: "Admission Data",
      width: 120,
      valueFormatter: (value) => value?.split("T")[0],
    },
    {
      field: "action",
      headerName: "Action",
      width: 150,
      renderCell: (params) => {
        return (
          <RowActions
            onView={() => toggleModal(params.row._id)}
            onEdit={() => setEditing(params.row)}
            onDelete={() => handleDelete(params.row)}
          />
        );
      },
    },
  ];
  return (
    <div className="mt-5 me-6 mb-6">
      <div id="student" style={{ height: open ? 400 : 15, width: "100%" }}>
        <p className="flex items-center justify-between mt-2 text-lg font-semibold shadow-lg mb-1 bg-white rounded p-2">
          New Student List:
          {open ? (
            <span onClick={hanlderOpen}>
              <FaAngleDown />
            </span>
          ) : (
            <span className="duration-300" onClick={hanlderOpen}>
              <FaChevronUp />
            </span>
          )}
        </p>
        {!open ? (
          ""
        ) : (
          <div className="duration-300">
            <DataGrid
              rows={
                totalUser?.map((user, index) => ({ ...user, id: index + 1 })) ||
                []
              }
              columns={columns}
              className="shadow-lg bg-white"
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 5 },
                },
              }}
              rowSelection={false}
            />
          </div>
        )}
      </div>
      <NewStudentModale student={student} />
      {editing && (
        <EditModal
          title={`Edit student ${editing.studentId}`}
          fields={studentFields(faculties)}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default NEwTable;
