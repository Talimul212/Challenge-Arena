/* eslint-disable react/prop-types */
import { toast } from "react-toastify";
import Avatar from "../../../../Components/Common/Avatar";
import { GAME_INFO, acceptInvite, firstName, gameApi } from "./onlineKit";

// The pop-up for an invite, on any page: "Nila wants to play": Play or No.
const InviteToast = ({ invite, toastId, navigate }) => {
  const info = GAME_INFO[invite.game] || GAME_INFO.ttt;
  const play = () => {
    toast.dismiss(toastId);
    acceptInvite(invite._id, navigate);
  };
  const no = () => {
    toast.dismiss(toastId);
    gameApi.decline(invite._id).catch(() => {});
  };
  return (
    <div className="flex items-start gap-2.5">
      <Avatar person={invite.from} className="w-10 h-10 rounded-full" />
      <div className="min-w-0 flex-1">
        <p className="text-[14px] leading-5 text-[#13201A]">
          <b>{firstName(invite.from)}</b> wants to play {info.emoji}{" "}
          {info.title}
        </p>
        <div className="flex gap-2 mt-2">
          <button
            type="button"
            onClick={play}
            className="h-9 px-4 rounded-full bg-[#0F7A47] text-white text-[13px] font-semibold"
          >
            Play
          </button>
          <button
            type="button"
            onClick={no}
            className="h-9 px-3 rounded-full bg-[#F4F7F5] text-[#13201A] text-[13px] font-semibold"
          >
            No thanks
          </button>
        </div>
      </div>
    </div>
  );
};

export default InviteToast;
