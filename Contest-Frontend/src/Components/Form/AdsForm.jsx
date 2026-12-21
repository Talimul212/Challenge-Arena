import { IoMdArrowBack } from "react-icons/io";
import { Link, useNavigate } from "react-router-dom";
import { FaRegImage } from "react-icons/fa";
import { IoIosCamera } from "react-icons/io";
import { GoCheckCircleFill } from "react-icons/go";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { addItem } from "../../features/campus/serviceApi";
import { getFaculty } from "../../features/faculty/serviceApi";
import { uploadImage } from "../../helpers/uploadImage";
import { AD_CATEGORIES } from "../Slider/FilterSlider";
import {
  Button,
  Container,
  Div,
  Div1,
  Div2,
  Divim,
  FieldName,
  Form,
  FormField,
  Input,
  Title,
} from "../GobalStyle/AdsFormStyle";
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
    <Container>
      <Div>
        <Link to="/buySell">
          <IoMdArrowBack />
        </Link>
        <p>
          <span className="text-[#00bf63]">Create</span> an ad
        </p>
      </Div>
      {image ? (
        <Divim>
          <img
            src={image}
            alt="Captured Image"
            className="h-[180px] mt-[-20px]"
          />
        </Divim>
      ) : (
        <Div1>
          <FaRegImage size={"60px"} />
        </Div1>
      )}
      <Div2>
        {image ? (
          <label
            className={`ms-40  cursor-pointer  font-semibold text-white px-5 rounded  mt-0 bg-[#00bf63] `}
            htmlFor="cameraInput"
          >
            Reupload
          </label>
        ) : (
          <label htmlFor="cameraInput">
            <IoIosCamera size={"25px"} />
          </label>
        )}
        <input
          id="cameraInput"
          type="file"
          accept="image/*"
          style={{ display: "none" }} // Hide the input element
          onChange={handleImageChange}
        />
      </Div2>
      <Form onSubmit={handleSubmit}>
        <FormField>
          <FieldName>Title</FieldName>
          <Input
            type="text"
            name="title"
            maxLength={120}
            required
            value={formData.title}
            onChange={handleChange}
          />
        </FormField>
        <FormField>
          <FieldName>Department</FieldName>
          <div>
            <select
              className="w-full ms-[-5px] mt-1 border-b-[1px] text-sm  bg-transparent border-black"
              name="department"
              aria-label="Department"
              required
              value={formData.department}
              onChange={handleChange}
            >
              <option value="" disabled>
                Select Department
              </option>
              {totalFaculty?.map((faculty) => (
                <option key={faculty._id} value={faculty.facultyName}>
                  {faculty.facultyName}
                </option>
              ))}
            </select>
          </div>
        </FormField>
        <FormField>
          <FieldName>Category</FieldName>
          <div>
            <select
              className="w-full ms-[-5px] mt-1 border-b-[1px] text-sm  bg-transparent border-black"
              name="category"
              aria-label="Category"
              value={formData.category}
              onChange={handleChange}
            >
              {AD_CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
        </FormField>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "end",
            gap: "40px",
          }}
        >
          <FormField>
            <FieldName>Price</FieldName>
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignContent: "center",
                gap: "5px",
              }}
            >
              <Input
                type={isSell ? "number" : "text"}
                name="price"
                min="1"
                required={isSell}
                disabled={!isSell}
                value={isSell ? formData.price : `${formData.option} it`}
                onChange={handleChange}
              />

              <div
                style={{
                  top: "30px",
                  color: "gray",
                  fontWeight: "500",
                  marginBottom: "-6px",
                  display: "flex",
                  justifyContent: "end",
                  alignItems: "end",
                }}
              >
                TK
              </div>
            </div>
          </FormField>
          <FormField style={{ width: "40%", marginBottom: "-10px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "5px",
                color: "gray",
                fontWeight: "500",
                fontSize: "15px",
              }}
            >
              <label className="flex gap-4">
                <input
                  type="radio"
                  className=" cursor-pointer"
                  name="option"
                  value="Donate"
                  checked={formData.option === "Donate"}
                  onClick={handleOption}
                  readOnly
                />
                Donate it
              </label>
              <label className="flex gap-4">
                <input
                  type="radio"
                  name="option"
                  value="Exchange"
                  className=" cursor-pointer"
                  checked={formData.option === "Exchange"}
                  onClick={handleOption}
                  readOnly
                />
                Exchange
              </label>
            </div>
          </FormField>
        </div>
        <FormField>
          <FieldName>Description</FieldName>
          <Input
            type="text"
            name="description"
            maxLength={1000}
            required
            value={formData.description}
            onChange={handleChange}
          />
        </FormField>
        <div>
          <Title>Tips for faster sell:</Title>
          <ul
            style={{
              fontSize: "14px",
              color: "gray",
              fontWeight: "500",
              listStyle: "none",
              paddingLeft: "3px",
            }}
          >
            <li style={{ position: "relative", marginBottom: "2px" }}>
              &#9733; Put phone number on the description
            </li>
            <li style={{ position: "relative", marginBottom: "2px" }}>
              &#9733; For Book, enter course initial in title <br />
              <span style={{ marginLeft: "20px" }}>
                -Example: CSE231-Digital Design 5th Ed by Mano
              </span>
            </li>
            <li style={{ position: "relative", marginBottom: "2px" }}>
              &#9733; Mention if the item is new or used
            </li>
            <li>&#9733; Upload square picture for a better look</li>
          </ul>
        </div>
        <Button type="submit">
          <GoCheckCircleFill className="shadow-xl rounded-full" />
        </Button>
      </Form>
    </Container>
  );
};

export default AdsForm;
