/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import { vercel } from "../../../helpers/api";
import { DataGrid } from "@mui/x-data-grid";
import { Link } from "react-router-dom";
import { IoIosPersonAdd } from "react-icons/io";
import { LiaSortAmountUpSolid } from "react-icons/lia";
import { CgDetailsMore } from "react-icons/cg";
import { useEffect, useState } from "react";
import TeacherModale from "../../Modal/TeacherModale/TeacherModale";
import CoursesModal from "../../Modal/CoursesModal/CoursesModal";
import EditModal from "../../Modal/EditModal/EditModal";
import RowActions from "../../Common/RowActions";
import { useDispatch, useSelector } from "react-redux";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import { getTeacherslist } from "../../../features/Teachers/serviceApi";
import { getCourses } from "../../../features/Courses/serviceApi";
import { remove, send } from "../../../helpers/send";
import { useSession } from "../../../hooks/useSession";

const teacherFields = (faculties) => [
  { name: "name", label: "Name", maxLength: 80 },
  { name: "email", label: "Email", type: "email" },
  {
    name: "position",
    label: "Designation",
    type: "select",
    options: [
      "Lecturer",
      "Assistant Professor",
      "Associate Professor",
      "Professor",
    ],
  },
  {
    name: "department",
    label: "Faculty",
    type: "select",
    options: faculties?.map((item) => item.facultyName),
  },
  { name: "whatsappNumber", label: "What's App Number", type: "number" },
  {
    name: "gender",
    label: "Gender",
    type: "select",
    options: ["Male", "Female"],
  },
  { name: "photoURL", label: "New photo", type: "photo" },
];
// eslint-disable-next-line react/prop-types
const TeachersTable = ({ data, course }) => {
  const [teacher, setTeacher] = useState(null);
  const [cour, setCourse] = useState(null);
  const [editing, setEditing] = useState(null);
  const isAdmin = useSession().role === "admin";
  const { totalFaculty } = useSelector((state) => state?.facultyList);
  const dispatch = useDispatch();
  useEffect(() => {
    if (isAdmin) getFaculty(dispatch);
  }, [dispatch, isAdmin]);
  const len = (n) => {
    const count = course?.filter((it) => it?.teacherName === n);
    return <p>{count?.length || "0"}</p>;
  };
  const toggleModal = (id) => {
    document.getElementById("my_modal_3").showModal();
    const single = data?.find((item) => item._id == id);
    setTeacher(single);
  };

  const coureModal = (n) => {
    document.getElementById("my_modal_4").showModal();
    const count = course?.filter((it) => it?.teacherName === n);
    setCourse(count);
  };

  const columns = [
    {
      field: "id",
      type: "number",
      headerName: "S.No",
      renderCell: (params) => {
        return (
          <div className="text-center font-semibold ">{params.row.id}</div>
        );
      },
      width: 70,
    },
    {
      field: "photoURL",
      headerName: "",
      renderCell: (params) => {
        return (
          <div className="">
            <img
              className="rounded"
              src={`${vercel}/images/${params?.row?.photoURL?.filename}`}
            />
            {params.row.name}
          </div>
        );
      },
      width: 70,
    },
    { field: "name", headerName: "Name", width: 130 },
    { field: "gender", headerName: "Gender", width: 100 },
    { field: "position", headerName: "Position", width: 110 },
    { field: "department", headerName: "Department", width: 150 },
    {
      field: "email",
      headerName: "Email",
      renderCell: (params) => {
        return (
          <div className="text-center text-[#00bf63]">{params.row.email}</div>
        );
      },
      width: 150,
    },
    {
      field: "whatsappNumber",
      headerName: "Mobile Number",
      renderCell: (params) => {
        return (
          <div className="text-center text-[#00bf63]">
            {params.row.whatsappNumber}
          </div>
        );
      },
      width: 120,
    },
    {
      field: "courseList",
      headerName: "Course List",
      renderCell: (params) => {
        return (
          <div className="flex justify-around items-center ">
            <div
              title="View"
              className=" bg-[#00bf63] text-white border px-3 rounded shadow hover:bg-transparent hover:border-[#38b6ff] hover:text-[#38b6ff] cursor-pointer duration-700"
              onClick={() => coureModal(params?.row?.name)}
            >
              <CgDetailsMore size={17} />
            </div>
            <div className="flex justify-start items-center ">
              <LiaSortAmountUpSolid size={17} color="#38b6ff" />
              <p>{len(params?.row?.name)}</p>
            </div>
          </div>
        );
      },
      width: 160,
    },
  ];

  const reload = () => {
    getTeacherslist(dispatch);
    getCourses(dispatch); // the courses hold the name of the teacher
  };
  const handleSave = async (values) => {
    const isSaved = await send("put", `/teachers/${editing._id}`, values);
    if (isSaved) reload();
    return isSaved;
  };
  const handleDelete = async ({ _id, name }) => {
    if (await remove(name, `/teachers/${_id}`)) reload();
  };

  const actionColumn = [
    {
      field: "action",
      headerName: "Action",
      width: 150,
      renderCell: (params) => {
        return (
          <RowActions
            onView={() => toggleModal(params.row._id)}
            onEdit={isAdmin ? () => setEditing(params.row) : undefined}
            onDelete={isAdmin ? () => handleDelete(params.row) : undefined}
          />
        );
      },
    },
  ];
  return (
    <div className=" me-6  mb-16 ">
      <div style={{ height: open ? 400 : 100, width: "90vw" }}>
        <div className="flex items-center justify-between  mt-2 text-lg font-semibold shadow-lg mb-1  bg-white rounded p-2 ">
          <p>Teachers List:</p>
          {isAdmin && (
            <Link
              to="/UI/teacherForm"
              className="bg-[#00bf63] duration-700 px-4 rounded shadow hover:text-[#38b6ff] border hover:bg-transparent hover:border-[#38b6ff]  text-white py-1"
            >
              <IoIosPersonAdd />
            </Link>
          )}
        </div>
        <div className=" duration-300">
          <DataGrid
            rows={
              data?.map((user, index) => ({ ...user, id: index + 1 })) || []
            }
            columns={columns.concat(actionColumn)}
            className="shadow-lg bg-white duration-300"
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 5 },
              },
            }}
            pageSizeOptions={[5, 10]}
            rowSelection={false}
          />
        </div>
      </div>
      <TeacherModale
        teacher={teacher}
        courses={course?.filter((it) => it?.teacherName === teacher?.name)}
      />
      {editing && (
        <EditModal
          title="Edit teacher"
          fields={teacherFields(totalFaculty)}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
      <CoursesModal type={"teachersCourse"} modalData={cour} />
    </div>
  );
};

export default TeachersTable;
