/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import logo from "../../assets/logo/BU.png";
import Avatar from "../Common/Avatar";
import { shortDate, shortTime } from "../../helpers/format";

const isToday = (date) =>
  new Date(date).toDateString() === new Date().toDateString();

// One chat in the list of messages.
const ChatCard = ({ chat, myId }) => {
  const last = chat.lastMessage;
  const sender =
    last?.sender === myId
      ? "You: "
      : chat.kind === "class" && last
      ? `${last.senderName}: `
      : "";
  const circle =
    "w-12 rounded-full ring ring-[#00bf63] ring-offset-base-100 ring-offset-[1px]";
  return (
    <Link to={`/chatBox/${chat._id}`}>
      <div
        role="alert"
        className="p-3 rounded-lg flex justify-between items-center bg-white shadow border-[1px] mb-3"
      >
        <div className="gap-4 flex min-w-0">
          {chat.kind === "class" ? (
            <div className="avatar">
              <div className={circle}>
                <img src={logo} alt="Class" />
              </div>
            </div>
          ) : (
            <Avatar person={chat} className={circle} />
          )}
          <div className="min-w-0">
            <h3 className="font-bold truncate">
              {chat.title}
              {chat.kind === "class" && (
                <span className="text-xs text-[#38b6ff]"> Class chat</span>
              )}
            </h3>
            <p
              className={`text-sm truncate ${
                chat.isUnread ? "font-bold text-black" : "text-gray-500"
              }`}
            >
              {last ? `${sender}${last.text}` : "No messages yet"}
            </p>
          </div>
        </div>
        {last && (
          <span className="text-xs text-gray-400 ms-2 whitespace-nowrap">
            {isToday(last.createdAt)
              ? shortTime(last.createdAt)
              : shortDate(last.createdAt)}
          </span>
        )}
      </div>
    </Link>
  );
};

export default ChatCard;
