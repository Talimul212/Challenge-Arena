/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../../assets/logo/BU.png";
import Avatar from "../Common/Avatar";
import { shortDate, shortTime, staffLabel } from "../../helpers/format";

const dayOf = (date) => new Date(date).toDateString();
const when = (date) => {
  if (dayOf(date) === dayOf(Date.now())) return shortTime(date);
  if (dayOf(date) === dayOf(Date.now() - 864e5)) return "Yesterday";
  return shortDate(date);
};

// One chat in the list of messages. It glows for a moment when a new message
// comes in.
const ChatCard = ({ chat, myId }) => {
  const last = chat.lastMessage;
  const isClass = chat.kind === "class";
  const isStaff = chat.kind === "staff";
  const hasLogo = isClass || isStaff;
  const sender =
    last?.sender === myId
      ? "You: "
      : isClass && last?.senderName
        ? `${last.senderName.split(" ")[0]}: `
        : "";

  const [isFresh, setIsFresh] = useState(false);
  const lastTime = useRef(last?.createdAt);
  useEffect(() => {
    if (!last?.createdAt || lastTime.current === last.createdAt) {
      return undefined;
    }
    lastTime.current = last.createdAt;
    setIsFresh(true);
    const timer = setTimeout(() => setIsFresh(false), 1600);
    return () => clearTimeout(timer);
  }, [last?.createdAt]);

  return (
    <Link
      to={`/chatBox/${chat._id}`}
      className={`ui-card !p-3 flex items-center gap-3 active:scale-[0.99] duration-150 ${
        isFresh ? "ui-flash" : ""
      }`}
    >
      <span className="relative shrink-0">
        {hasLogo ? (
          <span className="w-12 h-12 rounded-full bg-[#F4F7F5] flex items-center justify-center overflow-hidden">
            <img src={logo} alt="" className="w-10 h-10 object-contain" />
          </span>
        ) : (
          <Avatar person={chat} className="w-12 h-12 rounded-full" />
        )}
        {hasLogo && (
          <span
            className="absolute -right-1 -bottom-1 w-6 h-6 rounded-full bg-white shadow-[0_1px_4px_rgba(19,32,26,0.18)] flex items-center justify-center text-[12px] leading-none"
            aria-hidden="true"
          >
            {isStaff ? "🏫" : "👥"}
          </span>
        )}
      </span>

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span
            className={`min-w-0 truncate text-[15px] leading-5 ${
              chat.isUnread ? "font-bold" : "font-semibold"
            }`}
          >
            {chat.title}
          </span>
          {isClass && (
            <span className="shrink-0 text-[11px] font-semibold text-[#0A6AA8] bg-[#E8F5FF] rounded-full px-2 py-0.5">
              Class
            </span>
          )}
          {isStaff && (
            <span className="shrink-0 text-[11px] font-semibold text-[#9A5B00] bg-[#FFF1DB] rounded-full px-2 py-0.5">
              {staffLabel(chat.staffRole)}
            </span>
          )}
          {last && (
            <span
              className={`ms-auto shrink-0 text-[12px] whitespace-nowrap ${
                chat.isUnread ? "font-semibold text-[#00703B]" : "ui-muted"
              }`}
            >
              {when(last.createdAt)}
            </span>
          )}
        </span>
        <span className="flex items-center gap-2 mt-1">
          <span
            className={`min-w-0 flex-1 truncate text-[14px] ${
              chat.isUnread ? "font-semibold text-[#13201A]" : "ui-muted"
            }`}
          >
            {last ? `${sender}${last.text}` : "Say hi to your class 👋"}
          </span>
          {chat.isUnread && (
            <span className="shrink-0 rounded-full bg-[#00BF63] text-white text-[11px] font-bold px-2 py-0.5">
              New
            </span>
          )}
        </span>
      </span>
    </Link>
  );
};

export default ChatCard;
