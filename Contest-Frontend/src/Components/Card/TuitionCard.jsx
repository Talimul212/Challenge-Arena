/* eslint-disable react/prop-types */
import { useDispatch, useSelector } from "react-redux";
import { TiMessages } from "react-icons/ti";
import { BsTrash } from "react-icons/bs";
import Avatar from "../Common/Avatar";
import { useOpenChat } from "../../hooks/useOpenChat";
import { removeItem } from "../../features/campus/serviceApi";

const TuitionCard = ({ item }) => {
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const { _id, author, description, location } = item;
  const isMine = author?._id === currentUser?._id;
  return (
    <div className="flex justify-between items-center me-3">
      <div
        role="alert"
        className="p-3 rounded-lg flex justify-start items-center gap-3 bg-white"
      >
        <Avatar
          person={author}
          className="w-16  rounded-full  ring-offset-base-100 ring-offset-[1px]"
        />
        <div className="">
          <h3 className="font-bold">{author?.name}</h3>
          <div>
            <p className=" text-sm break-words">{description}</p>
          </div>
          <h3 className="font-[500] text-[#38b6ff]">{location}</h3>
        </div>
      </div>
      {isMine ? (
        <button
          aria-label="Delete"
          className="text-gray-400 text-xl"
          onClick={() => removeItem(dispatch, "tuitions", _id)}
        >
          <BsTrash />
        </button>
      ) : (
        author && (
          <button
            aria-label="Message"
            className=" font-bold text-[#38b6ff] text-xl"
            onClick={() => openChat(author._id)}
          >
            <TiMessages />
          </button>
        )
      )}
    </div>
  );
};

export default TuitionCard;
