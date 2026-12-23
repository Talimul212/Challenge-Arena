/* eslint-disable react/prop-types */
import { DataGrid } from "@mui/x-data-grid";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getUser } from "../../../features/users/serviceApi";
import NewStudentModale from "../../Modal/NewStudentModale/NewStudentModale";
import EditModal from "../../Modal/EditModal/EditModal";
import RowActions from "../../Common/RowActions";
import { useMyFaculty } from "../../../hooks/useMyFaculty";
import { remove, send } from "../../../helpers/send";
import StudentAvatar from "../../Common/StudentAvatar";
import { GRID_SX } from "../../../helpers/ui";
import { can, canOpen } from "../../../helpers/access";
import { useSession } from "../../../hooks/useSession";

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

// The students table with view, edit and delete. "students" is the list to show.
const NEwTable = ({ students }) => {
  const { totalUser, isLoading } = useSelector((state) => state?.user);
  const [student, setStudent] = useState(null);
  const [editing, setEditing] = useState(null);
  const faculties = useMyFaculty();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const session = useSession();
  const canChat = canOpen(session, "/UI/studentChat");
  const canChange = can(session, "students", "edit");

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
    { field: "studentId", headerName: "ID", width: 80 },
    {
      field: "name",
      headerName: "Student",
      flex: 1.4,
      minWidth: 230,
      renderCell: ({ row }) => (
        <div className="flex h-full min-w-0 items-center gap-3">
          <StudentAvatar student={row} />
          <div className="min-w-0 leading-tight">
            <p className="truncate font-semibold text-slate-900">{row.name}</p>
            <p className="truncate text-xs text-slate-500">
              {row.email || "No email"}
            </p>
          </div>
        </div>
      ),
    },
    { field: "department", headerName: "Department", flex: 1.2, minWidth: 180 },
    {
      field: "batch",
      headerName: "Batch",
      flex: 1,
      minWidth: 170,
      renderCell: ({ row }) => (
        <div className="flex h-full min-w-0 flex-col justify-center leading-tight">
          <p className="truncate text-slate-800">{row.batch}</p>
          {row.semseter && (
            <p className="text-xs text-slate-500">Semester {row.semseter}</p>
          )}
        </div>
      ),
    },
    {
      field: "createdAt",
      headerName: "Joined",
      width: 110,
      valueFormatter: (value) =>
        value
          ? new Date(value).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "",
    },
    {
      field: "action",
      headerName: "Actions",
      sortable: false,
      width: canChat ? 170 : 130,
      renderCell: (params) => (
        <RowActions
          onView={() => toggleModal(params.row._id)}
          onMessage={
            canChat
              ? () => navigate(`/UI/studentChat?with=${params.row._id}`)
              : undefined
          }
          onEdit={canChange ? () => setEditing(params.row) : undefined}
          onDelete={canChange ? () => handleDelete(params.row) : undefined}
        />
      ),
    },
  ];

  return (
    <div className="p-3">
      {isLoading && !totalUser ? (
        <div className="m-5 h-64 animate-pulse rounded-2xl bg-slate-100" />
      ) : (
        <DataGrid
          autoHeight
          rowHeight={60}
          rows={(students || []).map((user) => ({ ...user, id: user._id }))}
          columns={columns}
          sx={GRID_SX}
          initialState={{
            pagination: { paginationModel: { page: 0, pageSize: 10 } },
          }}
          pageSizeOptions={[10, 25, 50]}
          rowSelection={false}
          localeText={{ noRowsLabel: "No students match." }}
        />
      )}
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
