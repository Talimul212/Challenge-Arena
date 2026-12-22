/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import { LuBell } from "react-icons/lu";
import ListState from "../../../../Components/Common/ListState";
import { timeAgo } from "../../../../helpers/format";
import { useList } from "../../../../hooks/useList";
import {
  emojiOf,
  isForMe,
  markSeen,
  seenAt,
} from "../../../../hooks/useNotifications";

const Row = ({ item, isNew }) => (
  <Link
    to={item.link || "/buI/notifications"}
    className={`flex gap-3 items-center p-3 rounded-2xl bg-white duration-150 active:bg-[#F4F7F5] ${
      isNew
        ? "shadow-[0_0_0_1px_#BFE3CF]"
        : "shadow-[0_1px_2px_rgba(19,32,26,0.06)]"
    }`}
  >
    <span
      className="w-11 h-11 shrink-0 rounded-full bg-[#F4F7F5] flex items-center justify-center text-[20px] leading-none"
      aria-hidden="true"
    >
      {emojiOf(item)}
    </span>
    <div className="min-w-0 flex-1">
      <p
        className={`text-[15px] leading-5 break-words ${
          isNew ? "font-semibold text-[#13201A]" : "text-[#3D4C44]"
        }`}
      >
        {item.text}
      </p>
      <p
        className={`text-xs mt-0.5 ${
          isNew ? "text-[#00703B] font-semibold" : "ui-muted"
        }`}
      >
        {timeAgo(item.createdAt)}
      </p>
    </div>
    {isNew && (
      <span
        className="w-2.5 h-2.5 rounded-full bg-[#0F7A47] shrink-0"
        aria-label="New"
      />
    )}
  </Link>
);

const NotificationList = () => {
  const myId = useSelector((state) => state?.auth?.currentUser?._id);
  const { items: all, isLoading } = useList("notifications");
  // What was new when the page opened stays marked while the page is open.
  const [seenBefore] = useState(() => seenAt(myId));
  const items = all?.filter((item) => isForMe(item, myId));
  const isNew = (item) => new Date(item.createdAt).getTime() > seenBefore;
  const fresh = items?.filter(isNew) || [];
  const earlier = items?.filter((item) => !isNew(item)) || [];

  // Opening the page (and anything that comes while it is open) is "seen".
  useEffect(() => {
    markSeen(myId);
  }, [myId, all?.length]);
  // The pop-ups are on this page now.
  useEffect(() => {
    toast.dismiss();
  }, []);

  const heading = (text) => (
    <h2 className="text-[13px] font-semibold text-[#6B7A72] mt-1">{text}</h2>
  );
  return (
    <div className="mt-2">
      <ListState
        isLoading={isLoading}
        items={items}
        empty={{
          icon: LuBell,
          emoji: "🎉",
          title: "You are all caught up",
          text: "New exams, notices, posts, likes and comments show up here right away.",
        }}
      >
        <div className="flex flex-col gap-2.5">
          {!!fresh.length && heading(`New (${fresh.length})`)}
          {fresh.map((item) => (
            <Row key={item._id} item={item} isNew />
          ))}
          {!!fresh.length && !!earlier.length && heading("Earlier")}
          {earlier.map((item) => (
            <Row key={item._id} item={item} />
          ))}
        </div>
      </ListState>
    </div>
  );
};

export default NotificationList;
