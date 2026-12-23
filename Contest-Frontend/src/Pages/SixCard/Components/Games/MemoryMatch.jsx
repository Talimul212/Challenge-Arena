/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import Tabs from "../../../../Components/Common/Tabs";
import { COLORS, buzz, shuffle, useBest } from "./gameKit";
import { reportSolo } from "./onlineKit";
import { GameShell, Result, ScoreBar } from "./parts";

const FACES = ["📚", "🎓", "🧪", "💻", "🧮", "⚽", "🎨", "☕"];
const PAIRS = FACES.length;

const deal = () =>
  shuffle([...FACES, ...FACES]).map((face, id) => ({ id, face }));

const MODES = [
  ["one", "🙋 1 player"],
  ["two", "👥 2 players"],
];

const NAMES = ["Player 1", "Player 2"];

const MemoryMatch = ({ onExit }) => {
  const [mode, setMode] = useState("one");
  const [cards, setCards] = useState(deal);
  const [open, setOpen] = useState([]); // up to two cards face up
  const [owner, setOwner] = useState({}); // card id -> player who found it
  const [moves, setMoves] = useState(0);
  const [turn, setTurn] = useState(0);
  const [startedAt, setStartedAt] = useState(null);
  const [seconds, setSeconds] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [best, offerBest] = useBest("memory", true);
  const timer = useRef(null);

  const found = Object.keys(owner).length / 2;
  const isDone = found === PAIRS;
  const scores = [0, 1].map(
    (player) => Object.values(owner).filter((p) => p === player).length / 2,
  );

  useEffect(() => () => clearTimeout(timer.current), []);

  const tap = (card) => {
    if (open.length === 2 || open.includes(card.id) || card.id in owner) {
      return;
    }
    if (!startedAt) setStartedAt(Date.now());
    if (open.length === 0) {
      setOpen([card.id]);
      return;
    }
    const first = cards.find((one) => one.id === open[0]);
    setOpen([first.id, card.id]);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    if (first.face === card.face) {
      buzz(30);
      timer.current = setTimeout(() => {
        const nextOwner = { ...owner, [first.id]: turn, [card.id]: turn };
        setOwner(nextOwner);
        setOpen([]);
        if (Object.keys(nextOwner).length / 2 === PAIRS) {
          setSeconds(Math.max(1, Math.round((Date.now() - startedAt) / 1000)));
          if (mode === "one") {
            setIsNewBest(offerBest(nextMoves));
            reportSolo("memory", nextMoves);
          }
        }
      }, 350);
    } else {
      // No pair: both cards turn back, and in 2 players the turn passes.
      timer.current = setTimeout(() => {
        setOpen([]);
        if (mode === "two") setTurn((now) => 1 - now);
      }, 800);
    }
  };

  const restart = (nextMode = mode) => {
    clearTimeout(timer.current);
    setMode(nextMode);
    setCards(deal());
    setOpen([]);
    setOwner({});
    setMoves(0);
    setTurn(0);
    setStartedAt(null);
    setSeconds(0);
    setIsNewBest(false);
  };

  let result = null;
  if (isDone && mode === "one") {
    result = {
      emoji: isNewBest ? "🏆" : "🎉",
      title: isNewBest ? "New best score!" : "All pairs found!",
      text: `${moves} moves in ${seconds} seconds${
        best && !isNewBest ? ` · Your best: ${best} moves` : ""
      }`,
    };
  } else if (isDone) {
    const [a, b] = scores;
    result = {
      emoji: a === b ? "🤝" : "🏆",
      title: a === b ? "It's a draw!" : `${NAMES[a > b ? 0 : 1]} wins!`,
      text: `${a} – ${b} pairs`,
    };
  }

  return (
    <GameShell emoji="🃏" title="Memory match" game="memory" onExit={onExit}>
      <Tabs label="Players" options={MODES} value={mode} onChange={restart} />

      {mode === "two" ? (
        <ScoreBar
          turn={isDone ? -1 : turn}
          players={NAMES.map((name, i) => ({ name, score: scores[i] }))}
        />
      ) : (
        <div className="flex justify-center gap-2 text-[14px] font-semibold">
          <span className="h-9 px-3.5 rounded-full bg-white flex items-center">
            👆 {moves} moves
          </span>
          <span className="h-9 px-3.5 rounded-full bg-white flex items-center">
            🧩 {found} / {PAIRS} pairs
          </span>
          {best && (
            <span className="h-9 px-3.5 rounded-full bg-white flex items-center">
              🏆 {best}
            </span>
          )}
        </div>
      )}

      {result ? (
        <Result {...result} onAgain={() => restart()} />
      ) : (
        <>
          <p className="text-center text-[14px] ui-muted" aria-live="polite">
            {mode === "two"
              ? `${NAMES[turn]}: find a pair to play again`
              : "Tap two cards to find a pair"}
          </p>
          <div
            className="grid grid-cols-4 gap-2.5 w-full max-w-[380px] mx-auto"
            aria-label="Cards"
          >
            {cards.map((card) => {
              const isOpen = open.includes(card.id) || card.id in owner;
              const player = owner[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => tap(card)}
                  aria-label={isOpen ? card.face : "Hidden card"}
                  className="aspect-square [perspective:600px]"
                >
                  <span
                    className={`relative block w-full h-full duration-300 [transform-style:preserve-3d] ${
                      isOpen ? "[transform:rotateY(180deg)]" : ""
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#0F7A47] to-[#13985A] flex items-center justify-center text-white/80 text-[22px] font-bold [backface-visibility:hidden] shadow-[0_2px_6px_rgba(15,122,71,0.25)]"
                    >
                      ?
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 rounded-2xl bg-white flex items-center justify-center text-[34px] [backface-visibility:hidden] [transform:rotateY(180deg)]"
                      style={{
                        boxShadow:
                          player === undefined
                            ? "inset 0 0 0 2px #E3E9E6"
                            : `inset 0 0 0 3px ${COLORS[mode === "two" ? player : 0].color}`,
                        background:
                          player === undefined
                            ? "#fff"
                            : COLORS[mode === "two" ? player : 0].soft,
                      }}
                    >
                      {card.face}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </>
      )}
    </GameShell>
  );
};

export default MemoryMatch;
