/* eslint-disable react/prop-types */
import {
  LuCheck,
  LuClock,
  LuMapPin,
  LuMessageSquare,
  LuPhone,
  LuShare2,
  LuTrash2,
} from "react-icons/lu";
import Avatar from "../Common/Avatar";
import { dateTime } from "../../helpers/format";
import { share } from "../../helpers/share";
import { useOpenChat } from "../../hooks/useOpenChat";

const dayOf = (date) => new Date(date).toDateString();

// How soon the blood is needed, as a short label with its colors.
const urgency = (neededAt) => {
  const hours = (new Date(neededAt) - Date.now()) / 36e5;
  const tomorrow = new Date(Date.now() + 864e5);
  if (hours < 0) return ["Time passed", "bg-[#EEF1EF] text-[#4F5F57]"];
  if (hours <= 6) return ["Urgent", "bg-[#B42318] text-white"];
  if (dayOf(neededAt) === dayOf(Date.now()))
    return ["Today", "bg-[#FDECEC] text-[#B42318]"];
  if (dayOf(neededAt) === dayOf(tomorrow))
    return ["Tomorrow", "bg-[#FFF4E5] text-[#93530A]"];
  return ["Upcoming", "bg-[#E8F5FF] text-[#0A6AA8]"];
};

const BloodsCard = ({ item, isMine, onDelete, onClose }) => {
  const openChat = useOpenChat();
  const { bloodGroup, bags, author, location, neededAt, note, phone } = item;
  const title = `${bags} bag${bags > 1 ? "s" : ""} of ${bloodGroup} blood needed`;
  const [label, colors] = urgency(neededAt);
  const handleShare = () =>
    share(
      `${title}\nPlace: ${location}\nTime: ${dateTime(neededAt)}\nCall: ${phone}`,
    );
  return (
    <div className="p-4">
      <div className="flex gap-3">
        <span className="w-14 h-14 shrink-0 rounded-2xl bg-[#FDECEC] text-[#B42318] flex flex-col items-center justify-center leading-none">
          <span className="text-[18px] font-bold">{bloodGroup}</span>
          <span className="text-[11px] font-semibold mt-1">
            {bags} bag{bags > 1 ? "s" : ""}
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <span
            className={`inline-block text-[11px] font-bold uppercase tracking-wide rounded-full px-2 py-0.5 ${colors}`}
          >
            {label}
          </span>
          <p className="text-[15px] font-semibold mt-1">{title}</p>
        </div>
        {isMine && (
          <button
            aria-label="Delete"
            className="w-11 h-11 -mt-1 -me-2 shrink-0 rounded-xl flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5]"
            onClick={onDelete}
          >
            <LuTrash2 size={20} aria-hidden="true" />
          </button>
        )}
      </div>
      <div className="text-[14px] text-[#3D4C44] mt-3 flex flex-col gap-1.5">
        <p className="flex items-center gap-2">
          <LuMapPin
            size={16}
            className="text-[#5B6B63] shrink-0"
            aria-hidden="true"
          />
          {location}
        </p>
        <p className="flex items-center gap-2">
          <LuClock
            size={16}
            className="text-[#5B6B63] shrink-0"
            aria-hidden="true"
          />
          Needed on {dateTime(neededAt)}
        </p>
      </div>
      {note && (
        <p className="text-[14px] leading-5 mt-2.5 rounded-xl bg-[#F4F7F5] px-3 py-2 break-words">
          {note}
        </p>
      )}
      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#E3E9E6]">
        <Avatar person={author} className="w-8 h-8 rounded-full" />
        <p className="flex-1 min-w-0 text-[12px] ui-muted truncate">
          {isMine ? "Your request" : author?.name || "Former student"} ·{" "}
          {dateTime(item.createdAt)}
        </p>
      </div>
      <div className="flex items-center gap-2 mt-3">
        {isMine ? (
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-[#E7F8EF] text-[#00703B] text-[15px] font-semibold"
          >
            <LuCheck size={18} aria-hidden="true" /> Mark as found
          </button>
        ) : (
          <a
            className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-[#0F7A47] text-white text-[15px] font-semibold"
            href={`tel:${phone}`}
          >
            <LuPhone size={16} aria-hidden="true" />
            {phone}
          </a>
        )}
        {!isMine && author && (
          <button
            aria-label="Message"
            className="w-11 h-11 shrink-0 rounded-xl bg-[#E8F5FF] text-[#0A6AA8] flex items-center justify-center"
            onClick={() => openChat(author._id)}
          >
            <LuMessageSquare size={18} aria-hidden="true" />
          </button>
        )}
        <button
          aria-label="Share"
          className="w-11 h-11 shrink-0 rounded-xl bg-[#F4F7F5] text-[#13201A] flex items-center justify-center"
          onClick={handleShare}
        >
          <LuShare2 size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export default BloodsCard;
