/* eslint-disable react/prop-types */
import { vercel } from "../../../helpers/api";
import { MdPlayLesson } from "react-icons/md";
import { FaClipboardCheck } from "react-icons/fa";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getCourses } from "../../../features/Courses/serviceApi";
import { sameName } from "../../../helpers/sameName";
import { useData } from "../../../hooks/useData";
// Running and completed courses with the results of the student.
const Results = ({ student, running }) => {
  const { data, error } = useData(`/completeCourse/student/${student}`);
  const passed = data?.filter((item) => item.cgpa !== "F");
  return (
    <>
      <div className="mt-5 flex  justify-between">
        <p className=" pb-1 text-lg font-semibold flex items-center gap-2 ">
          <MdPlayLesson /> Running Courses: {running}
        </p>
        <p className="mt-3 pb-1 text-lg font-semibold flex items-center gap-2">
          <FaClipboardCheck /> Completed Courses: {passed?.length ?? "-"}
        </p>
      </div>
      {error && <p className="text-[#d33]">{error}</p>}
      {data?.map((item) => (
        <div
          key={item._id}
          className="flex justify-between gap-3 border-t-[1px] py-1"
        >
          <p>
            {item.courseCode} - {item.courseName}
          </p>
          <p className="shrink-0">
            <span className="text-[#00bf63]">Semester: </span>
            {item.semesterCompleted}
            <span className="text-[#00bf63] ms-4">Total: </span>
            {item.totalMark}
            <span className="text-[#00bf63] ms-4">Grade: </span>
            {item.cgpa} ({item.cgpaPoint})
          </p>
        </div>
      ))}
    </>
  );
};

const NewStudentModale = ({ student }) => {
  const { data: courses } = useSelector((state) => state?.coursesList);
  const dispatch = useDispatch();
  useEffect(() => {
    getCourses(dispatch);
  }, [dispatch]);
  const running = courses?.filter(
    (course) =>
      course.department === student?.department &&
      course.batch?.some((batch) => sameName(batch, student?.batch))
  );
  return (
    <div>
      <dialog id="my_modal_3" className="modal overflow-y-auto">
        <div className="modal-box w-[60%] max-w-5xl">
          <form method="dialog">
            {/* if there is a button in form, it will close the modal */}
            <button className="bg-[#00bf63] hover:text-black text-white rounded-full text-sm w-5 absolute right-2 top-2">
              ✕
            </button>
          </form>
          <p className=" pb-1 text-xl font-semibold   mt-[-15px]">
            Student Personal Infomation:
          </p>
          <div className="flex justify-between items-center">
            <div className="">
              <p className="text-xl w-[300px]  font-[400]">
                <span className="  text-[#00bf63]">Student ID: </span>
                {student?.studentId}
              </p>
              <p className="text-xl w-[300px]  font-[400]">
                {student?.department}
              </p>
            </div>
            <div className="mt-2 mb-2  ">
              <div className=" ">
                <div className="w-32 rounded border-dashed border-2 border-success  ring-offset-2 ">
                  <img
                    src={`${vercel}/images/${student?.photoURL?.filename}`}
                    alt="Captured Image"
                    className="h-[140px] w-[20vw]  rounded"
                  />
                </div>
              </div>
            </div>
          </div>
          <hr className="ms-[-25px] w-[60vw] absolute" />
          <div className="flex justify-between   items-center mt-5 ">
            <h3 className="text-lg">
              <span className="  text-[#00bf63]">Student Name: </span>
              {student?.name}
            </h3>
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Gender: </span>
              {student?.gender}
            </h3>
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Student Email: </span>
              {student?.email}
            </h3>
          </div>
          <div className="flex justify-between   items-center mt-4 ">
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Admission Date: </span>
              {/* {formatDate(student?.createdAt)} */}
              {student?.createdAt?.split("T")[0]}
            </h3>

            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Total Credits: </span>
              {student?.credits}
            </h3>
          </div>
          <div className="flex justify-between  items-center mt-4 ">
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Semseter: </span>
              {student?.semseter}
            </h3>

            <h3 className=" text-lg">
              <span className="  text-[#00bf63]"> Batch NO: </span>
              {student?.batch}
            </h3>
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">CGPA: </span>
              {student?.cgpa}
            </h3>
          </div>
          {student && (
            <Results
              key={student._id}
              student={student._id}
              running={running?.length || 0}
            />
          )}
        </div>
      </dialog>
    </div>
  );
};

export default NewStudentModale;
