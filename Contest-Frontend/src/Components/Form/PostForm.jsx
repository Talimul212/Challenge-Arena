/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { IoIosCamera } from "react-icons/io";
import { Button, FormField, Input, TuitionForm } from "./TuitonForm";
import { addItem } from "../../features/campus/serviceApi";
import { uploadImage } from "../../helpers/uploadImage";

// A new post in the newsfeed: a text and, if wanted, a photo.
const PostForm = ({ onDone }) => {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const isSending = useRef(false);
  const dispatch = useDispatch();

  const handlePost = async (e) => {
    e.preventDefault();
    if (isSending.current) return;
    isSending.current = true;
    const photoURL = await uploadImage(file);
    const isReady = !file || photoURL; // the reason is already shown
    const post =
      isReady && (await addItem(dispatch, "posts", { text, photoURL }));
    isSending.current = false;
    if (post) onDone();
  };

  return (
    <div>
      <p className="text-lg text-black font-bold ">Create post</p>
      <TuitionForm onSubmit={handlePost}>
        <FormField>
          <Input
            type="text"
            name="text"
            placeholder="What is on your mind?"
            maxLength={2000}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </FormField>
        <label className="flex items-center gap-3 w-full py-3 text-gray-500 cursor-pointer">
          <IoIosCamera size={"25px"} />
          <span className="text-sm truncate">
            {file ? file.name : "Add a photo"}
          </span>
          <input
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
        </label>
        <Button type="submit">POST</Button>
      </TuitionForm>
    </div>
  );
};

export default PostForm;
