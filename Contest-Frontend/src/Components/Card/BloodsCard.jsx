/* eslint-disable react/prop-types */
import { CiLocationOn } from "react-icons/ci";
import { IoMdTime } from "react-icons/io";
import { CiShare2 } from "react-icons/ci";
import { IoIosCall } from "react-icons/io";
import { BsTrash } from "react-icons/bs";
import { dateTime } from "../../helpers/format";
import { share } from "../../helpers/share";

const BloodsCard = ({ item, isMine, onDelete }) => {
  const { bloodGroup, bags, author, location, neededAt, note, phone } = item;
  const title = `${bags} Bag${bags > 1 ? "s" : ""} (${bloodGroup}) blood Needed`;
  const handleShare = () =>
    share(
      `${title}\nPlace: ${location}\nTime: ${dateTime(neededAt)}\nCall: ${phone}`
    );
  return (
    <div className="px-4  py-3">
      <div className="flex gap-4">
        <span className="indicator-item bg-[#38b6ff]  p-4 rounded-xl indicator-center badge text-white">
          {bloodGroup}
        </span>

        <div className="min-w-0 flex-1">
          <>{title}</>
          <p className=" text-xs text-gray-400">
            By {author?.name || "Former student"}, {dateTime(item.createdAt)}
          </p>
          <div className=" text-sm text-gray-600 my-4">
            <p className="flex justify-start items-center gap-1">
              <CiLocationOn /> {location}{" "}
            </p>{" "}
            <p className="flex justify-start items-center gap-1">
              <IoMdTime /> Needed on {dateTime(neededAt)}{" "}
            </p>{" "}
          </div>
          <p className="text-sm  text-red-500 break-words">{note}</p>
        </div>
        {isMine && (
          <button
            aria-label="Delete"
            className="text-gray-400 text-xl self-start"
            onClick={onDelete}
          >
            <BsTrash />
          </button>
        )}
      </div>
      <div className="flex  justify-start items-center gap-3">
        <button aria-label="Share" className="  p-4  " onClick={handleShare}>
          <CiShare2 size={22} />
        </button>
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

export default BloodsCard;
