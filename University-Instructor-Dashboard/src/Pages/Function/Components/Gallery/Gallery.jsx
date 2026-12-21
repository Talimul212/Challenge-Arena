import { useRef, useState } from "react";
import { toast } from "react-toastify";
import RowActions from "../../../../Components/Common/RowActions";
import { vercel } from "../../../../helpers/api";
import { remove, send } from "../../../../helpers/send";
import { uploadImage } from "../../../../helpers/uploadImage";
import { useData } from "../../../../hooks/useData";
import { useSession } from "../../../../hooks/useSession";

const CATEGORIES = [
  "Tours",
  "Partys",
  "Contest",
  "BU day",
  "Seminer",
  "Exhibition",
  "Others",
];

const Gallery = () => {
  const { _id, role } = useSession();
  const { data, error, load } = useData("/gallery");
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({});
  const isSending = useRef(false); // blocks a second tap while saving
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result);
    };
    setFile(file);
    reader.readAsDataURL(file);
  };
  const isReady = image && formData.category && formData.description?.trim();
  const handlePhoto = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    if (!isReady) {
      toast.error("Please add a photo, a category and a description");
      return;
    }
    isSending.current = true;
    const form = e.currentTarget;
    const photoURL = await uploadImage(file);
    const isSaved =
      photoURL && (await send("post", "/gallery", { ...formData, photoURL }));
    isSending.current = false;
    if (!isSaved) return;
    form.reset();
    setFormData({});
    setFile(null);
    setImage(null);
    load();
  };
  const handleDelete = async (item) => {
    if (await remove("this photo", `/gallery/${item._id}`)) load();
  };
  return (
    <div className="me-6 mb-16">
      {role !== "teacher" && (
      <div className="bg-white w-full duration-700 rounded mt-2   shadow-md p-2">
        <div>
          {image ? (
            <div className=" mt-2 mb-2 flex justify-center">
              <div className=" ">
                <div className="rounded ring ring-success ring-offset-base-100 ring-offset-2">
                  <img
                    src={image}
                    alt="Captured Image"
                    className="h-[50vh] mx-auto rounded"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="duration-700 mt-2 mb-2 flex justify-center">
              <div className="">
                <div className=" rounded ring ring-success ring-offset-base-100 ring-offset-2 text-center pt-[40px] text-gray-300 font-semibold text-sm">
                  Upload Here
                </div>
              </div>
            </div>
          )}
          {image ? (
            <label
              className={`ms-[143px]  cursor-pointer  font-semibold text-white px-5 rounde bg-[#00bf63] pb-1 rounded`}
              htmlFor="cameraInput"
            >
              Reupload
            </label>
          ) : (
            <label
              className={`ms-[152px]  cursor-pointer  font-semibold text-white px-5 rounde pb-1 rounded bg-[#00bf63] `}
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
        <form className="mt-5" onSubmit={handlePhoto}>
          <div>
            <select
              name="category"
              aria-label="Category"
              defaultValue=""
              onChange={handleInputChange}
              className="focus:outline-none border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
            >
              <option value="" disabled>
                Category
              </option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <input
              className="focus:outline-none border-b-[1px] mb-2 w-full border-gray-400 focus-visible:no-underline"
              type="text"
              name="description"
              maxLength={300}
              placeholder="description"
              onChange={handleInputChange}
            />
          </div>

          {isReady ? (
            <button
              className="bg-[#00bf63] mt-2 text-white font-semibold px-3  py-[1px] shadow rounded"
              type="submit"
            >
              POST
            </button>
          ) : (
            <button className="bg-gray-400 mt-2 text-white font-semibold px-3  py-[1px] shadow rounded">
              POST
            </button>
          )}
        </form>
      </div>
      )}
      <div className="flex flex-wrap gap-4 mt-4">
        {data?.map((item) => (
          <div key={item._id} className="bg-white rounded shadow w-72">
            <img
              src={`${vercel}/images/${item.photoURL?.filename}`}
              alt={item.category}
              className="h-44 w-full object-cover rounded-t"
              loading="lazy"
            />
            <div className="p-3">
              <p className="text-[#00bf63] text-sm">{item.category}</p>
              <p className="break-words mb-2">{item.description}</p>
              {(role === "admin" || item.createdBy === _id) && (
                <RowActions className="" onDelete={() => handleDelete(item)} />
              )}
            </div>
          </div>
        ))}
        {!data?.length && (
          <p className="text-gray-400">
            {error || (data ? "No photos added yet" : "Loading...")}
          </p>
        )}
      </div>
    </div>
  );
};

export default Gallery;
