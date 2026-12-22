import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuMessageCircle, LuSearch, LuUsers, LuX } from "react-icons/lu";
import EmptyState from "../Common/EmptyState";
import { getUser } from "../../features/users/serviceApi";
import LoaderHub from "../Loader/LoaderHub";
import Avatar from "../Common/Avatar";
import { useOpenChat } from "../../hooks/useOpenChat";
import { shortDepartment } from "../../helpers/format";

// Soft colors for the ring around each photo, so the list feels alive.
const RINGS = ["#BFE3CF", "#BFE0FF", "#F9C9DD", "#FFE1A8", "#D9CCFF"];

const ClassMateCard = () => {
  const { totalUser } = useSelector((state) => state?.user);
  const { currentUser } = useSelector((state) => state?.auth);
  const classChat = useSelector((state) =>
    state?.campus?.lists?.chats?.data?.find((chat) => chat.kind === "class"),
  );
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const [query, setQuery] = useState("");

  useEffect(() => {
    getUser(
      dispatch,
      currentUser.department,
      currentUser.batch,
      currentUser.semseter,
      currentUser._id,
    );
  }, [
    dispatch,
    currentUser.batch,
    currentUser.semseter,
    currentUser._id,
    currentUser.department,
  ]);

  if (!totalUser) return <LoaderHub type={"classMate"} />;

  const words = query.trim().toLowerCase();
  const shown = totalUser.filter(
    (person) =>
      !words ||
      person.name?.toLowerCase().includes(words) ||
      String(person.studentId).includes(words),
  );
  const count = totalUser.length;

  return (
    <div className="mt-2 flex flex-col gap-3">
      <section
        aria-label="Your batch"
        className="relative overflow-hidden rounded-[24px] p-4 text-white bg-gradient-to-br from-[#1FB36B] to-[#0B5E37]"
      >
        <span
          className="absolute -right-8 -top-10 w-36 h-36 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <span
          className="absolute right-16 -bottom-12 w-24 h-24 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <p className="relative text-[13px] font-semibold text-white/85">
          👥 Your batch
        </p>
        <h2 className="relative text-[21px] font-bold leading-7 mt-0.5 truncate">
          {currentUser.batch}
        </h2>
        <p className="relative text-[13px] text-white/85">
          {shortDepartment(currentUser.department || "")} · {count} classmate
          {count === 1 ? "" : "s"}
        </p>
        <div className="relative flex items-center justify-between gap-3 mt-3.5">
          <div className="flex items-center" aria-hidden="true">
            {totalUser.slice(0, 5).map((person, i) => (
              <Avatar
                key={person._id}
                person={person}
                className={`w-9 h-9 rounded-full ring-2 ring-[#139B5B] ${i ? "-ml-2.5" : ""}`}
              />
            ))}
            {count > 5 && (
              <span className="-ml-2.5 w-9 h-9 rounded-full bg-white text-[#0B5E37] ring-2 ring-[#139B5B] text-[12px] font-bold flex items-center justify-center">
                +{count - 5}
              </span>
            )}
          </div>
          <Link
            to={classChat ? `/chatBox/${classChat._id}` : "/buI/messages"}
            state={{ from: "/buI/classmate" }}
            className="h-10 px-4 shrink-0 rounded-full bg-white text-[#0B5E37] text-[14px] font-semibold flex items-center gap-1.5 active:scale-[0.97] duration-150"
          >
            💬 Class chat
          </Link>
        </div>
      </section>

      {count === 0 && (
        <EmptyState
          icon={LuUsers}
          emoji="👋"
          title="No classmates yet"
          text="When students from your batch join the app, they will show up here."
        />
      )}

      {count > 5 && (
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
            placeholder="Search by name or ID"
            aria-label="Search classmates"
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

      <ul className="flex flex-col gap-2.5" aria-label="Classmates">
        {shown.map((person, i) => (
          <li
            key={person._id}
            className="ui-card !p-3 flex items-center gap-3"
            data-classmate
          >
            <span
              className="shrink-0 rounded-full p-[3px]"
              style={{ background: RINGS[i % RINGS.length] }}
            >
              <Avatar
                person={person}
                className="w-12 h-12 rounded-full ring-2 ring-white"
              />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-[15px] font-semibold truncate">
                {person.name}
              </h3>
              <span className="inline-block mt-0.5 text-[12px] font-medium text-[#4F5F57] bg-[#F0F2F1] rounded-full px-2 py-0.5">
                ID {person.studentId}
              </span>
            </div>
            <button
              type="button"
              aria-label={`Message ${person.name}`}
              onClick={() => openChat(person._id)}
              className="h-10 px-3.5 shrink-0 rounded-full bg-[#E7F8EF] text-[#00703B] text-[13px] font-semibold flex items-center gap-1.5 active:scale-[0.96] duration-150"
            >
              <LuMessageCircle size={17} aria-hidden="true" />
              Message
            </button>
          </li>
        ))}
      </ul>
      {words && !shown.length && (
        <p className="text-center text-[14px] ui-muted py-6">
          No classmate called &ldquo;{query.trim()}&rdquo;
        </p>
      )}
    </div>
  );
};

export default ClassMateCard;
