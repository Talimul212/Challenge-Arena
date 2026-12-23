import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { LuArrowLeft, LuCamera, LuUserPlus } from "react-icons/lu";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import LoaderHub from "../../Loader/LoaderHub";
import PageHead from "../../Common/PageHead";
import { uploadImage } from "../../../helpers/uploadImage";
import { addTeacherslist } from "../../../features/Teachers/serviceApi";
import {
  BTN_DARK,
  BTN_GHOST,
  BTN_LIGHT,
  INPUT,
  LABEL,
  PANEL,
} from "../../../helpers/ui";
import Dropdown from "../../Common/Dropdown";
import { useMyFaculty } from "../../../hooks/useMyFaculty";

const POSITIONS = [
  "Lecturer",
  "Assistant Professor",
  "Associate Professor",
  "Professor",
];

// The page that adds a teacher: a photo and six fields.
const AddForm = () => {
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();
  const isSending = useRef(false); // blocks a second tap while saving

  const myFaculties = useMyFaculty(); // not admins: their own department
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
  const facultyData = myFaculties;
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  const handleImageChange = (event) => {
    const picked = event.target.files[0];
    setFile(picked);
    if (!picked) return;
    const reader = new FileReader();
    reader.onloadend = () => setImage(reader.result);
    reader.readAsDataURL(picked);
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
    setIsSaving(true);
    const photoURL = await uploadImage(file);
    const isSaved =
      photoURL && (await addTeacherslist(dispatch, { ...formData, photoURL }));
    isSending.current = false;
    setIsSaving(false);
    if (isSaved) navigate("/UI/teachers");
  };
  return (
    <div className="space-y-5">
      <PageHead
        title="Add a teacher"
        note="They show in the teacher list at once and can be given courses."
      >
        <Link to="/UI/teachers" className={BTN_LIGHT}>
          <LuArrowLeft size={16} aria-hidden="true" />
          Back to teachers
        </Link>
      </PageHead>

      <form
        onSubmit={teacherHandler}
        noValidate
        className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]"
      >
        <div className={`${PANEL} flex flex-col items-center p-6 text-center`}>
          <label
            htmlFor="cameraInput"
            className="group relative grid h-40 w-40 cursor-pointer place-items-center overflow-hidden rounded-full bg-[#E3F6EB] text-[#0F7A47] ring-8 ring-white shadow-[0_16px_30px_-18px_rgba(16,40,28,0.6)] has-[:focus-visible]:ring-[#00bf63]/40"
          >
            {image ? (
              <img src={image} alt="" className="h-full w-full object-cover" />
            ) : (
              <LuCamera size={40} aria-hidden="true" />
            )}
            <span className="absolute inset-x-0 bottom-0 bg-[#0B1F14]/70 py-2 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
              {image ? "Change photo" : "Add photo"}
            </span>
            <input
              id="cameraInput"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleImageChange}
            />
          </label>
          <p className="mt-5 text-sm font-semibold text-[#0B1F14]">
            {image ? "Looks good" : "Add a clear photo"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {file
              ? file.name
              : "A face photo helps students know their teacher."}
          </p>
        </div>

        <div className={`${PANEL} p-6`}>
          <h3 className="text-[17px] font-bold tracking-tight text-[#0B1F14]">
            Basic Information
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={LABEL}>Full name</span>
              <input
                className={INPUT}
                type="text"
                name="name"
                placeholder="Name"
                autoComplete="off"
                onChange={handleInputChange}
              />
            </label>
            <label className="block">
              <span className={LABEL}>Email</span>
              <input
                className={INPUT}
                type="email"
                name="email"
                placeholder="name@example.com"
                autoComplete="off"
                onChange={handleInputChange}
              />
            </label>
            <label className="block">
              <span className={LABEL}>Designation</span>
              <Dropdown
                name="position"
                defaultValue=""
                onChange={handleInputChange}
                className={INPUT}
              >
                <option value="" disabled>
                  Choose a designation
                </option>
                {POSITIONS.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </Dropdown>
            </label>
            <label className="block">
              <span className={LABEL}>Faculty</span>
              <Dropdown
                name="department"
                defaultValue=""
                onChange={handleInputChange}
                className={INPUT}
              >
                <option value="" disabled>
                  Choose a faculty
                </option>
                {facultyData?.map((item) => (
                  <option key={item?._id}>{item?.facultyName}</option>
                ))}
              </Dropdown>
            </label>
            <label className="block">
              <span className={LABEL}>WhatsApp number</span>
              <input
                className={INPUT}
                type="number"
                name="whatsappNumber"
                placeholder="01700000000"
                onChange={handleInputChange}
              />
            </label>
            <label className="block">
              <span className={LABEL}>Gender</span>
              <Dropdown
                name="gender"
                defaultValue=""
                onChange={handleInputChange}
                className={INPUT}
              >
                <option value="" disabled>
                  Choose
                </option>
                <option>Male</option>
                <option>Female</option>
              </Dropdown>
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-5">
            <Link to="/UI/teachers" className={BTN_GHOST}>
              Cancel
            </Link>
            <button type="submit" disabled={isSaving} className={BTN_DARK}>
              <LuUserPlus size={16} aria-hidden="true" />
              {isSaving ? "Adding..." : "Add teacher"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddForm;
