import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuMessageCircle, LuSearch, LuX } from "react-icons/lu";
import ChatCard from "../../../../Components/Card/ChatCard";
import ListState from "../../../../Components/Common/ListState";
import { useList } from "../../../../hooks/useList";
import { loadList } from "../../../../features/campus/serviceApi";

const CHECK_EVERY = 8 * 1000;

const Messages = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const { items, isLoading } = useList("chats");
  const [query, setQuery] = useState("");

  // While this page is open, new messages show within a few seconds, even
  // when the live connection misses one.
  useEffect(() => {
    const check = () =>
      document.visibilityState === "visible" &&
      loadList(dispatch, "chats", undefined, { quiet: true });
    const timer = setInterval(check, CHECK_EVERY);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [dispatch]);

  const unread = items?.filter((chat) => chat.isUnread).length || 0;
  const words = query.trim().toLowerCase();
  const shown = words
    ? items?.filter((chat) => chat.title?.toLowerCase().includes(words))
    : items;

  return (
    <div className="mt-2 flex flex-col gap-3">
      {!!items?.length && (
        <div className="flex items-center justify-between gap-3 mx-1">
          <p className="text-[14px] ui-muted">
            {items.length} chat{items.length === 1 ? "" : "s"}
            {unread > 0 && (
              <span className="font-semibold text-[#00703B]">
                {" "}
                · {unread} new
              </span>
            )}
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F8EF] px-2.5 py-1 text-[12px] font-semibold text-[#00703B]">
            <span className="relative flex w-2 h-2" aria-hidden="true">
              <span className="absolute inset-0 rounded-full bg-[#00BF63] opacity-60 motion-safe:animate-ping" />
              <span className="relative w-2 h-2 rounded-full bg-[#00BF63]" />
            </span>
            Live
          </span>
        </div>
      )}

      {items?.length > 3 && (
        <label className="relative block">
          <LuSearch
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7A72]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats"
            aria-label="Search chats"
            className="ui-input !ps-11 !pe-11"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl flex items-center justify-center text-[#5B6B63]"
            >
              <LuX size={18} aria-hidden="true" />
            </button>
          )}
        </label>
      )}

      <ListState
        isLoading={isLoading}
        items={items}
        empty={{
          icon: LuMessageCircle,
          emoji: "👋",
          title: "No messages yet",
          text: "Say hi to a classmate. Your chats will show up here.",
          action: { label: "Find classmates", to: "/buI/classmate" },
        }}
      >
        <ul className="flex flex-col gap-2.5" aria-label="Chats">
          {shown?.map((chat) => (
            <li key={chat._id}>
              <ChatCard chat={chat} myId={currentUser?._id} />
            </li>
          ))}
        </ul>
        {words && !shown?.length && (
          <p className="text-center text-[14px] ui-muted py-6">
            No chat with &ldquo;{query.trim()}&rdquo;
          </p>
        )}
      </ListState>

      {!!items?.length && (
        <Link
          to="/buI/classmate"
          className="flex items-center gap-3 rounded-[22px] border-2 border-dashed border-[#CFE3D8] p-3.5 active:bg-[#F4F7F5] duration-150"
        >
          <span
            className="w-11 h-11 shrink-0 rounded-full bg-[#E7F8EF] flex items-center justify-center text-[20px] leading-none"
            aria-hidden="true"
          >
            ✏️
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold leading-5">
              New message
            </span>
            <span className="block text-[13px] ui-muted">
              Pick a classmate to start a chat
            </span>
          </span>
        </Link>
      )}
    </div>
  );
};

export default Messages;
