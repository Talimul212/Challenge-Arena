/* eslint-disable no-undef */
/* eslint-disable react/prop-types */
/* eslint-disable react/no-unescaped-entities */
import { useEffect, useRef, useState } from "react";
import { IoIosCamera } from "react-icons/io";
import { IoPerson } from "react-icons/io5";
import {
  Button,
  ButtonCondidtion,
  Div2,
  DivPerson,
  Divim,
  FieldName,
  Form,
  FormField,
  Input,
} from "../GobalStyle/AdsFormStyle";
import { GoCheckCircleFill } from "react-icons/go";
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
      item.facultyName === (formData?.department || currentUser?.department)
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
      navigate("/")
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
      await updateUser(dispatch, newUser._id, JSON.stringify({ photoURL }), () =>
        navigate("/")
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
  return (
    <>
      {currentUser ? (
        <div>
          {image ? (
            <Divim>
              <img
                src={image}
                alt="Captured Image"
                className="h-[180px] mt-[-20px]"
              />
            </Divim>
          ) : (
            <Divim>
              <img
                src={`${vercel}/images/${currentUser?.photoURL?.filename}`}
                alt="Captured Image"
                className="h-[180px] mt-[-20px]"
              />
            </Divim>
          )}
          <Div2>
            <label
              className={`ms-40  cursor-pointer  font-semibold text-white px-5 rounded  mt-0 bg-[#00bf63] `}
              htmlFor="cameraInput"
            >
              Reupload
            </label>

            <input
              id="cameraInput"
              type="file"
              accept="image/*"
              style={{ display: "none" }} // Hide the input element
              onChange={handleImageChange}
            />
          </Div2>
          <Form onSubmit={handleUpdate}>
            <div className="flex gap-10">
              <FormField>
                <FieldName>Name</FieldName>
                <Input
                  type="text"
                  name="name"
                  minLength={2}
                  maxLength={80}
                  required
                  defaultValue={currentUser.name}
                  onChange={handleChange}
                />
              </FormField>
              <FormField>
                <FieldName>Student ID</FieldName>
                <Input
                  type="number"
                  name="studentId"
                  value={currentUser.studentId}
                  readOnly
                />
              </FormField>
            </div>
            <FormField>
              <FieldName>Department</FieldName>
              <div>
                <select
                  className="w-full bg-transparent ms-[-5px] mt-1 border-b-[1px] text-sm border-black"
                  name="department"
                  defaultValue={currentUser.department}
                  onChange={handleChange}
                >
                  <option
                    style={{ cursor: "not-allowed" }}
                    className="cursor-not-allowed text-gray-300"
                    value=""
                  >
                    Select Department
                  </option>
                  {facultyData?.map((item) => (
                    <option key={item?._id}>{item?.facultyName}</option>
                  ))}
                </select>
              </div>
            </FormField>
            <div className="flex gap-10">
              <FormField>
                <FieldName>Batch (th)</FieldName>
                <div>
                  <select
                    className=" bg-transparent w-full ms-[-5px] mt-1 border-b-[1px] text-sm border-black"
                    name="batch"
                    type="number"
                    value={formData.batch ?? currentUser.batch}
                    onChange={handleChange}
                  >
                    {batches?.length > 0 ? (
                      <>
                        <option
                          style={{ cursor: "not-allowed" }}
                          className="cursor-not-allowed text-gray-300"
                          value=""
                        >
                          Select the batch
                        </option>
                        {batches.map((item, index) => (
                          <option key={index} value={item}>
                            {item}
                          </option>
                        ))}
                      </>
                    ) : (
                      <option disabled selected>
                        Selcet department first
                      </option>
                    )}
                  </select>
                </div>
              </FormField>
              <FormField>
                <FieldName>Semseter (th)</FieldName>
                <div>
                  <select
                    className="w-full bg-transparent ms-[-5px] mt-1 border-b-[1px] text-sm border-black"
                    name="semester"
                    type="number"
                    defaultValue={currentUser.semseter}
                    onChange={handleChange}
                  >
                    <option
                      style={{ cursor: "not-allowed" }}
                      className="cursor-not-allowed text-gray-300"
                    >
                      Select the Semseter
                    </option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                    <option value="11">11</option>
                    <option value="12">12</option>
                  </select>
                </div>
              </FormField>
            </div>
            <div className="flex gap-10">
              <FormField>
                <FieldName>CGPA</FieldName>
                <div>
                  <Input
                    defaultValue={currentUser.cgpa}
                    type="number"
                    name="cgpa"
                    step="0.01"
                    min="0"
                    max="4"
                    onChange={handleChange}
                  />
                </div>
              </FormField>
              <FormField>
                <FieldName>Credits</FieldName>
                <div>
                  <Input
                    defaultValue={currentUser.credits}
                    type="number"
                    name="credits"
                    step="0.5"
                    min="0"
                    max="250"
                    onChange={handleChange}
                  />
                </div>
              </FormField>
            </div>
            <div className="mt-10">
              <ul
                style={{
                  fontSize: "13px",
                  color: "gray",
                  fontWeight: "500",
                  listStyle: "none",
                  paddingLeft: "3px",
                }}
              >
                <li
                  style={{
                    position: "relative",
                    marginBottom: "2px",
                    fontSize: "13px",
                  }}
                >
                  &#9733; Your CGPA, credits won't be public.
                </li>
                <li
                  style={{
                    marginBottom: "2px",
                    fontSize: "13px",
                  }}
                >
                  &#9733; These data are needed to give you relevant
                  suggestions.
                </li>
                <li className="text-[13px]">
                  &#9733; You can give fake data if you want{" "}
                </li>
              </ul>
            </div>

            <Button type="submit">
              <GoCheckCircleFill className="shadow-xl rounded-full " />
            </Button>
          </Form>
          <PasswordForm />
        </div>
      ) : (
        <div>
          {image ? (
            <Divim>
              <img
                src={image}
                alt="Captured Image"
                className="h-[180px] mt-[-20px]"
              />
            </Divim>
          ) : (
            <DivPerson>
              <IoPerson className="mt-7" size={"80px"} />
            </DivPerson>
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
              <label
                className="bg-white ms-56 p-2 rounded-full"
                htmlFor="cameraInput"
              >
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
            <div className="flex gap-10">
              <FormField>
                <FieldName>Name</FieldName>
                <Input
                  type="text"
                  name="name"
                  minLength={2}
                  maxLength={80}
                  required
                  value={formData.name}
                  onChange={handleChange}
                />
              </FormField>
              <FormField>
                <FieldName>Student ID</FieldName>
                <Input
                  type="number"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleChange}
                />
              </FormField>
            </div>

            <FormField>
              <FieldName>Department</FieldName>
              <div>
                <select
                  className="w-full bg-transparent ms-[-5px] mt-1 border-b-[1px] text-sm border-black"
                  name="department"
                  onChange={handleChange}
                >
                  <option
                    style={{ cursor: "not-allowed" }}
                    className="cursor-not-allowed text-gray-300"
                    value=""
                  >
                    Select Department
                  </option>
                  {facultyData?.map((item) => (
                    <option key={item?._id}>{item?.facultyName}</option>
                  ))}
                </select>
              </div>
            </FormField>

            <div className="flex gap-10">
              <FormField>
                <FieldName>Batch (th)</FieldName>
                <div>
                  <select
                    className=" bg-transparent w-full ms-[-5px] mt-1 border-b-[1px] text-sm border-black"
                    name="batch"
                    type="number"
                    onChange={handleChange}
                  >
                    {batches?.length > 0 ? (
                      <>
                        <option
                          style={{ cursor: "not-allowed" }}
                          className="cursor-not-allowed text-gray-300"
                          value=""
                        >
                          Select the batch
                        </option>
                        {batches.map((item, index) => (
                          <option key={index} value={item}>
                            {item}
                          </option>
                        ))}
                      </>
                    ) : (
                      <option disabled selected>
                        Selcet department first
                      </option>
                    )}
                  </select>
                </div>
              </FormField>
              <FormField>
                <FieldName>Semseter (th)</FieldName>
                <div>
                  <select
                    className="w-full bg-transparent ms-[-5px] mt-1 border-b-[1px] text-sm border-black"
                    name="semester"
                    type="number"
                    onChange={handleChange}
                  >
                    <option
                      style={{ cursor: "not-allowed" }}
                      className="cursor-not-allowed text-gray-300"
                    >
                      Select the Semseter
                    </option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                    <option value="11">11</option>
                    <option value="12">12</option>
                  </select>
                </div>
              </FormField>
            </div>
            <div className="flex gap-10">
              <FormField>
                <FieldName>CGPA</FieldName>
                <div>
                  <Input
                    type="number"
                    name="cgpa"
                    step="0.01"
                    min="0"
                    max="4"
                    onChange={handleChange}
                  />
                </div>
              </FormField>
              <FormField>
                <FieldName>Credits</FieldName>
                <div>
                  <Input
                    type="number"
                    name="credits"
                    step="0.5"
                    min="0"
                    max="250"
                    onChange={handleChange}
                  />
                </div>
              </FormField>
            </div>

            <div className="mt-10">
              <ul
                style={{
                  fontSize: "13px",
                  color: "gray",
                  fontWeight: "500",
                  listStyle: "none",
                  paddingLeft: "3px",
                }}
              >
                <li
                  style={{
                    position: "relative",
                    marginBottom: "2px",
                    fontSize: "13px",
                  }}
                >
                  &#9733; Your CGPA, credits won't be public.
                </li>

                <li
                  style={{
                    marginBottom: "2px",
                    fontSize: "13px",
                  }}
                >
                  &#9733; These data are needed to give you relevant
                  suggestions.
                </li>
                <li className="text-[13px]">
                  &#9733; You can give fake data if you want{" "}
                </li>
              </ul>
            </div>
            {!condition && image ? (
              <Button type="submit">
                <GoCheckCircleFill
                  className={`${condition ? "" : "shadow-xl rounded-full "}`}
                />
              </Button>
            ) : (
              <ButtonCondidtion>
                <GoCheckCircleFill
                  className={`${condition ? "" : "shadow-xl rounded-full "}`}
                />
              </ButtonCondidtion>
            )}
          </Form>
        </div>
      )}
    </>
  );
};

export default ProfileForm;
