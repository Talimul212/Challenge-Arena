/* eslint-disable react/prop-types */
import { Suspense, lazy } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import PageHero from "../../../../Components/Common/PageHero";
import { readBest } from "./gameKit";
import { ActiveMatch, InviteList, OnlineNow, TopThree } from "./Lobby";
import { useLobby } from "./onlineKit";

// Each game is downloaded only when it is opened.
const GAMES = [
  {
    id: "ttt",
    emoji: "⭕",
    title: "Tic-tac-toe",
    text: "Three in a row wins.",
    modes: "vs phone · online",
    background: "from-[#E7F8EF] to-[#F6FBF8]",
    Game: lazy(() => import("./TicTacToe")),
  },
  {
    id: "memory",
    emoji: "🃏",
    title: "Memory match",
    text: "Find all 8 pairs.",
    modes: "Solo · online",
    best: ["memory", "moves"],
    background: "from-[#F1ECFF] to-[#F9F7FF]",
    Game: lazy(() => import("./MemoryMatch")),
  },
  {
    id: "math",
    emoji: "⚡",
    title: "Quick math",
    text: "Beat the 60-second clock.",
    modes: "Solo · online",
    best: ["math", "right"],
    background: "from-[#FFF1DB] to-[#FFF9EF]",
    Game: lazy(() => import("./MathRace")),
  },
  {
    id: "words",
    emoji: "🔤",
    title: "Word scramble",
    text: "Fix the mixed-up words.",
    modes: "Solo · online",
    best: ["words", "points"],
    background: "from-[#E8F5FF] to-[#F5FAFF]",
    Game: lazy(() => import("./WordScramble")),
  },
];

const OnlineMatch = lazy(() => import("./OnlineMatch"));
const Leaderboard = lazy(() => import("./Leaderboard"));
const OnlinePlay = lazy(() =>
  import("./Lobby").then((module) => ({ default: module.OnlinePlay })),
);

const Loading = () => (
  <p role="status" className="py-16 text-center ui-muted">
    Loading the game...
  </p>
);

// Small games for a study break: alone or with a friend on one phone (no
// internet needed), or online with other students, for the leaderboard.
// The address says what is open: ?play=ttt, ?online=ttt, ?match=<id> or
// ?view=board, so the phone's back button works.
const Games = () => {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const open = GAMES.find((game) => game.id === params.get("play"));
  const onlineGame = GAMES.find((game) => game.id === params.get("online"));
  const matchId = params.get("match");

  // Opening a game adds a step, so the phone's back button returns here.
  const exit = () => {
    if (state?.fromGames) navigate(-1);
    else setParams({}, { replace: true });
  };

  let screen = null;
  if (matchId) screen = <OnlineMatch key="match" id={matchId} onExit={exit} />;
  else if (onlineGame)
    screen = <OnlinePlay game={onlineGame.id} onExit={exit} />;
  else if (params.get("view") === "board")
    screen = <Leaderboard onExit={exit} />;
  else if (open) screen = <open.Game onExit={exit} />;
  if (screen) return <Suspense fallback={<Loading />}>{screen}</Suspense>;

  return (
    <Hub onOpen={(next) => setParams(next, { state: { fromGames: true } })} />
  );
};

const Hub = ({ onOpen }) => {
  const { lobby, isFailed, reload } = useLobby();
  return (
    <div className="flex flex-col gap-4 pt-1">
      <PageHero
        name="Games"
        label="Study break"
        title="Play, win, climb the board"
        text="Play alone, with a friend on one phone, or online with students from the university."
        emoji="🎮"
        theme="violet"
      >
        <TopThree lobby={lobby} onOpen={() => onOpen({ view: "board" })} />
      </PageHero>

      <ActiveMatch active={lobby?.active} />
      <InviteList invites={lobby?.invites} onAnswer={reload} />
      <OnlineNow lobby={lobby} isFailed={isFailed} />

      <h3 className="mx-1 -mb-1 text-[17px] font-bold">🕹️ Pick a game</h3>

      <div className="grid grid-cols-2 gap-3">
        {GAMES.map((game) => {
          const best = game.best && readBest(game.best[0]);
          return (
            <button
              key={game.id}
              type="button"
              onClick={() => onOpen({ play: game.id })}
              className={`relative overflow-hidden text-left rounded-[22px] p-4 bg-gradient-to-br ${game.background} shadow-[0_1px_2px_rgba(19,32,26,0.06)] active:scale-[0.97] duration-150 flex flex-col min-h-[172px]`}
            >
              <span
                className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-[30px] leading-none shadow-[0_1px_3px_rgba(19,32,26,0.08)]"
                aria-hidden="true"
              >
                {game.emoji}
              </span>
              <span className="block text-[16px] font-bold leading-5 mt-3">
                {game.title}
              </span>
              <span className="block text-[13px] leading-[18px] text-[#4F5F57] mt-0.5">
                {game.text}
              </span>
              <span className="mt-auto pt-2 flex flex-wrap gap-1">
                <span className="inline-flex items-center h-6 px-2 rounded-full bg-white/80 text-[11px] font-semibold text-[#2B3A33]">
                  {game.modes}
                </span>
                {best && (
                  <span className="inline-flex items-center h-6 px-2 rounded-full bg-white/80 text-[11px] font-semibold text-[#9A5B00]">
                    🏆 {best} {game.best[1]}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-[12px] leading-4 ui-muted text-center px-6">
        Online win: 3 points · draw: 1 · each round alone: 1 (up to 20 a day).
        Your best scores alone go to the leaderboard too.
      </p>
    </div>
  );
};

export default Games;
