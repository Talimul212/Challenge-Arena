import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { IoMdAdd } from "react-icons/io";
import {
  Button,
  FormField,
  Input,
  TuitionForm,
} from "../../../../Components/Form/TuitonForm";
import { addItem } from "../../../../features/campus/serviceApi";

const MAX_OPTIONS = 6;

const CreatePoll = () => {
  const [text, setText] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const isSending = useRef(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleOption = (index, value) =>
    setOptions(options.map((old, i) => (i === index ? value : old)));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const poll = { kind: "poll", text, options };
    const post = await addItem(dispatch, "posts", poll);
    isSending.current = false;
    if (post) navigate("/buI/newsfeed");
  };

  return (
    <div className="mt-4 pb-20">
      <TuitionForm onSubmit={handleSubmit}>
        <FormField>
          <Input
            style={{ width: "100%" }}
            type="text"
            name="question"
            placeholder="Your question"
            maxLength={2000}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </FormField>
        {options.map((option, index) => (
          <FormField key={index}>
            <Input
              style={{ width: "100%" }}
              type="text"
              placeholder={`Option ${index + 1}`}
              maxLength={100}
              required={index < 2}
              value={option}
              onChange={(e) => handleOption(index, e.target.value)}
            />
          </FormField>
        ))}
        {options.length < MAX_OPTIONS && (
          <button
            type="button"
            className="flex items-center gap-2 w-full py-3 text-sm text-[#00bf63]"
            onClick={() => setOptions([...options, ""])}
          >
            <IoMdAdd size={"20px"} /> Add an option
          </button>
        )}
        <Button type="submit">POST</Button>
      </TuitionForm>
    </div>
  );
};

export default CreatePoll;
