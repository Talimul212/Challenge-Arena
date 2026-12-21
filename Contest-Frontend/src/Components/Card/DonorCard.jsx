/* eslint-disable react/prop-types */
import { CiLocationOn } from "react-icons/ci";
import { IoIosCall } from "react-icons/io";
import { TiMessages } from "react-icons/ti";
import Avatar from "../Common/Avatar";
import { useOpenChat } from "../../hooks/useOpenChat";

const DonorCard = ({ donor, isMine }) => {
  const openChat = useOpenChat();
  const { user, bloodGroup, location, phone } = donor;
  return (
    <div className="px-4  py-3">
      <div className="flex gap-4 items-center">
        <Avatar person={user} className="w-12 rounded-full" />
        <div className="min-w-0 flex-1">
          <p className="text-black truncate">{user.name}</p>
          <p className="flex justify-start items-center gap-1 text-sm text-gray-600">
            <CiLocationOn /> {location}
          </p>
        </div>
        <span className="indicator-item bg-[#38b6ff]  p-4 rounded-xl indicator-center badge text-white">
          {bloodGroup}
        </span>
      </div>
      <div className="flex  justify-start items-center gap-3 mt-2">
        {!isMine && (
          <button
            aria-label="Message"
            className="px-4 text-[#38b6ff]"
            onClick={() => openChat(user._id)}
          >
            <TiMessages size={22} />
          </button>
        )}
        <a
          className="w-[60vw] flex  py-1 text-sm justify-center items-center gap-3 bg-[#00bf63] text-white rounded-md "
          href={`tel:${phone}`}
        >
          <IoIosCall size={14} />
          {phone}
        </a>
      </div>
    </div>
  );
};

export default DonorCard;
