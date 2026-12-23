/* eslint-disable react/prop-types */
// The small white pill under a message: the emoji people chose, and how many.
// Mine has a green ring. A tap opens the message menu.
const MessageReactions = ({ reactions, myId, isMine, onOpen }) => {
  if (!reactions?.length) return null;
  const counts = new Map();
  reactions.forEach((one) =>
    counts.set(one.emoji, (counts.get(one.emoji) || 0) + 1),
  );
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const hasMine = reactions.some((one) => String(one.by) === myId);
  const label = top.map(([emoji, count]) => `${emoji} ${count}`).join(", ");
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Reactions: ${label}`}
      className={`ui-pop relative z-[1] -mt-1.5 ${
        isMine ? "me-2" : "ms-2"
      } h-6 px-1.5 rounded-full bg-white flex items-center gap-0.5 text-[13px] leading-none shadow-[0_1px_3px_rgba(19,32,26,0.2)] ${
        hasMine ? "ring-1 ring-[#0F7A47]" : ""
      }`}
    >
      {top.slice(0, 3).map(([emoji]) => (
        <span key={emoji} aria-hidden="true">
          {emoji}
        </span>
      ))}
      {reactions.length > 1 && (
        <span
          className="text-[11px] font-semibold text-[#4F5F57] ms-0.5"
          aria-hidden="true"
        >
          {reactions.length}
        </span>
      )}
    </button>
  );
};

export default MessageReactions;
