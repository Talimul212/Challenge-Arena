/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/no-unescaped-entities */
import styled from "styled-components";
import { InputColor, primaryColor } from "../Color/Color";

// These styles are shared by the post, tuition, blood and poll forms.
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { addItem } from "../../features/campus/serviceApi";

const TuitonForm = ({ onDone, startKind = "tutor" }) => {
  const [formData, setFormData] = useState({ kind: startKind });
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
      <TuitionForm onSubmit={handleTuitons}>
        <FormField>
          <Input
            type="text"
            name="description"
            maxLength={500}
            required
            aria-label="Description"
            placeholder="Description (course or subject)"
            onChange={handleInputChange}
          />
        </FormField>
        <FormField>
          <Input
            type="text"
            name="location"
            maxLength={120}
            required
            aria-label="Location"
            placeholder="Location (area, city)"
            onChange={handleInputChange}
          />
        </FormField>
        <fieldset className="w-full grid grid-cols-2 gap-2 my-2">
          <legend className="ui-label mb-2">Who are you?</legend>
          {[
            ["tutor", "I'm the tutor"],
            ["tutorNeed", "I need a tutor"],
          ].map(([value, text]) => (
            <label
              key={value}
              className={`flex items-center gap-2.5 min-h-[52px] px-3 rounded-[14px] border cursor-pointer text-[15px] ${
                formData.kind === value
                  ? "border-[#0F7A47] bg-[#E7F8EF] font-semibold"
                  : "border-[#D5DED9]"
              }`}
            >
              <input
                type="radio"
                name="kind"
                value={value}
                checked={formData.kind === value}
                onChange={handleInputChange}
                className="radio radio-sm radio-primary"
              />
              {text}
            </label>
          ))}
        </fieldset>
        <Button type="submit">Post</Button>
      </TuitionForm>
    </div>
  );
};

export default TuitonForm;
export const TuitionForm = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
  margin: 4px 0;
  width: 100%;
`;

export const Input = styled.input`
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  font-size: 16px;
  border: 1px solid #d5ded9;
  border-radius: 14px;
  background: ${InputColor};
  color: #13201a;
  box-sizing: border-box;
  &::placeholder {
    color: #6b7a72;
  }
`;

export const Button = styled.button`
  width: 100%;
  min-height: 52px;
  margin-top: 10px;
  border: none;
  border-radius: 16px;
  font-size: 16px;
  font-weight: 600;
  background-color: ${(props) => (props.disabled ? "#C9D3CE" : primaryColor)};
  color: ${(props) => (props.disabled ? "#4F5F57" : "white")};
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
`;
