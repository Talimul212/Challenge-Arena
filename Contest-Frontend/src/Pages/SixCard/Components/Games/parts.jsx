/* eslint-disable react/prop-types */
import { LuChevronLeft } from "react-icons/lu";
import { useSearchParams } from "react-router-dom";
import { COLORS } from "./gameKit";

// "Online" at the top of a game: play it with other students.
const OnlineButton = ({ game }) => {
  const [, setParams] = useSearchParams();
  return (
    <button
      type="button"
      onClick={() =>
        setParams({ online: game }, { state: { fromGames: true } })
      }
      className="ms-auto h-10 px-3.5 rounded-full bg-[#0F7A47] text-white text-[13px] font-semibold flex items-center gap-1.5 active:scale-95 duration-150 shadow-[0_2px_8px_rgba(15,122,71,0.25)]"
    >
      <span aria-hidden="true">🌐</span> Online
    </button>
  );
};

// The top of every game: back to all games, the game's name and, in a game
// that can be played online, the "Online" button.
export const GameShell = ({ emoji, title, onExit, game, children }) => (
  <div className="flex flex-col gap-4 pt-1 ui-fade">
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onExit}
        aria-label="Back to all games"
        className="w-11 h-11 shrink-0 rounded-full bg-white flex items-center justify-center shadow-[0_1px_2px_rgba(19,32,26,0.08)] active:scale-95 duration-150"
      >
        <LuChevronLeft size={22} />
      </button>
      <h2 className="text-[20px] font-bold leading-7 flex items-center gap-2">
        <span aria-hidden="true">{emoji}</span>
        {title}
      </h2>
      {game && <OnlineButton game={game} />}
    </div>
    {children}
  </div>
);

// Two score boxes; the player whose turn it is gets a colored border.
// players: [{ name, emoji, score }]
export const ScoreBar = ({ players, turn }) => (
  <div className="grid grid-cols-2 gap-2">
    {players.map((player, i) => (
      <div
        key={player.name}
        aria-current={turn === i ? "true" : undefined}
        className="rounded-2xl px-3 py-2 flex items-center justify-between gap-2 border-2 duration-200"
        style={{
          background: COLORS[i].soft,
          borderColor: turn === i ? COLORS[i].color : "transparent",
        }}
      >
        <span
          className="text-[14px] font-semibold truncate"
          style={{ color: COLORS[i].color }}
        >
          {player.emoji && <span aria-hidden="true">{player.emoji} </span>}
          {player.name}
        </span>
        <span className="text-[22px] font-bold tabular-nums text-[#13201A]">
          {player.score}
        </span>
      </div>
    ))}
  </div>
);

// The card at the end of a round.
export const Result = ({ emoji, title, text, onAgain, againLabel }) => (
  <div
    role="status"
    className="ui-card ui-up text-center flex flex-col items-center py-6"
  >
    <span className="text-[52px] leading-none ui-bounce" aria-hidden="true">
      {emoji}
    </span>
    <p className="text-[19px] font-bold mt-3">{title}</p>
    {text && <p className="text-[14px] leading-5 ui-muted mt-1">{text}</p>}
    <button
      type="button"
      onClick={onAgain}
      className="ui-btn mt-5 w-full max-w-[240px]"
    >
      {againLabel || "Play again"}
    </button>
  </div>
);
