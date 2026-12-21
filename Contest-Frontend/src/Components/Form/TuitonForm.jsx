/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/no-unescaped-entities */
import styled from "styled-components";
import { InputColor, primaryColor } from "../Color/Color";
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { addItem } from "../../features/campus/serviceApi";

const TuitonForm = ({ onDone }) => {
  const [formData, setFormData] = useState({ kind: "tutor" });
  const isSending = useRef(false);
  const dispatch = useDispatch();
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };
  const handleTuitons = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const item = await addItem(dispatch, "tuitions", formData);
    isSending.current = false;
    if (item) onDone();
  };
  return (
    <div>
      <p className="text-lg text-black font-bold ">Create tuiton post</p>

      <TuitionForm onSubmit={handleTuitons}>
        <FormField>
          <Input
            type="text"
            name="description"
            maxLength={500}
            required
            placeholder="Desription (course/subject)"
            onChange={handleInputChange}
          />
        </FormField>
        <FormField>
          <Input
            type="text"
            name="location"
            maxLength={120}
            required
            placeholder="Location (area,city)"
            onChange={handleInputChange}
          />
        </FormField>
        <div className=" w-full">
          <div className="justify-start items-start ">
            <label className="label cursor-pointer gap-3 justify-start">
              <input
                type="radio"
                name="kind"
                value="tutor"
                checked={formData.kind === "tutor"}
                onChange={handleInputChange}
                className="radio checked:checked:bg-[#00bf63]"
              />
              <span className="label-text text-[13px]">I'm the tutor</span>
            </label>
          </div>
          <div className="form-control">
            <label className="label cursor-pointer gap-3 justify-start">
              <input
                type="radio"
                name="kind"
                value="tutorNeed"
                checked={formData.kind === "tutorNeed"}
                onChange={handleInputChange}
                className="radio checked:bg-[#00bf63]"
              />
              <span className="label-text text-[13px]">I need tutor</span>
            </label>
          </div>
        </div>
        <Button type="submit">POST</Button>
      </TuitionForm>
    </div>
  );
};

export default TuitonForm;
export const TuitionForm = styled.form`
  margin-top: 6px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
  margin: 5px 0;
  width: 100%;
`;

export const Input = styled.input`
  padding: 15px;
  outline: 0;
  width: 89vw;
  border: none;
  height: 50px;
  background: ${InputColor};
`;

export const Button = styled.button`
  background-color: ${(props) => (props.disabled ? "gray" : primaryColor)};
  color: white;
  padding: 15px;
  border: none;
  width: 100%;

  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
`;
