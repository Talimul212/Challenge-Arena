import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid } from "@mui/x-data-grid";
import { IoIosPersonAdd } from "react-icons/io";
import PageTitle from "../../../../Components/Common/PageTitle";
import RowActions from "../../../../Components/Common/RowActions";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import { getTeacherslist } from "../../../../features/Teachers/serviceApi";
import { remove, send } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";

const ROLES = [
  { value: "admin", label: "Admin - everything" },
  { value: "staff", label: "Staff - one department" },
  { value: "teacher", label: "Teacher - own courses" },
];

const Accounts = () => {
  const session = useSession();
  const dispatch = useDispatch();
  const { data, error, load } = useData("/accounts");
  const { totalFaculty } = useSelector((state) => state?.facultyList);
  const { data: teachers } = useSelector((state) => state?.teachersList);
  const [form, setForm] = useState(null); // the account in the form

  useEffect(() => {
    getFaculty(dispatch);
    getTeacherslist(dispatch);
  }, [dispatch]);

  const isNew = !form?._id;
  const isTeacher = ({ role }) => role === "teacher";
  const fields = useMemo(
    () => [
      { name: "role", label: "Role", type: "select", options: ROLES },
      {
        name: "teacher",
        label: "Teacher",
        type: "select",
        showIf: isTeacher,
        options: teachers?.map(({ _id, name, department }) => ({
          value: _id,
          label: `${name} (${department})`,
        })),
      },
      {
        name: "name",
        label: "Name",
        maxLength: 80,
        showIf: (values) => !isTeacher(values),
      },
      {
        name: "department",
        label: "Department",
        type: "select",
        showIf: ({ role }) => role === "staff",
        options: totalFaculty?.map((item) => item.facultyName),
      },
      {
        name: "email",
        label: "Email",
        type: "email",
        placeholder: "Empty: the email of the teacher",
        required: false,
        showIf: (values) => isNew && isTeacher(values),
      },
      {
        name: "email",
        label: "Email",
        type: "email",
        showIf: (values) => !isNew || !isTeacher(values),
      },
      {
        name: "password",
        label: isNew ? "Password" : "New password (empty: no change)",
        type: "password",
        required: isNew,
        minLength: 6,
        maxLength: 72,
      },
      {
        name: "status",
        label: "Can log in",
        type: "select",
        options: ["Yes", "No"],
        showIf: () => !isNew,
      },
    ],
    [teachers, totalFaculty, isNew]
  );

  const handleSave = async ({ status, ...values }) => {
    const payload = { ...values, ...(status && { isActive: status === "Yes" }) };
    const isSaved = isNew
      ? await send("post", "/accounts", payload)
      : await send("put", `/accounts/${form._id}`, payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async (account) => {
    const { name, _id } = account;
    if (await remove(`the account of ${name}`, `/accounts/${_id}`)) load();
  };

  const columns = [
    { field: "id", headerName: "S.No", width: 70 },
    { field: "name", headerName: "Name", width: 180 },
    { field: "email", headerName: "Email", width: 220 },
    { field: "role", headerName: "Role", width: 100 },
    { field: "department", headerName: "Department", width: 300 },
    {
      field: "isActive",
      headerName: "Can log in",
      width: 110,
      renderCell: ({ row }) => (
        <span className={row.isActive ? "text-[#00bf63]" : "text-[#d33]"}>
          {row.isActive ? "Yes" : "No"}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      sortable: false,
      width: 140,
      renderCell: ({ row }) => (
        <RowActions
          onEdit={() =>
            setForm({ ...row, status: row.isActive ? "Yes" : "No" })
          }
          onDelete={
            row._id === session._id ? undefined : () => handleDelete(row)
          }
        />
      ),
    },
  ];

  return (
    <div className="me-6 mb-16">
      <PageTitle
        title="Dashboard Accounts:"
        icon={<IoIosPersonAdd />}
        onAdd={() => setForm({ role: "staff" })}
      />
      {error && <p className="text-[#d33] p-2">{error}</p>}
      <DataGrid
        autoHeight
        loading={!data && !error}
        rows={data?.map((item, i) => ({ ...item, id: i + 1 })) || []}
        columns={columns}
        className="shadow-lg bg-white"
        initialState={{
          pagination: { paginationModel: { page: 0, pageSize: 10 } },
        }}
        pageSizeOptions={[5, 10]}
        rowSelection={false}
      />
      {form && (
        <EditModal
          title={isNew ? "Add account" : "Edit account"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default Accounts;
