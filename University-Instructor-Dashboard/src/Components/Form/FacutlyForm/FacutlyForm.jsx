import { useDispatch } from "react-redux";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
import { LuImagePlus } from "react-icons/lu";
import { uploadImage } from "../../../helpers/uploadImage";
import { addFaculty } from "../../../features/Faculty/serviceApi";
import { BTN_DARK, INPUT, LABEL } from "../../../helpers/ui";

// The "Add New Faculty" form: a logo, a name and the total credits.
const FacutlyForm = () => {
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [formData, setFormData] = useState({});
  const dispatch = useDispatch();
  const isSending = useRef(false); // blocks a second tap while saving
  const [isSaving, setIsSaving] = useState(false);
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
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    const form = e.currentTarget;
    if (!file || !formData.facultyName?.trim() || !formData.totalCredits) {
      toast.error("Please fill in every field and add a photo");
      return;
    }
    isSending.current = true;
    setIsSaving(true);
    const photoURL = await uploadImage(file);
    const formDataJson = {
      facultyName: formData.facultyName,
      totalCredits: parseInt(formData.totalCredits),
      photoURL: photoURL,
    };
    const isSaved = photoURL && (await addFaculty(dispatch, formDataJson));
    isSending.current = false;
    setIsSaving(false);
    if (!isSaved) return;
    form.reset();
    setFormData({});
    setFile(null);
    setImage(null);
  };
  return (
    <form className="mt-4 space-y-4" onSubmit={handleSubmit} noValidate>
      <label
        htmlFor="cameraInput"
        className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-3 transition hover:border-[#2E9E5B] hover:bg-[#F3FAF5] has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#00bf63]/25"
      >
        <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#E3F6EB] text-[#0F7A47]">
          {image ? (
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <LuImagePlus size={24} aria-hidden="true" />
          )}
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-[#0B1F14]">
            {image ? "Change the logo" : "Add the faculty logo"}
          </span>
          <span className="block text-xs text-slate-500">
            {file ? file.name : "A square picture looks best"}
          </span>
        </span>
        <input
          id="cameraInput"
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleImageChange}
        />
      </label>
      <label className="block">
        <span className={LABEL}>Faculty name</span>
        <input
          id="facultyName"
          className={INPUT}
          type="text"
          name="facultyName"
          placeholder="Bachelor of Law (LLB)"
          onChange={handleInputChange}
        />
      </label>
      <label className="block">
        <span className={LABEL}>Total credits</span>
        <input
          className={INPUT}
          type="number"
          min="1"
          name="totalCredits"
          placeholder="160"
          onChange={handleInputChange}
        />
      </label>
      <button
        type="submit"
        disabled={isSaving}
        className={`${BTN_DARK} w-full`}
      >
        {isSaving ? "Adding..." : "Add faculty"}
      </button>
    </form>
  );
};

export default FacutlyForm;
