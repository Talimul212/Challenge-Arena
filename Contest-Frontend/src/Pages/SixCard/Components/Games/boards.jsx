/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import Avatar from "../../../../Components/Common/Avatar";
import { shortDepartment } from "../../../../helpers/format";
import { COLORS, buzz } from "./gameKit";
import { firstName } from "./onlineKit";

// The boards of the online games. The server sends each player only what
// they may see. "me" is my seat in the match (0 or 1): my things are green,
// the other player's things are blue.
const colorOf = (seat, me) => COLORS[seat === me ? 0 : 1];
const MARKS = ["✕", "◯"];
const BOARD_CARD =
  "bg-white rounded-[26px] shadow-[0_1px_2px_rgba(19,32,26,0.06)] w-full max-w-[380px] mx-auto";

// The two players: me on the left. In turn games, a colored border shows
// whose turn it is.
export const Versus = ({ match, hasTurns }) => (
  <div className="grid grid-cols-2 gap-2">
    {[match.me, 1 - match.me].map((seat, side) => {
      const person = match.players[seat];
      const isTurn =
        hasTurns && match.status === "playing" && match.turn === seat;
      const { color, soft } = COLORS[side];
      return (
        <div
          key={seat}
          aria-current={isTurn ? "true" : undefined}
          className="rounded-2xl ps-2 pe-3 py-2 flex items-center gap-2 border-2 duration-200 min-w-0"
          style={{
            background: soft,
            borderColor: isTurn ? color : "transparent",
          }}
        >
          <Avatar person={person} className="w-9 h-9 rounded-full" />
          <span className="min-w-0 flex-1">
            <span
              className="block text-[14px] font-semibold leading-5 truncate"
              style={{ color }}
            >
              {side === 0 ? "You" : firstName(person)}
              {match.game === "ttt" && ` ${MARKS[seat]}`}
            </span>
            <span className="block text-[11px] leading-4 text-[#5B6B63] truncate">
              {isTurn
                ? "Playing now"
                : shortDepartment(person?.department || "")}
            </span>
          </span>
          {match.game !== "ttt" && (
            <span className="text-[22px] font-bold tabular-nums text-[#13201A]">
              {match.scores[seat]}
            </span>
          )}
        </div>
      );
    })}
  </div>
);

export const TttBoard = ({ match, canPlay, pending, onMove }) => {
  const { board, line } = match.state;
  return (
    <div
      role="grid"
      aria-label="Game board"
      className={`grid grid-cols-3 gap-2.5 p-2.5 ${BOARD_CARD} max-w-[360px]`}
    >
      {board.map((cell, i) => {
        const isPending = cell === null && pending?.cell === i;
        const seat = isPending ? match.me : cell;
        const color = seat === null ? null : colorOf(seat, match.me);
        const isWin = line?.includes(i);
        return (
          <button
            key={i}
            type="button"
            role="gridcell"
            aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}, ${
              seat === null ? "empty" : seat === match.me ? "yours" : "theirs"
            }`}
            disabled={!canPlay || cell !== null}
            onClick={() => onMove({ cell: i })}
            className="aspect-square rounded-2xl flex items-center justify-center text-[46px] font-bold leading-none duration-200 disabled:cursor-default active:scale-95"
            style={{
              background: isWin ? color.soft : "#F4F7F5",
              color: color?.color,
              boxShadow: isWin ? `inset 0 0 0 3px ${color.color}` : "none",
              opacity: isPending ? 0.5 : 1,
            }}
          >
            {seat !== null && <span className="ui-pop">{MARKS[seat]}</span>}
          </button>
        );
      })}
    </div>
  );
};

export const MemoryBoard = ({ match, canPlay, pending, onMove }) => {
  const { cards, owner, open, miss } = match.state;
  return (
    <div
      role="grid"
      aria-label="Cards"
      className="grid grid-cols-4 gap-2.5 w-full max-w-[380px] mx-auto"
    >
      {cards.map((face, i) => {
        const seat = owner[i];
        const isMiss = !!face && miss?.includes(i);
        const isTapped = !face && pending?.card === i;
        const ring =
          seat !== null
            ? colorOf(seat, match.me)
            : isMiss
              ? { color: "#E5484D", soft: "#FDECEC" }
              : { color: "#F5B544", soft: "#FFFFFF" };
        return (
          <button
            key={i}
            type="button"
            role="gridcell"
            onClick={() => onMove({ card: i })}
            disabled={!canPlay || seat !== null || open.includes(i)}
            aria-label={
              face ? `Card ${i + 1}, ${face}` : `Card ${i + 1}, hidden`
            }
            className="aspect-square [perspective:600px] disabled:cursor-default"
          >
            <span
              className={`relative block w-full h-full duration-300 [transform-style:preserve-3d] ${
                face ? "[transform:rotateY(180deg)]" : ""
              } ${isTapped ? "scale-95" : ""}`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#5B3FB0] to-[#7C5CD6] flex items-center justify-center text-white/80 text-[22px] font-bold [backface-visibility:hidden] shadow-[0_2px_6px_rgba(91,63,176,0.25)]"
              >
                ?
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl flex items-center justify-center text-[34px] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                style={{
                  background: ring.soft,
                  boxShadow: `inset 0 0 0 3px ${ring.color}`,
                }}
              >
                {face}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
};

// What happened in the last round of a race: "You got it!" or who was faster.
const LastPoint = ({ match, text }) => {
  const last = match.state.lastPoint;
  if (!last) return <p className="min-h-[32px]" />;
  const isMine = last.player === match.me;
  const name = firstName(match.players[last.player]);
  return (
    <p
      key={match.state.round}
      className="ui-pop mx-auto min-h-[32px] inline-flex items-center gap-1 px-3 rounded-full text-[13px] font-semibold"
      style={{
        background: COLORS[isMine ? 0 : 1].soft,
        color: COLORS[isMine ? 0 : 1].color,
      }}
    >
      {isMine ? "✅ You got it" : `⚡ ${name} was faster`} · {text(last)}
    </p>
  );
};

// A wrong answer: a short wait before the next try.
const useWrong = () => {
  const [isWrong, setIsWrong] = useState(false);
  useEffect(() => {
    if (!isWrong) return undefined;
    const timer = setTimeout(() => setIsWrong(false), 1200);
    return () => clearTimeout(timer);
  }, [isWrong]);
  return [
    isWrong,
    () => {
      buzz(90);
      setIsWrong(true);
    },
  ];
};

export const MathBoard = ({ match, canPlay, pending, onMove }) => {
  const { question, round } = match.state;
  const [isWrong, showWrong] = useWrong();
  const pick = async (choice) => {
    const result = await onMove({ round, choice });
    if (result?.isWrong) showWrong();
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <LastPoint
        match={match}
        text={(last) => `${last.text} = ${last.answer}`}
      />
      <div
        className={`${BOARD_CARD} p-5 text-center ${isWrong ? "ui-shake" : ""}`}
      >
        <p className="text-[13px] font-semibold ui-muted">
          {isWrong ? "Wrong! Wait a moment..." : `Question ${round + 1}`}
        </p>
        <p
          key={round}
          className="ui-pop text-[40px] font-bold tabular-nums leading-[52px] mt-1"
        >
          {question.text} = ?
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2.5 w-full max-w-[380px]">
        {question.choices.map((choice) => (
          <button
            key={`${round}-${choice}`}
            type="button"
            disabled={!canPlay || isWrong || !!pending}
            onClick={() => pick(choice)}
            className="h-16 rounded-2xl bg-white text-[26px] font-bold tabular-nums shadow-[0_1px_2px_rgba(19,32,26,0.08)] active:scale-95 duration-150 disabled:opacity-50"
          >
            {choice}
          </button>
        ))}
      </div>
    </div>
  );
};

export const WordsBoard = ({ match, canPlay, pending, onMove }) => {
  const { letters, clue, round } = match.state;
  const [answer, setAnswer] = useState("");
  const [isWrong, showWrong] = useWrong();
  useEffect(() => setAnswer(""), [round]);
  const check = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    const result = await onMove({ round, answer: answer.trim() });
    if (result?.isWrong) showWrong();
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <LastPoint match={match} text={(last) => last.word} />
      <div
        className={`${BOARD_CARD} p-4 text-center ${isWrong ? "ui-shake" : ""}`}
      >
        <div
          key={round}
          className="flex flex-wrap justify-center gap-1.5 ui-pop"
        >
          {letters.split("").map((letter, i) => (
            <span
              key={i}
              className="w-10 h-11 rounded-xl bg-[#E8F5FF] text-[#0A6AA8] text-[22px] font-bold flex items-center justify-center"
            >
              {letter}
            </span>
          ))}
        </div>
        <p className="text-[14px] leading-5 text-[#4F5F57] mt-3">💡 {clue}</p>
        <p className="text-[13px] font-semibold mt-1 min-h-[20px] text-[#E5484D]">
          {isWrong ? "Not that word. Try again!" : ""}
        </p>
      </div>
      <form onSubmit={check} className="flex gap-2 w-full max-w-[380px]">
        <input
          value={answer}
          onChange={(e) => setAnswer(e.target.value.toUpperCase())}
          maxLength={12}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-label="Your word"
          placeholder="Type the word"
          disabled={!canPlay}
          className="ui-input flex-1 tracking-[0.15em] font-bold uppercase"
        />
        <button
          type="submit"
          disabled={!canPlay || !!pending || !answer.trim()}
          className="ui-btn px-5 disabled:opacity-50"
        >
          Check
        </button>
      </form>
    </div>
  );
};
