/* eslint-disable react/prop-types */
import { LuMapPin, LuMessageSquare, LuPhone } from "react-icons/lu";
import Avatar from "../Common/Avatar";
import { useOpenChat } from "../../hooks/useOpenChat";

const DonorCard = ({ donor, isMine }) => {
  const openChat = useOpenChat();
  const { user, bloodGroup, location, phone } = donor;
  return (
    <div className="p-4">
      <div className="flex gap-3 items-center">
        <Avatar person={user} className="w-12 h-12 rounded-full" />
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold truncate">{user.name}</p>
          <p className="flex items-center gap-1.5 text-[13px] ui-muted">
            <LuMapPin size={14} aria-hidden="true" /> {location}
          </p>
        </div>
        <span className="w-12 h-12 shrink-0 rounded-2xl bg-[#FDECEC] text-[#B42318] flex items-center justify-center text-[16px] font-bold">
          {bloodGroup}
        </span>
      </div>
      <div className="flex items-center gap-2 mt-3">
        <a
          className="flex-1 h-11 flex items-center justify-center gap-2 rounded-xl bg-[#0F7A47] text-white text-[15px] font-semibold"
          href={`tel:${phone}`}
        >
          <LuPhone size={16} aria-hidden="true" />
          {phone}
        </a>
        {!isMine && (
          <button
            aria-label="Message"
            className="w-11 h-11 shrink-0 rounded-xl bg-[#E8F5FF] text-[#0A6AA8] flex items-center justify-center"
            onClick={() => openChat(user._id)}
          >
            <LuMessageSquare size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
};

export default DonorCard;
