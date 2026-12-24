/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import {
  LuBellDot,
  LuCheckCheck,
  LuFlag,
  LuInbox,
  LuMail,
  LuMessageCircle,
  LuReply,
  LuStar,
  LuTrash2,
} from "react-icons/lu";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import SearchBox from "../../../../Components/Common/SearchBox";
import Segments from "../../../../Components/Common/Segments";
import { dateTime, fromNow } from "../../../../helpers/format";
import { remove } from "../../../../helpers/send";
import { BTN_DARK, BTN_LIGHT, PANEL, plural } from "../../../../helpers/ui";
import { useSession } from "../../../../hooks/useSession";

const isReport = (item) => item.kind === "report";
const isFeedback = (item) => item.kind === "feedback";
const TOPICS = {
  idea: "💡 Idea",
  problem: "🐞 Problem",
  praise: "💚 Praise",
  other: "💬 Other",
};
const starsOf = (rating) =>
  "★".repeat(rating || 0) + "☆".repeat(5 - (rating || 0));

const Initial = ({ item, className = "h-10 w-10 text-sm" }) => (
  <span
    aria-hidden="true"
    className={`grid shrink-0 place-items-center rounded-full font-bold ${
      isReport(item)
        ? "bg-red-50 text-red-700"
        : isFeedback(item)
          ? "bg-amber-50 text-amber-700"
          : "bg-[#E3F6EB] text-[#0F7A47]"
    } ${className}`}
  >
    {item.name?.charAt(0)?.toUpperCase() || "?"}
  </span>
);

const KindChip = ({ item }) =>
  isFeedback(item) ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
      <LuStar size={11} aria-hidden="true" />
      Feedback
    </span>
  ) : isReport(item) ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-700">
      <LuFlag size={11} aria-hidden="true" />
      Report
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#E3F6EB] px-2 py-0.5 text-[11px] font-bold text-[#0F6B40]">
      <LuMail size={11} aria-hidden="true" />
      Contact
    </span>
  );

// The open message: who wrote it, the text, the reported chat and the
// buttons to answer or delete it.
const Reader = ({ item, onDelete }) => {
  const subject = isReport(item)
    ? "About your report in University Instructor"
    : isFeedback(item)
      ? "Thank you for your feedback on University Instructor"
      : "Re: your message to University Instructor";
  return (
    <article
      data-card
      aria-label={`Message from ${item.name}`}
      className={`${PANEL} flex min-h-[420px] flex-col p-6`}
    >
      <header className="flex flex-wrap items-start gap-4 border-b border-slate-100 pb-5">
        <Initial item={item} className="h-12 w-12 text-base" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <span className="text-lg font-bold text-[#0B1F14]">
              {item.name}
            </span>
            <KindChip item={item} />
          </p>
          {item.email && (
            <a
              href={`mailto:${item.email}`}
              className="text-sm font-semibold text-[#0F7A47] hover:underline"
            >
              {item.email}
            </a>
          )}
          <p className="mt-0.5 text-xs text-slate-500">
            {dateTime(item.createdAt)} · {fromNow(item.createdAt)}
          </p>
        </div>
      </header>

      {isFeedback(item) && (
        <p className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span
            className="text-lg tracking-wider text-amber-500"
            aria-label={`${item.rating} of 5 stars`}
          >
            {starsOf(item.rating)}
          </span>
          <b>{item.rating} of 5</b>
          {item.topic && <span>· {TOPICS[item.topic] || item.topic}</span>}
        </p>
      )}
      {item.aboutName && (
        <p className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-800">
          Reported a chat with <b>{item.aboutName}</b>
        </p>
      )}
      <p className="mt-5 whitespace-pre-wrap break-words text-[15px] leading-relaxed text-slate-800">
        {item.message}
      </p>

      {item.chat?.length > 0 && (
        <section
          aria-label="Last messages of the chat"
          className="mt-6 rounded-[22px] bg-slate-50 p-4 ring-1 ring-slate-100"
        >
          <h3 className="mb-3 flex items-center gap-1.5 text-xs font-bold text-slate-500">
            <LuMessageCircle size={13} aria-hidden="true" />
            Last messages of the chat
          </h3>
          <ul className="space-y-2">
            {item.chat.map((line, index) => {
              const isMine = line.name === item.name;
              return (
                <li
                  key={index}
                  className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                >
                  <span
                    className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                      isMine
                        ? "rounded-br-md bg-[#17603D] text-white"
                        : "rounded-bl-md bg-white text-slate-800 ring-1 ring-slate-200"
                    }`}
                  >
                    <span
                      className={`block text-[11px] font-bold ${isMine ? "text-white/70" : "text-slate-500"}`}
                    >
                      {line.name}
                    </span>
                    <span className="break-words">{line.text}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <footer className="mt-auto flex flex-wrap items-center justify-end gap-2 pt-6">
        <button
          type="button"
          title="Delete"
          onClick={onDelete}
          className={`${BTN_LIGHT} hover:bg-red-50 hover:text-red-700`}
        >
          <LuTrash2 size={15} aria-hidden="true" />
          Delete
        </button>
        {item.email && (
          <a
            href={`mailto:${item.email}?subject=${encodeURIComponent(subject)}`}
            className={BTN_DARK}
          >
            <LuReply size={15} aria-hidden="true" />
            Reply by email
          </a>
        )}
      </footer>
    </article>
  );
};

// True while this browser tab is on the screen.
const usePageVisible = () => {
  const [isVisible, setIsVisible] = useState(
    () => document.visibilityState === "visible",
  );
  useEffect(() => {
    const onChange = () => setIsVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);
  return isVisible;
};

// Messages from the Contact page and reported chats of the student app.
const Inbox = () => {
  const { inbox, loadInbox, newInbox, isNewInbox, markSeen, markAllSeen } =
    useSession();
  const { data, error } = inbox;
  const isVisible = usePageVisible();
  const [kind, setKind] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);

  const all = data || [];
  const reports = all.filter(isReport).length;
  const feedback = all.filter(isFeedback);
  const average = feedback.length
    ? (
        feedback.reduce((sum, item) => sum + (item.rating || 0), 0) /
        feedback.length
      ).toFixed(1)
    : null;
  const text = query.trim().toLowerCase();
  const shown = all.filter(
    (item) =>
      (kind === "all" || item.kind === kind) &&
      (!text ||
        `${item.name} ${item.email} ${item.message} ${item.aboutName || ""}`
          .toLowerCase()
          .includes(text)),
  );
  // The open message, or the newest one shown.
  const open = shown.find((item) => item._id === openId) || shown[0];

  // A message read on the screen for a moment is not new any more.
  const openKey = open?._id;
  const isOpenNew = !!open && isNewInbox(open);
  useEffect(() => {
    if (!openKey || !isOpenNew || !isVisible) return undefined;
    const timer = setTimeout(() => markSeen(openKey), 700);
    return () => clearTimeout(timer);
  }, [openKey, isOpenNew, isVisible, markSeen]);

  const handleDelete = async (item) => {
    if (await remove(`the message of ${item.name}`, `/inbox/${item._id}`)) {
      const index = shown.indexOf(item);
      setOpenId((shown[index + 1] || shown[index - 1])?._id || null);
      loadInbox();
    }
  };

  return (
    <div className="space-y-5">
      <PageHead
        title="Messages"
        note="Messages from the Contact page of the app, chats that students reported, and feedback from the app."
        chips={[
          { label: plural(all.length, "message"), Icon: LuInbox },
          { label: plural(reports, "report"), Icon: LuFlag },
          {
            label: average
              ? `${average} ★ · ${feedback.length} feedback`
              : "No feedback yet",
            Icon: LuStar,
          },
          { label: `${newInbox} new`, Icon: LuBellDot },
        ]}
      >
        {newInbox > 0 && (
          <button type="button" onClick={markAllSeen} className={BTN_LIGHT}>
            <LuCheckCheck size={15} aria-hidden="true" />
            Mark all as seen
          </button>
        )}
      </PageHead>

      <div className="flex flex-wrap items-center gap-3">
        <Segments
          label="Show"
          items={[
            { key: "all", label: "All", count: all.length },
            {
              key: "contact",
              label: "Contact",
              count: all.length - reports - feedback.length,
            },
            { key: "report", label: "Reports", count: reports },
            { key: "feedback", label: "Feedback", count: feedback.length },
          ]}
          value={kind}
          onChange={setKind}
        />
        <SearchBox
          value={query}
          onChange={setQuery}
          placeholder="Search messages"
          className="flex-1 sm:max-w-xs"
        />
      </div>

      {!shown.length ? (
        <div className={PANEL}>
          <EmptyState
            Icon={LuInbox}
            title={
              error ||
              (!data
                ? "Loading..."
                : all.length
                  ? "Nothing matches"
                  : "No messages")
            }
            note={
              data && !all.length && !error
                ? "You are all caught up. New messages show here and on the mail button at the top."
                : ""
            }
          />
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
          <ul
            aria-label="Message list"
            className={`${PANEL} max-h-[70vh] space-y-1 overflow-y-auto p-2`}
          >
            {shown.map((item) => {
              const isOn = item === open;
              const isNew = isNewInbox(item);
              return (
                <li key={item._id} className="flex items-start gap-1">
                  <button
                    type="button"
                    aria-current={isOn}
                    aria-label={`${isNew ? "New: " : ""}${item.name}`}
                    onClick={() => setOpenId(item._id)}
                    className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30 ${
                      isOn
                        ? "bg-[#17603D] text-white shadow-[0_10px_22px_-14px_rgba(23,96,61,0.9)]"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span className="relative shrink-0">
                      <Initial item={item} />
                      {isNew && (
                        <span
                          aria-hidden="true"
                          className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-red-600 ring-2 ring-white"
                        />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-sm font-bold">
                            {item.name}
                          </span>
                          {isNew && (
                            <span
                              className={`shrink-0 rounded-full px-1.5 text-[10px] font-bold uppercase leading-4 ${
                                isOn
                                  ? "bg-white/20 text-white"
                                  : "bg-red-50 text-red-700"
                              }`}
                            >
                              New
                            </span>
                          )}
                        </span>
                        <span
                          className={`shrink-0 text-[11px] ${isOn ? "text-white/60" : "text-slate-400"}`}
                        >
                          {fromNow(item.createdAt)}
                        </span>
                      </span>
                      <span
                        className={`mt-0.5 flex items-center gap-1 text-[11px] font-bold ${
                          isOn
                            ? "text-[#9BE15D]"
                            : isReport(item)
                              ? "text-red-700"
                              : isFeedback(item)
                                ? "text-amber-700"
                                : "text-[#0F7A47]"
                        }`}
                      >
                        {isReport(item)
                          ? "Report"
                          : isFeedback(item)
                            ? `Feedback · ${item.rating}★${item.topic ? ` · ${TOPICS[item.topic] || item.topic}` : ""}`
                            : "Contact"}
                        {item.aboutName && ` · about ${item.aboutName}`}
                      </span>
                      <span
                        className={`mt-1 line-clamp-2 break-words text-xs ${isOn ? "text-white/75" : "text-slate-500"}`}
                      >
                        {item.message}
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    title="Delete"
                    aria-label={`Delete the message of ${item.name}`}
                    onClick={() => handleDelete(item)}
                    className="mt-2 grid h-8 w-8 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                  >
                    <LuTrash2 size={15} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
          {open && <Reader item={open} onDelete={() => handleDelete(open)} />}
        </div>
      )}
    </div>
  );
};

export default Inbox;
