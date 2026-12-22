import { Link, useNavigate } from "react-router-dom";
import { LuArrowLeft, LuCamera, LuImagePlus } from "react-icons/lu";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addItem } from "../../features/campus/serviceApi";
import { getFaculty } from "../../features/faculty/serviceApi";
import { uploadImage } from "../../helpers/uploadImage";
import { AD_CATEGORIES, categoryName } from "../Slider/FilterSlider";
const START = {
  title: "",
  category: "Books",
  price: "",
  department: "",
  description: "",
  option: "Sell",
};

const AdsForm = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { totalFaculty } = useSelector((state) => state?.faculty);
  const [image, setImage] = useState(null); // the preview
  const [file, setFile] = useState(null);
  const [formData, setFormData] = useState(START);
  const isSending = useRef(false);

  useEffect(() => {
    getFaculty(dispatch);
  }, [dispatch]);

  useEffect(() => {
    if (!file) return undefined;
    const url = URL.createObjectURL(file);
    setImage(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const handleImageChange = (event) => {
    if (event.target.files[0]) setFile(event.target.files[0]);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };
  // A second tap on "Donate it" or "Exchange" goes back to a price.
  const handleOption = (e) => {
    const { value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      option: prevData.option === value ? "Sell" : value,
      price: "",
    }));
  };
  const isSell = formData.option === "Sell";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    if (!file) {
      toast.error("Please add a photo");
      return;
    }
    isSending.current = true;
    const photoURL = await uploadImage(file);
    const ad =
      photoURL && (await addItem(dispatch, "ads", { ...formData, photoURL }));
    isSending.current = false;
    if (ad) navigate("/buySell");
  };

  return (
    <div className="min-h-screen bg-[#F4F7F5] pb-32">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[#E3E9E6]">
        <div className="max-w-xl mx-auto h-16 px-2 flex items-center gap-1">
          <Link
            to="/buySell"
            aria-label="Back"
            className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-[#F4F7F5]"
          >
            <LuArrowLeft size={22} aria-hidden="true" />
          </Link>
          <h1 className="text-[18px] font-bold">Create an ad</h1>
        </div>
      </header>

      <div className="max-w-xl mx-auto px-4 pt-4 flex flex-col gap-3">
        <label
          htmlFor="cameraInput"
          className="relative block ui-card !p-0 overflow-hidden cursor-pointer"
        >
          {image ? (
            <>
              <img
                src={image}
                alt="Your ad photo"
                className="w-full aspect-[4/3] object-cover"
              />
              <span className="absolute right-3 bottom-3 h-10 px-4 rounded-full bg-white/95 text-[14px] font-semibold flex items-center gap-2 shadow">
                <LuCamera size={16} aria-hidden="true" /> Change photo
              </span>
            </>
          ) : (
            <span className="aspect-[4/3] m-3 rounded-2xl border-2 border-dashed border-[#B9C6BF] flex flex-col items-center justify-center gap-2 text-[#00703B]">
              <LuImagePlus size={40} aria-hidden="true" />
              <span className="text-[15px] font-semibold">Add a photo</span>
              <span className="text-[13px] ui-muted">
                A square photo looks best
              </span>
            </span>
          )}
        </label>
        <input
          id="cameraInput"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageChange}
        />

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="ui-card flex flex-col gap-3">
            <div>
              <label className="ui-label" htmlFor="ad-title">
                Title
              </label>
              <input
                id="ad-title"
                className="ui-input"
                type="text"
                name="title"
                maxLength={120}
                required
                placeholder="Example: CSE231 Digital Design by Mano"
                value={formData.title}
                onChange={handleChange}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="min-w-0">
                <label className="ui-label" htmlFor="ad-department">
                  Department
                </label>
                <select
                  id="ad-department"
                  className="ui-input"
                  name="department"
                  aria-label="Department"
                  required
                  value={formData.department}
                  onChange={handleChange}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {totalFaculty?.map((faculty) => (
                    <option key={faculty._id} value={faculty.facultyName}>
                      {faculty.facultyName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label className="ui-label" htmlFor="ad-category">
                  Category
                </label>
                <select
                  id="ad-category"
                  className="ui-input"
                  name="category"
                  aria-label="Category"
                  value={formData.category}
                  onChange={handleChange}
                >
                  {AD_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {categoryName(category)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="ui-label" htmlFor="ad-price">
                Price (TK)
              </label>
              <input
                id="ad-price"
                className="ui-input disabled:text-[#4F5F57]"
                type={isSell ? "number" : "text"}
                name="price"
                min="1"
                required={isSell}
                disabled={!isSell}
                value={isSell ? formData.price : `${formData.option} it`}
                onChange={handleChange}
              />
              <div className="grid grid-cols-2 gap-2 mt-2">
                {[
                  ["Donate", "Donate it"],
                  ["Exchange", "Exchange"],
                ].map(([value, text]) => (
                  <label
                    key={value}
                    className={`flex items-center gap-2.5 min-h-[48px] px-3 rounded-[14px] border cursor-pointer text-[15px] ${
                      formData.option === value
                        ? "border-[#0F7A47] bg-[#E7F8EF] font-semibold"
                        : "border-[#D5DED9] bg-white"
                    }`}
                  >
                    <input
                      type="radio"
                      className="radio radio-sm radio-primary"
                      name="option"
                      value={value}
                      checked={formData.option === value}
                      onClick={handleOption}
                      readOnly
                    />
                    {text}
                  </label>
                ))}
              </div>
              <p className="text-[12px] ui-muted mt-1.5">
                Tap again to go back to a price.
              </p>
            </div>
            <div>
              <label className="ui-label" htmlFor="ad-description">
                Description
              </label>
              <textarea
                id="ad-description"
                className="ui-input !h-auto min-h-[110px] py-3"
                name="description"
                maxLength={1000}
                required
                value={formData.description}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="ui-card">
            <p className="text-[15px] font-bold mb-2">Tips to sell faster</p>
            <ul className="flex flex-col gap-1.5 text-[14px] text-[#3D4C44]">
              {[
                "Put your phone number in the description",
                "For a book, put the course code in the title",
                "Say if the item is new or used",
                "Upload a square photo for a better look",
              ].map((tip) => (
                <li key={tip} className="flex gap-2.5">
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full bg-[#00BF63] shrink-0"
                    aria-hidden="true"
                  />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="fixed bottom-0 inset-x-0 z-20 bg-white border-t border-[#E3E9E6] px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
            <div className="max-w-xl mx-auto">
              <button type="submit" className="ui-btn w-full">
                Post ad
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdsForm;
