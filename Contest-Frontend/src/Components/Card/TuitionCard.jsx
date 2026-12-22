/* eslint-disable react/prop-types */
import { useDispatch, useSelector } from "react-redux";
import { LuMapPin, LuMessageCircle, LuTrash2 } from "react-icons/lu";
import Avatar from "../Common/Avatar";
import MoreMenu from "../Common/MoreMenu";
import { useOpenChat } from "../../hooks/useOpenChat";
import { send } from "../../features/campus/serviceApi";
import { itemRemoved } from "../../features/campus/campusSlice";
import { timeAgo } from "../../helpers/format";

// Subjects found in the text, shown as small chips.
const SUBJECTS = [
  ["Math", "🧮", /math|algebra|geometry|calculus/i],
  ["Physics", "⚛️", /physics/i],
  ["Chemistry", "🧪", /chemistry/i],
  ["Biology", "🧬", /biology/i],
  ["English", "🔤", /english|ielts/i],
  ["Bangla", "📖", /bangla|bengali/i],
  ["ICT", "💻", /\bict\b|computer|programming|coding|python|c\+\+|java\b/i],
  ["Accounting", "📊", /account|finance|business/i],
  ["Admission", "🎯", /admission/i],
];
const LEVELS = [
  ["SSC", /\bssc\b|class (9|10|nine|ten)/i],
  ["HSC", /\bhsc\b|class (11|12)/i],
  ["Class 1-8", /class [1-8]\b/i],
];
const subjectsOf = (text = "") =>
  SUBJECTS.filter(([, , pattern]) => pattern.test(text));
const levelOf = (text = "") => LEVELS.find(([, pattern]) => pattern.test(text));

const KINDS = {
  tutor: {
    text: "🎓 Teaches",
    chip: "bg-[#E7F8EF] text-[#00703B]",
    edge: "bg-[#1FB36B]",
  },
  tutorNeed: {
    text: "🙋 Needs a tutor",
    chip: "bg-[#FFF1DB] text-[#9A5B00]",
    edge: "bg-[#F5A524]",
  },
};

const TuitionCard = ({ item }) => {
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const openChat = useOpenChat();
  const { _id, author, description, location, kind, createdAt } = item;
  const isMine = author?._id === currentUser?._id;
  const look = KINDS[kind] || KINDS.tutor;
  const subjects = subjectsOf(description);
  const level = levelOf(description);

  const deletePost = async () => {
    if (await send("delete", `/tuitions/${_id}`)) {
      dispatch(itemRemoved({ key: "tuitions", id: _id }));
    }
  };

  return (
    <li
      className="relative ui-card !p-0 overflow-visible list-none"
      data-tuition={kind}
    >
      <span
        className={`absolute left-0 top-4 bottom-4 w-1 rounded-r-full ${look.edge}`}
        aria-hidden="true"
      />
      <div className="p-3.5 ps-4">
        <div className="flex items-center gap-3">
          <Avatar person={author} className="w-11 h-11 rounded-full" />
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-semibold truncate">
              {author?.name || "Former student"}
            </h3>
            <p className="text-[12px] ui-muted">
              <span
                className={`inline-block rounded-full px-2 py-px font-semibold me-1.5 ${look.chip}`}
              >
                {look.text}
              </span>
              {createdAt && timeAgo(createdAt)}
            </p>
          </div>
          {isMine && (
            <MoreMenu
              label="Tuition post options"
              items={[
                {
                  label: "Delete post",
                  icon: LuTrash2,
                  isDanger: true,
                  confirm: "Delete this tuition post?",
                  onClick: deletePost,
                },
              ]}
            />
          )}
        </div>

        <p className="text-[15px] leading-[22px] break-words mt-2.5">
          {description}
        </p>

        {(subjects.length > 0 || level) && (
          <ul className="flex flex-wrap gap-1.5 mt-2.5" aria-label="Subjects">
            {subjects.map(([name, emoji]) => (
              <li
                key={name}
                className="text-[12px] font-semibold text-[#2B3A33] bg-[#F0F2F1] rounded-full px-2.5 py-1"
              >
                {emoji} {name}
              </li>
            ))}
            {level && (
              <li className="text-[12px] font-semibold text-[#5B3FB0] bg-[#F1ECFF] rounded-full px-2.5 py-1">
                🏫 {level[0]}
              </li>
            )}
          </ul>
        )}

        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-[#EEF1EF]">
          <p className="flex-1 min-w-0 flex items-center gap-1 text-[13px] font-semibold text-[#0A6AA8]">
            <LuMapPin size={15} className="shrink-0" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </p>
          {isMine ? (
            <span className="text-[12px] font-semibold text-[#4F5F57] bg-[#F0F2F1] rounded-full px-3 py-1.5">
              ✨ Your post
            </span>
          ) : (
            author && (
              <button
                type="button"
                aria-label={`Message ${author.name}`}
                className="h-10 px-4 shrink-0 rounded-full bg-[#0F7A47] text-white text-[13px] font-semibold flex items-center gap-1.5 active:scale-[0.96] duration-150"
                onClick={() => openChat(author._id)}
              >
                <LuMessageCircle size={17} aria-hidden="true" />
                Message
              </button>
            )
          )}
        </div>
      </div>
    </li>
  );
};

export default TuitionCard;
