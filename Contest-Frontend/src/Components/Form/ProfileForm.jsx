/* eslint-disable no-undef */
/* eslint-disable react/prop-types */
/* eslint-disable react/no-unescaped-entities */
import { useEffect, useRef, useState } from "react";
import { LuCamera, LuLock, LuUser } from "react-icons/lu";
import { uploadImage } from "../../helpers/uploadImage";
import { useDispatch, useSelector } from "react-redux";
import { register, updateUser } from "../../features/auth/service";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { vercel } from "../../helpers/api";
import LoaderHub from "../Loader/LoaderHub";
import PasswordForm from "./PasswordForm";
import { getFaculty } from "../../features/faculty/serviceApi";

const isNumber = (value) => Number.isFinite(value);

const ProfileForm = ({ state }) => {
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({
    name: state?.name,
    studentId: parseInt(state?.studentId),
    password: state?.password,
    email: state?.email,
    gender: state?.gender,
    department: "",
    batch: null,
    semester: null,
    cgpa: null,
    credits: null,
  });
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { currentUser } = useSelector((state) => state?.auth);
  const isSending = useRef(false); // blocks a second tap while saving
  const { totalFaculty, isLoading } = useSelector((state) => state?.faculty);

  useEffect(() => {
    getFaculty(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"facultyCard"} />;
  }
  const facultyData = totalFaculty;

  const selectedFaculty = facultyData?.find(
    (item) =>
      item.facultyName === (formData?.department || currentUser?.department),
  );
  const batches = selectedFaculty ? selectedFaculty.batchlist : [];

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
  const handleChange = (e) => {
    const { name, value } = e.target;
    const parsedValue =
      name === "cgpa" || name === "credits"
        ? parseFloat(value)
        : name === "semester"
          ? parseInt(value)
          : value;
    setFormData((prevData) => ({
      ...prevData,
      // Batches belong to a department, so a new department needs a new batch.
      ...(name === "department" && { batch: "" }),
      [name]: parsedValue,
    }));
  };
  // Runs a save once, even when the button is tapped many times.
  const sendOnce = (save) => async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    await save();
    isSending.current = false;
  };
  const handleUpdate = sendOnce(async () => {
    const batch = formData.batch ?? currentUser.batch;
    if (!batch) {
      toast.error("Please select your batch");
      return;
    }
    const photoURL = await uploadImage(file);
    if (file && !photoURL) return; // the reason is already shown
    const formDataJson = JSON.stringify({
      batch,
      credits: isNumber(formData.credits)
        ? formData.credits
        : currentUser.credits,
      name: formData.name,
      gender: formData.gender,
      photoURL: photoURL || currentUser.photoURL,
      department: formData.department || currentUser.department,
      cgpa: isNumber(formData.cgpa) ? formData.cgpa : currentUser.cgpa,
      semseter: formData.semester || currentUser.semseter,
    });
    await updateUser(dispatch, currentUser._id, formDataJson, () =>
      navigate("/"),
    );
  });
  const handleSubmit = sendOnce(async () => {
    const formDataJson = JSON.stringify({
      batch: formData.batch,
      credits: formData.credits,
      name: formData.name,
      gender: formData.gender,
      email: formData.email,
      studentId: parseInt(formData.studentId),
      password: formData.password,
      department: formData.department,
      cgpa: formData.cgpa,
      semseter: formData.semester,
    });
    const newUser = await register(dispatch, formDataJson);
    if (!newUser) return;

    // Uploading needs a login, so the photo is added after the account exists.
    const photoURL = await uploadImage(file);
    if (photoURL) {
      await updateUser(
        dispatch,
        newUser._id,
        JSON.stringify({ photoURL }),
        () => navigate("/"),
      );
    } else {
      navigate("/");
    }
  });
  const condition =
    !formData?.name ||
    !formData?.studentId ||
    !formData?.password ||
    !formData?.gender ||
    !formData?.department ||
    !formData?.batch ||
    !formData?.semester ||
    !isNumber(formData?.cgpa) ||
    !isNumber(formData?.credits);
  const isEdit = !!currentUser;
  const savedPhoto = currentUser?.photoURL?.filename;
  const photo =
    image || (isEdit && savedPhoto ? `${vercel}/images/${savedPhoto}` : null);
  const semesters = Array.from({ length: 12 }, (_, i) => i + 1);

  return (
    <div className="flex flex-col gap-4 pb-28">
      <section className="flex flex-col items-center gap-2.5 pt-2 pb-1">
        <div className="relative w-[104px] h-[104px]">
          {photo ? (
            <img
              src={photo}
              alt="Your photo"
              className="w-full h-full rounded-full object-cover bg-white"
            />
          ) : (
            <div className="w-full h-full rounded-full bg-[#E7F8EF] text-[#00703B] flex items-center justify-center">
              <LuUser size={44} aria-hidden="true" />
            </div>
          )}
          <label
            htmlFor="cameraInput"
            className="absolute -right-1 -bottom-1 w-11 h-11 rounded-full border-[3px] border-[#F4F7F5] bg-[#0F7A47] text-white flex items-center justify-center cursor-pointer"
          >
            <LuCamera size={20} aria-hidden="true" />
            <span className="sr-only">
              {photo ? "Change photo" : "Add photo"}
            </span>
          </label>
          <input
            id="cameraInput"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageChange}
          />
        </div>
        <span className="text-[13px] ui-muted">
          {photo ? "Tap the camera to change your photo" : "Add a photo of you"}
        </span>
      </section>

      <form
        id="profileForm"
        onSubmit={isEdit ? handleUpdate : handleSubmit}
        className="ui-card flex flex-col gap-3.5"
      >
        <h2 className="text-base font-bold">About you</h2>
        <div>
          <label htmlFor="name" className="ui-label">
            Name
          </label>
          <input
            id="name"
            className="ui-input"
            type="text"
            name="name"
            minLength={2}
            maxLength={80}
            required
            {...(isEdit
              ? { defaultValue: currentUser.name }
              : { value: formData.name || "" })}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="studentId" className="ui-label">
            Student ID
          </label>
          <input
            id="studentId"
            className={`ui-input ${isEdit ? "text-[#5B6B63]" : ""}`}
            type="number"
            name="studentId"
            {...(isEdit
              ? { value: currentUser.studentId, readOnly: true }
              : { value: formData.studentId || "", onChange: handleChange })}
          />
        </div>
        <div>
          <label htmlFor="department" className="ui-label">
            Department
          </label>
          <select
            id="department"
            className="ui-input !text-[15px]"
            name="department"
            {...(isEdit && { defaultValue: currentUser.department })}
            onChange={handleChange}
          >
            <option value="">Select your department</option>
            {facultyData?.map((item) => (
              <option key={item?._id}>{item?.facultyName}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="batch" className="ui-label">
            Batch
          </label>
          <select
            id="batch"
            className="ui-input !text-[15px]"
            name="batch"
            value={formData.batch ?? (isEdit ? currentUser.batch : "")}
            onChange={handleChange}
          >
            {batches?.length > 0 ? (
              <>
                <option value="">Select your batch</option>
                {batches.map((item, index) => (
                  <option key={index} value={item}>
                    {item}
                  </option>
                ))}
              </>
            ) : (
              <option value="">Select your department first</option>
            )}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label htmlFor="semester" className="ui-label">
              Semester
            </label>
            <select
              id="semester"
              className="ui-input !px-2.5"
              name="semester"
              {...(isEdit && { defaultValue: currentUser.semseter })}
              onChange={handleChange}
            >
              <option value="">–</option>
              {semesters.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cgpa" className="ui-label">
              CGPA
            </label>
            <input
              id="cgpa"
              className="ui-input !px-3"
              type="number"
              name="cgpa"
              step="0.01"
              min="0"
              max="4"
              inputMode="decimal"
              {...(isEdit && { defaultValue: currentUser.cgpa })}
              onChange={handleChange}
            />
          </div>
          <div>
            <label htmlFor="credits" className="ui-label">
              Credits
            </label>
            <input
              id="credits"
              className="ui-input !px-3"
              type="number"
              name="credits"
              step="0.5"
              min="0"
              max="250"
              inputMode="decimal"
              {...(isEdit && { defaultValue: currentUser.credits })}
              onChange={handleChange}
            />
          </div>
        </div>
        <div className="flex gap-2.5 items-start p-3 rounded-[14px] bg-[#E7F8EF] text-[13px] leading-[19px]">
          <LuLock
            size={18}
            className="text-[#00703B] shrink-0 mt-px"
            aria-hidden="true"
          />
          <span>
            Your CGPA and credits are not public. They help the app show you
            useful suggestions. You can leave them as a guess.
          </span>
        </div>
        <div
          className="fixed inset-x-0 bottom-0 z-50 bg-white border-t border-[#E3E9E6] px-4 pt-3 pb-5"
          style={{ paddingBottom: "max(20px, env(safe-area-inset-bottom))" }}
        >
          <button
            type="submit"
            disabled={!isEdit && condition}
            className="ui-btn w-full max-w-xl mx-auto"
          >
            {isEdit ? "Save changes" : "Create account"}
          </button>
        </div>
      </form>

      {isEdit && <PasswordForm />}
    </div>
  );
};

export default ProfileForm;
