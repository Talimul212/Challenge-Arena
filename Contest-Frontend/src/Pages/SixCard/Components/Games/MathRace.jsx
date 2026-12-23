/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import { LuX } from "react-icons/lu";
import Tabs from "../../../../Components/Common/Tabs";
import { useNoScroll } from "../../../../hooks/useOnlyOneMenu";
import { COLORS, buzz, random, shuffle, useBest } from "./gameKit";
import { reportSolo } from "./onlineKit";
import { GameShell, Result } from "./parts";

const SOLO_TIME = 60; // seconds
const WRONG_COST = 3; // seconds lost for a wrong answer
const DUEL_GOAL = 7; // points to win a duel
const WAIT = 1200; // ms a player waits after a wrong tap in a duel

// A question that gets a little harder as the score grows.
const makeQuestion = (level) => {
  const ops = ["+", "+", "−"];
  if (level >= 2) ops.push("×", "×");
  if (level >= 4) ops.push("÷");
  const op = ops[random(0, ops.length - 1)];
  const big = 10 + level * 5;
  let a;
  let b;
  let answer;
  if (op === "+") {
    a = random(1, big);
    b = random(1, big);
    answer = a + b;
  } else if (op === "−") {
    a = random(2, big + 5);
    b = random(1, a);
    answer = a - b;
  } else if (op === "×") {
    a = random(2, Math.min(12, 4 + level));
    b = random(2, 12);
    answer = a * b;
  } else {
    b = random(2, 9);
    answer = random(2, Math.min(12, 3 + level));
    a = b * answer;
  }
  const choices = new Set([answer]);
  const spread = Math.max(3, Math.round(answer * 0.15));
  while (choices.size < 4) {
    const near = answer + random(1, spread) * (Math.random() < 0.5 ? -1 : 1);
    if (near >= 0) choices.add(near);
  }
  return {
    id: Math.random(),
    text: `${a} ${op} ${b}`,
    answer,
    choices: shuffle([...choices]),
  };
};

const Choices = ({ question, onPick, isLocked, wrong, color }) => (
  <div className="grid grid-cols-2 gap-2.5">
    {question.choices.map((choice) => (
      <button
        key={`${question.id}-${choice}`}
        type="button"
        disabled={isLocked}
        onClick={() => onPick(choice)}
        className={`h-16 rounded-2xl bg-white text-[26px] font-bold tabular-nums shadow-[0_1px_2px_rgba(19,32,26,0.08)] active:scale-95 duration-150 disabled:opacity-50 ${
          wrong === choice ? "!bg-[#FDECEC] !text-[#B42318] animate-pulse" : ""
        }`}
        style={wrong === choice ? undefined : { color }}
      >
        {choice}
      </button>
    ))}
  </div>
);

// ---- Solo: as many as you can in 60 seconds ------------------------------

const Solo = () => {
  const [phase, setPhase] = useState("ready"); // ready, play, done
  const [question, setQuestion] = useState(() => makeQuestion(0));
  const [score, setScore] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [left, setLeft] = useState(SOLO_TIME);
  const [wrong, setWrong] = useState(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [best, offerBest] = useBest("math");
  const scoreRef = useRef(0);

  useEffect(() => {
    if (phase !== "play") return undefined;
    const tick = setInterval(() => {
      const rest = Math.max(0, (endsAt - Date.now()) / 1000);
      setLeft(rest);
      if (rest <= 0) {
        clearInterval(tick);
        setPhase("done");
        setIsNewBest(offerBest(scoreRef.current));
        reportSolo("math", scoreRef.current);
        buzz(80);
      }
    }, 100);
    return () => clearInterval(tick);
  }, [phase, endsAt, offerBest]);

  const start = () => {
    scoreRef.current = 0;
    setScore(0);
    setQuestion(makeQuestion(0));
    setWrong(null);
    setIsNewBest(false);
    setEndsAt(Date.now() + SOLO_TIME * 1000);
    setLeft(SOLO_TIME);
    setPhase("play");
  };

  const pick = (choice) => {
    if (choice === question.answer) {
      scoreRef.current += 1;
      setScore(scoreRef.current);
      setWrong(null);
      setQuestion(makeQuestion(Math.floor(scoreRef.current / 5)));
      buzz(15);
    } else {
      setWrong(choice);
      setEndsAt((now) => now - WRONG_COST * 1000);
      buzz(60);
    }
  };

  if (phase === "ready") {
    return (
      <div className="ui-card text-center flex flex-col items-center py-7 ui-up">
        <span className="text-[48px] leading-none ui-float" aria-hidden="true">
          ⏱️
        </span>
        <p className="text-[18px] font-bold mt-3">60 seconds. Go fast!</p>
        <p className="text-[14px] leading-5 ui-muted mt-1 max-w-[280px]">
          Tap the right answer. A wrong answer costs {WRONG_COST} seconds.
          {best ? ` Your best: ${best}.` : ""}
        </p>
        <button
          type="button"
          onClick={start}
          className="ui-btn mt-5 w-full max-w-[240px]"
        >
          Start
        </button>
      </div>
    );
  }

  if (phase === "done") {
    return (
      <Result
        emoji={isNewBest ? "🏆" : score >= 10 ? "🔥" : "👏"}
        title={isNewBest ? `New best: ${score}!` : `${score} right answers`}
        text={
          best && !isNewBest ? `Your best is ${best}.` : "Try again to beat it!"
        }
        onAgain={start}
      />
    );
  }

  const share = (left / SOLO_TIME) * 100;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <div
          className="flex-1 h-3 rounded-full bg-[#E3E9E6] overflow-hidden"
          role="progressbar"
          aria-label="Time left"
          aria-valuemin={0}
          aria-valuemax={SOLO_TIME}
          aria-valuenow={Math.ceil(left)}
        >
          <div
            className="h-full rounded-full duration-100"
            style={{
              width: `${share}%`,
              background: left < 10 ? "#E5484D" : "#0F7A47",
            }}
          />
        </div>
        <span className="w-12 text-right text-[15px] font-bold tabular-nums">
          {Math.ceil(left)}s
        </span>
      </div>
      <div className="ui-card text-center py-7">
        <p className="text-[13px] font-semibold text-[#00703B]">
          ✅ {score} right
        </p>
        <p
          key={question.id}
          className="text-[44px] font-bold tabular-nums mt-1 ui-pop"
          aria-live="polite"
        >
          {question.text}
        </p>
      </div>
      <Choices
        question={question}
        onPick={pick}
        wrong={wrong}
        color="#13201A"
      />
    </div>
  );
};

// ---- Duel: two players, one phone, face to face ---------------------------

const Half = ({ player, question, onPick, isLocked, wrong, flash, isTop }) => (
  <div
    className={`flex-1 flex flex-col justify-center gap-3 px-4 py-3 ${isTop ? "rotate-180" : ""}`}
    style={{ background: COLORS[player].soft }}
  >
    <p
      className="text-center text-[14px] font-semibold"
      style={{ color: COLORS[player].color }}
    >
      {isLocked ? "Oops! Wait a moment..." : `Player ${player + 1}`}
      {flash && " · +1 🎉"}
    </p>
    <p className="text-center text-[38px] font-bold tabular-nums leading-tight">
      {question.text}
    </p>
    <Choices
      question={question}
      onPick={onPick}
      isLocked={isLocked}
      wrong={wrong}
      color={COLORS[player].color}
    />
  </div>
);

const Duel = ({ onClose }) => {
  const [phase, setPhase] = useState("count"); // count, play, done
  const [count, setCount] = useState(3);
  const [question, setQuestion] = useState(() => makeQuestion(1));
  const [scores, setScores] = useState([0, 0]);
  const [lockedUntil, setLockedUntil] = useState([0, 0]);
  const [wrong, setWrong] = useState([null, null]);
  const [flash, setFlash] = useState(-1);
  const [, setNow] = useState(0);
  const isBusy = useRef(false);
  useNoScroll(true);

  useEffect(() => {
    if (phase !== "count") return undefined;
    if (count === 0) {
      setPhase("play");
      return undefined;
    }
    const timer = setTimeout(() => setCount((n) => n - 1), 700);
    return () => clearTimeout(timer);
  }, [phase, count]);

  // Redraw when a player's wait is over.
  useEffect(() => {
    const until = Math.max(...lockedUntil) - Date.now();
    if (until <= 0) return undefined;
    const timer = setTimeout(() => setNow(Date.now()), until + 20);
    return () => clearTimeout(timer);
  }, [lockedUntil]);

  const pick = useCallback(
    (player, choice) => {
      if (phase !== "play" || isBusy.current) return;
      if (lockedUntil[player] > Date.now()) return;
      if (choice !== question.answer) {
        buzz(60);
        setWrong((now) => now.map((w, i) => (i === player ? choice : w)));
        setLockedUntil((now) =>
          now.map((t, i) => (i === player ? Date.now() + WAIT : t)),
        );
        return;
      }
      buzz(25);
      isBusy.current = true;
      const next = scores.map((s, i) => (i === player ? s + 1 : s));
      setScores(next);
      setFlash(player);
      setTimeout(() => {
        isBusy.current = false;
        setFlash(-1);
        setWrong([null, null]);
        setLockedUntil([0, 0]);
        if (next[player] >= DUEL_GOAL) {
          setPhase("done");
          buzz(120);
        } else {
          setQuestion(makeQuestion(1 + Math.floor((next[0] + next[1]) / 4)));
        }
      }, 650);
    },
    [phase, lockedUntil, question, scores],
  );

  const again = () => {
    setScores([0, 0]);
    setQuestion(makeQuestion(1));
    setWrong([null, null]);
    setLockedUntil([0, 0]);
    setCount(3);
    setPhase("count");
  };

  const winner = scores[0] >= DUEL_GOAL ? 0 : 1;
  const now = Date.now();

  return (
    <div
      role="dialog"
      aria-label="Quick math duel"
      className="fixed inset-0 z-[130] flex flex-col bg-[#F4F7F5] select-none"
    >
      <Half
        isTop
        player={1}
        question={question}
        onPick={(choice) => pick(1, choice)}
        isLocked={phase !== "play" || lockedUntil[1] > now}
        wrong={wrong[1]}
        flash={flash === 1}
      />
      <div className="relative h-14 shrink-0 flex items-center justify-center gap-4 bg-white shadow-[0_0_12px_rgba(19,32,26,0.12)]">
        <span
          className="text-[22px] font-bold tabular-nums"
          style={{ color: COLORS[0].color }}
        >
          {scores[0]}
        </span>
        <span className="text-[12px] font-semibold ui-muted">
          first to {DUEL_GOAL}
        </span>
        <span
          className="text-[22px] font-bold tabular-nums rotate-180"
          style={{ color: COLORS[1].color }}
        >
          {scores[1]}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Stop the duel"
          className="absolute right-3 w-10 h-10 rounded-full bg-[#F4F7F5] flex items-center justify-center"
        >
          <LuX size={20} />
        </button>
      </div>
      <Half
        player={0}
        question={question}
        onPick={(choice) => pick(0, choice)}
        isLocked={phase !== "play" || lockedUntil[0] > now}
        wrong={wrong[0]}
        flash={flash === 0}
      />

      {phase === "count" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0E1A14]/40 ui-fade">
          <span
            key={count}
            className="w-28 h-28 rounded-full bg-white flex items-center justify-center text-[52px] font-bold ui-pop"
            aria-live="assertive"
          >
            {count || "Go!"}
          </span>
        </div>
      )}

      {phase === "done" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#0E1A14]/45 p-6 ui-fade">
          <div
            className={`w-full max-w-[320px] ${winner === 1 ? "rotate-180" : ""}`}
          >
            <Result
              emoji="🏆"
              title={`Player ${winner + 1} wins!`}
              text={`${scores[0]} – ${scores[1]}`}
              onAgain={again}
              againLabel="Play again"
            />
            <button
              type="button"
              onClick={onClose}
              className="ui-btn-soft w-full mt-2 !bg-white"
            >
              Back to the game page
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const MODES = [
  ["solo", "🙋 Solo"],
  ["duel", "⚔️ 2-player duel"],
];

const MathRace = ({ onExit }) => {
  const [mode, setMode] = useState("solo");
  const [isDueling, setIsDueling] = useState(false);

  return (
    <GameShell emoji="⚡" title="Quick math" game="math" onExit={onExit}>
      <Tabs label="Players" options={MODES} value={mode} onChange={setMode} />
      {mode === "solo" ? (
        <Solo />
      ) : (
        <div className="ui-card text-center flex flex-col items-center py-7 ui-up">
          <span
            className="text-[48px] leading-none ui-float"
            aria-hidden="true"
          >
            ⚔️
          </span>
          <p className="text-[18px] font-bold mt-3">
            Face to face on one phone
          </p>
          <p className="text-[14px] leading-5 ui-muted mt-1 max-w-[290px]">
            Put the phone flat between you. Player 2 sits at the top. The first
            right answer wins the point. First to {DUEL_GOAL} wins!
          </p>
          <button
            type="button"
            onClick={() => setIsDueling(true)}
            className="ui-btn mt-5 w-full max-w-[240px]"
          >
            Start the duel
          </button>
        </div>
      )}
      {isDueling && <Duel onClose={() => setIsDueling(false)} />}
    </GameShell>
  );
};

export default MathRace;
