/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import { DataGrid } from "@mui/x-data-grid";
import { LiaSortAmountUpSolid } from "react-icons/lia";
import { CgDetailsMore } from "react-icons/cg";
import CoursesModal from "../../Modal/CoursesModal/CoursesModal";
import EditModal from "../../Modal/EditModal/EditModal";
import MarksModal from "../../Modal/MarksModal/MarksModal";
import RowActions from "../../Common/RowActions";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCourses } from "../../../features/Courses/serviceApi";
import { getTeacherslist } from "../../../features/Teachers/serviceApi";
import { sameName } from "../../../helpers/sameName";
import { remove, send } from "../../../helpers/send";
import { useSession } from "../../../hooks/useSession";

const HOURS = { name: "hours", label: "Hours", type: "number", min: 1, max: 500 };
const BOOKS = { name: "relatedBooks", label: "Related Books", type: "books" };

// A teacher can change only the hours and the books.
const courseFields = (role, faculties, teachers) =>
  role === "teacher"
    ? [HOURS, BOOKS]
    : [
        { name: "courseName", label: "Course Name" },
        { name: "courseCode", label: "Course Code" },
        {
          name: "credits",
          label: "Credits",
          type: "number",
          min: 0.5,
          max: 20,
        },
        HOURS,
        {
          name: "type",
          label: "Course Type",
          type: "select",
          options: ["Theory", "Lab"],
        },
        {
          name: "department",
          label: "Department",
          type: "select",
          options: faculties?.map((item) => item.facultyName),
          resets: ["batch", "teacherName"],
        },
        {
          name: "teacherName",
          label: "Course Teacher",
          type: "select",
          options: ({ department }) =>
            teachers
              ?.filter((item) => item.department === department)
              .map((item) => item.name),
        },
        {
          name: "batch",
          label: "Batch",
          type: "checks",
          options: ({ department }) =>
            faculties?.find((item) => item.facultyName === department)
              ?.batchlist,
        },
        BOOKS,
      ];
const CourseTables = ({ data, type, name }) => {
  const [modalData, setModalData] = useState();
  const [cousrseD, setCourseD] = useState();
  const [editing, setEditing] = useState(null);
  const [marking, setMarking] = useState(null); // the course with open marks
  const { role } = useSession();
  const { totalFaculty: faculties } = useSelector(
    (state) => state?.facultyList
  );
  const { data: teachers } = useSelector((state) => state?.teachersList);
  const dispatch = useDispatch();
  useEffect(() => {
    if (role === "admin") getTeacherslist(dispatch);
  }, [dispatch, role]);
  const toggleModal = (data) => {
    document.getElementById("my_modal_3").showModal();
    setModalData(data);
  };
  const coureModal = (n) => {
    document.getElementById("my_modal_4").showModal();
    const count = data?.find((it) => it?._id === n);
    setCourseD(count);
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
    { field: "courseName", headerName: "Course Name", width: 170 },
    { field: "credits", headerName: "Credits", width: 80 },
    { field: "courseCode", headerName: "Course Code", width: 130 },
    {
      field: "hours",
      headerName: "Hours",
      width: 80,
    },
    {
      field: "batch",
      headerName: "Batch",
      width: 100,
    },
    {
      field: "type",
      headerName: "Type",
      width: 100,
    },
    { field: "teacherName", headerName: "Course Teacher", width: 140 },
    {
      field: "relatedBooks",
      headerName: "Related Books",
      renderCell: (params) => {
        return (
          <div className="flex justify-around items-center ">
            <button onClick={() => toggleModal(params?.row?.relatedBooks)}>
              <div
                title="View"
                className=" bg-[#00bf63] text-white border px-3 rounded shadow hover:bg-transparent hover:border-[#38b6ff] hover:text-[#38b6ff] cursor-pointer duration-700"
                // onClick={() => toggleModal(params.row._id)}
              >
                <CgDetailsMore size={17} />
              </div>
            </button>
            <div className="flex items-center ">
              <LiaSortAmountUpSolid size={17} color="#38b6ff" />
              <p>
                {params?.row?.relatedBooks.length
                  ? params?.row?.relatedBooks.length
                  : 0}
              </p>
            </div>
          </div>
        );
      },
      width: 150,
    },
  ];
  const openEdit = (course) => {
    const batchlist = faculties?.find(
      (item) => item.facultyName === course.department
    )?.batchlist;
    setEditing({
      ...course,
      // Old courses write the batch a little differently.
      batch: course.batch?.map(
        (name) => batchlist?.find((item) => sameName(item, name)) || name
      ),
      relatedBooks: course.relatedBooks?.map(({ title, author }) => ({
        title,
        author,
      })),
    });
  };
  const handleSave = async (values) => {
    const isSaved = await send("put", `/courses/${editing._id}`, values);
    if (isSaved) getCourses(dispatch);
    return isSaved;
  };
  const handleDelete = async ({ _id, courseName, courseCode }) => {
    const name = `${courseName} (${courseCode})`;
    if (await remove(name, `/courses/${_id}`)) getCourses(dispatch);
  };

  const individual = data?.filter((item) => item.department === type);
  const actionColumn = [
    {
      field: "action",
      headerName: "Action",
      width: 190,
      renderCell: (params) => {
        return (
          <RowActions
            onView={() => coureModal(params.row._id)}
            onMarks={() => setMarking(params.row)}
            onEdit={
              role === "staff" ? undefined : () => openEdit(params.row)
            }
            onDelete={
              role === "admin" ? () => handleDelete(params.row) : undefined
            }
          />
        );
      },
    },
  ];

  return (
    <>
      <div className="  mb-10 duration-700">
        <div style={{ height: open ? 400 : 100, width: "1235px" }}>
          <div className=" duration-300">
            {individual ? (
              <DataGrid
                rows={
                  individual?.map((user, index) => ({
                    ...user,
                    id: index + 1,
                  })) || []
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
            ) : (
              <p></p>
            )}
          </div>
        </div>
      </div>

      {/* You can open the modal using document.getElementById('ID').showModal() method */}

      <CoursesModal type={"courseBook"} modalData={modalData} />
      <CoursesModal type={"courseDetails"} modalData={cousrseD} />
      {marking && (
        <MarksModal course={marking} onClose={() => setMarking(null)} />
      )}
      {editing && (
        <EditModal
          title="Edit course"
          fields={courseFields(role, faculties, teachers)}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
};

export default CourseTables;
