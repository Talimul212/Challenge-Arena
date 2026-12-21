import { vercel } from "../../../helpers/api";
import { FaAngleDown } from "react-icons/fa";
import { FaChevronUp } from "react-icons/fa6";
import { useEffect, useState } from "react";
import FacutlyForm from "../../Form/FacutlyForm/FacutlyForm";
import { useDispatch, useSelector } from "react-redux";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import LoaderHub from "../../Loader/LoaderHub";
import { getUser } from "../../../features/users/serviceApi";
import { Link } from "react-router-dom";
import EditModal from "../../Modal/EditModal/EditModal";
import RowActions from "../../Common/RowActions";
import { remove, send } from "../../../helpers/send";
import { useMyFaculty } from "../../../hooks/useMyFaculty";
import { useSession } from "../../../hooks/useSession";

const fields = [
  { name: "facultyName", label: "Faculty name" },
  { name: "totalCredits", label: "Total Credits", type: "number", min: 1 },
  { name: "photoURL", label: "New photo", type: "photo" },
];
const FacultyCard = () => {
  const [open, setOpen] = useState("open");
  const [editing, setEditing] = useState(null);
  const { role } = useSession();
  const facultyData = useMyFaculty();
  const { totalFaculty, isLoading } = useSelector(
    (state) => state?.facultyList
  );
  const { totalUser } = useSelector((state) => state?.user);
  const dispatch = useDispatch();
  useEffect(() => {
    getFaculty(dispatch);
    getUser(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"facultyCard"} />;
  }
  const reload = () => {
    getFaculty(dispatch);
    getUser(dispatch); // the students hold the name of the faculty
  };
  const handleSave = async (values) => {
    const isSaved = await send("put", `/faculty/${editing._id}`, values);
    if (isSaved) reload();
    return isSaved;
  };
  const handleDelete = async ({ _id, facultyName }) => {
    if (await remove(facultyName, `/faculty/${_id}`)) reload();
  };
  const departmentStudent = (e) => {
    const student = totalUser?.filter((it) => it.department == e);
    return <p>{student?.length}</p>;
  };
  const hanlderOpen = () => {
    setOpen(!open);
  };
  // const facultyData = [
  //   {
  //     id: 1,
  //     title: "B.Sc. in Computer Science & Engineering (CSE)",
  //     image: CSE,
  //   },
  //   { id: 2, title: "Bachelor of Business Administration (BBA)", image: BBA },
  //   { id: 3, title: "Bachelor of English", image: ENG },
  //   {
  //     id: 4,
  //     title: "Bachelor of Hospitality &Tourism Management (HTM)",
  //     image: HTM,
  //   },
  //   {
  //     id: 5,
  //     title:
  //       "Bachelor of Social Science in Governance & Development Studies (GDS)",
  //     image: GDS,
  //   },
  //   { id: 6, title: "✅Master of Business Administration (MBA)", image: MBA },
  // ];
  return (
    <div className="flex  justify-between ">
      <div className=" flex flex-wrap justify-start gap-2 ">
        {facultyData?.map((item) => (
          <div
            key={item?._id}
            className=" bg-white card-bordered lg:w-[272px] md:w-64  rounded shadow-md "
          >
            <div className=" flex flex-col justify-between items-center py-3">
              <div>
                <img
                  src={`${vercel}/images/${item?.photoURL?.filename}`}
                  className="w-16"
                  alt={item?.photoURL?.filename}
                />
              </div>

              <div className=" text-center  mt-3">
                <h2 className=" text-[15px] h-[40px] ">
                  <span className=" font-semibold"> {item?.facultyName}</span>
                </h2>
                <p className="text-md mt-8">
                  {" "}
                  Total <span className="text-[#00bf62] "> Students</span>:
                  {departmentStudent(item?.facultyName)}
                </p>
              </div>
            </div>
            <div className="card-actions justify-center mb-2">
              <Link
                to="/UI/courses"
                state={{ faculty: item?.facultyName }}
                className=" font-[500] text-gray-500"
              >
                Go Detalis
              </Link>
              {role === "admin" && (
                <RowActions
                  className=""
                  onEdit={() => setEditing(item)}
                  onDelete={() => handleDelete(item)}
                />
              )}
            </div>
          </div>
        ))}
      </div>
      {role === "admin" && (
        <div className="w-[59vw] me-5">
          <div className=" bg-white  rounded shadow-md h-[8vh]">
            <p className=" flex items-center justify-between text-lg font-semibold  mb-1   p-2 ">
              Add New Faculty
              {open ? (
                <span
                  className=" duration-700 cursor-pointer "
                  onClick={hanlderOpen}
                >
                  <FaAngleDown />
                </span>
              ) : (
                <span
                  className=" duration-700 cursor-pointer "
                  onClick={hanlderOpen}
                >
                  <FaChevronUp size={12} />
                </span>
              )}
            </p>
            {open ? (
              <></>
            ) : (
              <div className={`${open ? "" : "h-[100px]"} duration-700`}>
                <FacutlyForm open={open} />
              </div>
            )}
          </div>
        </div>
      )}
      {editing && (
        <EditModal
          title="Edit faculty"
          fields={fields}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default FacultyCard;
