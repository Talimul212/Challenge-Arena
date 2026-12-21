/* eslint-disable no-unused-vars */
import { useEffect, useRef, useState } from "react";
import { IoMdPerson } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import LoaderHub from "../../Loader/LoaderHub";
import { uploadImage } from "../../../helpers/uploadImage";
import { toast } from "react-toastify";
import { addTeacherslist } from "../../../features/Teachers/serviceApi";
import { useNavigate } from "react-router-dom";
const AddForm = () => {
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({});
  const navigate = useNavigate();
  const isSending = useRef(false); // blocks a second tap while saving

  const { totalFaculty, isLoading } = useSelector(
    (state) => state?.facultyList
  );
  const dispatch = useDispatch();
  useEffect(() => {
    getFaculty(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"facultyform"} />;
  }
  const facultyData = totalFaculty;
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  const handleImageChange = (event) => {
    const file = event.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result);
    };
    setFile(event.target.files[0]);
    if (file) {
      reader.readAsDataURL(file);
    }
  };
  const teacherHandler = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    const { name, email, position, department, whatsappNumber, gender } =
      formData;
    if (
      !file ||
      !name?.trim() ||
      !email ||
      !position ||
      !department ||
      !whatsappNumber ||
      !gender
    ) {
      toast.error("Please fill in every field and add a photo");
      return;
    }
    isSending.current = true;
    const photoURL = await uploadImage(file);
    const isSaved =
      photoURL && (await addTeacherslist(dispatch, { ...formData, photoURL }));
    isSending.current = false;
    if (isSaved) navigate("/UI/teachers");
  };
  return (
    <div className=" duration-500 bg-white w-[98%]  mb-6 rounded mt-2   shadow-md">
      <div className=" border-b-[1px] pb-1  ps-4 text-xl font-semibold   mt-2">
        Basic Information
      </div>
      <div className=" p-4">
        <div className="mt-5">
          {image ? (
            <div className="mt-2 mb-2 flex ">
              <div className="avatar ">
                <div className="w-32 rounded border-dashed border-2 border-success  ring-offset-2 ">
                  <img
                    src={image}
                    alt="Captured Image"
                    className="h-[140px] w-[20vw]  rounded"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className=" mt-2 mb-2 flex ">
              <div className="avatar ">
                <div className=" w-32 flex  justify-center items-center rounded border-dashed border-2 border-success   ring-offset-2 text-center  font-semibold text-sm text-[#00bf6349]">
                  <IoMdPerson size={120} />
                </div>
              </div>
            </div>
          )}
          {image ? (
            <label
              className={` shadow cursor-pointer  font-semibold text-white px-[30px] rounde bg-[#00bf63] pb-1 rounded`}
              htmlFor="cameraInput"
            >
              Reupload
            </label>
          ) : (
            <label
              className={`shadow cursor-pointer  font-semibold text-white px-[38px] rounde pb-1 rounded bg-[#00bf63] `}
              htmlFor="cameraInput"
            >
              Upload
            </label>
          )}
          <input
            id="cameraInput"
            type="file"
            accept="image/*"
            style={{ display: "none" }} // Hide the input element
            onChange={handleImageChange}
          />
        </div>
        <form className="mt-5" onSubmit={teacherHandler}>
          <div className="flex justify-between items-center gap-5 mb-5">
            <input
              className="focus:outline-none  border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
              type="text"
              name="name"
              placeholder="Name"
              onChange={handleInputChange}
            />

            <input
              className="focus:outline-none  border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
              type="email"
              name="email"
              placeholder="Email"
              onChange={handleInputChange}
            />
          </div>
          <div className="flex justify-between items-center gap-5 mb-5">
            <select
              name="position"
              onChange={handleInputChange}
              className="focus:outline-none  border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
            >
              <option disabled selected>
                Designation
              </option>
              <option>Lecturer</option>
              <option>Assistant Professor</option>
              <option>Associate Professor</option>
              <option> Professor</option>
            </select>
            <select
              name="department"
              onChange={handleInputChange}
              className="focus:outline-none  border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
            >
              <option disabled selected>
                Faculty
              </option>
              {facultyData?.map((item) => (
                <option key={item?._id}>{item?.facultyName}</option>
              ))}
            </select>
          </div>
          <div className="flex justify-between items-center gap-5 mb-5">
            <input
              className="focus:outline-none  border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
              type="number"
              name="whatsappNumber"
              placeholder="What's App Number"
              onChange={handleInputChange}
            />

            <select
              name="gender"
              onChange={handleInputChange}
              className="focus:outline-none  border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
            >
              <option disabled selected>
                select gender
              </option>
              <option>Male</option>
              <option>Female</option>
            </select>
          </div>
          <div></div>
          {image &&
          formData?.name &&
          formData?.gender &&
          formData?.whatsappNumber &&
          formData?.department &&
          formData?.position &&
          formData?.email ? (
            <button
              className="bg-[#00bf63] mt-2 text-white font-semibold px-5 py-1 rounded shadow-lg"
              type="submit"
            >
              POST
            </button>
          ) : (
            <button className="bg-gray-400 mt-2 text-white font-semibold px-5 py-1 rounded shadow-lg">
              POST
            </button>
          )}
        </form>
      </div>
    </div>
  );
};

export default AddForm;
