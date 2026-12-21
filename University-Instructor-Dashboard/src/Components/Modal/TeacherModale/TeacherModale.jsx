/* eslint-disable react/prop-types */
import { vercel } from "../../../helpers/api";
import { MdPlayLesson } from "react-icons/md";
const TeacherModale = ({ teacher, courses }) => {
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
            Teacher Personal Infomation:
          </p>
          <div className="flex justify-between items-center">
            <div className="">
              <p className="text-xl w-[300px]  font-[400]"></p>
              <p className="text-xl w-[300px]  font-[400]">
                {teacher?.department}
              </p>
            </div>
            <div className="mt-2 mb-2  ">
              <div className=" ">
                <div className="w-32 rounded border-dashed border-2 border-success  ring-offset-2 ">
                  <img
                    src={`${vercel}/images/${teacher?.photoURL?.filename}`}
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
              <span className="  text-[#00bf63]">Teacher Name: </span>
              {teacher?.name}
            </h3>
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Gender: </span>
              {teacher?.gender}
            </h3>
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Teacher Email: </span>
              {teacher?.email}
            </h3>
          </div>
          <div className="flex justify-between   items-center mt-4 ">
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Added On: </span>
              {teacher?.createdAt?.split("T")[0]}
            </h3>

            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Mobile Number: </span>
              {teacher?.whatsappNumber}
            </h3>
          </div>
          <div className="flex justify-between  items-center mt-4 ">
            <h3 className=" text-lg">
              <span className="  text-[#00bf63]">Designation: </span>
              {teacher?.position}
            </h3>
          </div>
          <div className="mt-5 flex  justify-between">
            <p className=" pb-1 text-lg font-semibold flex items-center gap-2 ">
              <MdPlayLesson /> Running Courses: {courses?.length || 0}
            </p>
          </div>
        </div>
      </dialog>
    </div>
  );
};

export default TeacherModale;
