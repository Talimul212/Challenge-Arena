/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { LuLightbulb, LuShuffle, LuSkipForward } from "react-icons/lu";
import Tabs from "../../../../Components/Common/Tabs";
import { COLORS, buzz, shuffle, useBest } from "./gameKit";
import { reportSolo } from "./onlineKit";
import { GameShell, Result, ScoreBar } from "./parts";

// Campus and study words, each with a small clue.
const WORDS = [
  ["LIBRARY", "A quiet place full of books"],
  ["CAMPUS", "The grounds of the university"],
  ["STUDENT", "Someone who learns at a university"],
  ["TEACHER", "The person who takes the class"],
  ["LECTURE", "A talk given in class"],
  ["SEMESTER", "Half of a study year"],
  ["PROJECT", "A big piece of work, often in a group"],
  ["COURSE", "A subject you take for credits"],
  ["RESULT", "What you check after the exams"],
  ["NOTEBOOK", "Paper for your class notes"],
  ["COMPUTER", "The machine you write code on"],
  ["PROGRAM", "Code that a computer runs"],
  ["SCIENCE", "Physics, chemistry, biology..."],
  ["HISTORY", "The study of the past"],
  ["BUSINESS", "Buying, selling and companies"],
  ["TOURISM", "Travelling to visit places"],
  ["FRIEND", "Someone you like to spend time with"],
  ["CANTEEN", "Where you buy tea and snacks"],
  ["HOSTEL", "Where students live near campus"],
  ["DEGREE", "What you get when you graduate"],
  ["THESIS", "A long research paper in the final year"],
  ["SEMINAR", "A small class with a lot of talking"],
  ["ALGEBRA", "Maths with x and y"],
  ["QUESTION", "It ends with a ? mark"],
  ["KNOWLEDGE", "What you gain by learning"],
  ["HILLS", "Bandarban has many of them"],
  ["PENCIL", "You write with it and can erase it"],
  ["MARKER", "Teachers write on the whiteboard with it"],
  ["LAPTOP", "A computer you can carry"],
  ["PRESENT", "What you say at roll call"],
  ["HOLIDAY", "A day with no classes"],
  ["GRADUATE", "To finish your degree"],
  ["ASSIGNMENT", "Homework a teacher gives you"],
  ["DICTIONARY", "A book of word meanings"],
  ["SCHOLARSHIP", "Money that helps pay for study"],
];

const SOLO_WORDS = 8;
const DUEL_WORDS = 10; // 5 each
const POINTS = 10;
const HINT_COST = 3;
const NAMES = ["Player 1", "Player 2"];

// Letters in a new order that is not the word itself.
const scramble = (word) => {
  let tiles;
  do {
    tiles = shuffle([...word]);
  } while (tiles.join("") === word && new Set(word).size > 1);
  return tiles.map((ch, id) => ({ id, ch }));
};

const newRound = (count) =>
  shuffle(WORDS)
    .slice(0, count)
    .map(([word, clue]) => ({ word, clue }));

const MODES = [
  ["one", "🙋 1 player"],
  ["two", "👥 2 players"],
];

const WordScramble = ({ onExit }) => {
  const [mode, setMode] = useState("one");
  const [round, setRound] = useState(() => newRound(SOLO_WORDS));
  const [index, setIndex] = useState(0);
  const [tiles, setTiles] = useState(() => scramble(round[0].word));
  const [slots, setSlots] = useState([]); // tile ids in the answer
  const [hints, setHints] = useState(0);
  const [scores, setScores] = useState([0, 0]);
  const [state, setState] = useState("play"); // play, right, wrong, pass, done
  const [isNewBest, setIsNewBest] = useState(false);
  const [best, offerBest] = useBest("words");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const { word, clue } = round[index] || round[0];
  const turn = mode === "two" ? index % 2 : 0;
  const used = new Set(slots);
  const typed = slots.map((id) => tiles.find((t) => t.id === id).ch).join("");
  const worth = Math.max(2, POINTS - hints * HINT_COST);

  const goNext = (nextScores) => {
    const next = index + 1;
    if (next >= round.length) {
      setState("done");
      if (mode === "one") {
        setIsNewBest(offerBest(nextScores[0]));
        reportSolo("words", nextScores[0]);
      }
      buzz(80);
      return;
    }
    setIndex(next);
    setTiles(scramble(round[next].word));
    setSlots([]);
    setHints(0);
    setState(mode === "two" ? "pass" : "play");
  };

  const check = (nextSlots) => {
    const answer = nextSlots
      .map((id) => tiles.find((t) => t.id === id).ch)
      .join("");
    if (answer === word) {
      buzz(30);
      const nextScores = scores.map((s, i) => (i === turn ? s + worth : s));
      setScores(nextScores);
      setState("right");
      timer.current = setTimeout(() => goNext(nextScores), 900);
    } else {
      buzz(70);
      setState("wrong");
      // Keep the letters given by hints; the rest go back.
      timer.current = setTimeout(() => {
        setSlots((now) => now.slice(0, hints));
        setState("play");
      }, 700);
    }
  };

  const addTile = (tile) => {
    if (state !== "play" || used.has(tile.id)) return;
    const next = [...slots, tile.id];
    setSlots(next);
    if (next.length === word.length) check(next);
  };

  const removeAt = (i) => {
    if (state !== "play" || i < hints) return;
    setSlots((now) => now.filter((_, j) => j !== i));
  };

  // Puts the first letters right; each hint costs points.
  const hint = () => {
    if (state !== "play" || hints >= word.length - 1) return;
    const count = hints + 1;
    const taken = new Set();
    const next = [];
    for (let j = 0; j < count; j += 1) {
      const tile = tiles.find((t) => t.ch === word[j] && !taken.has(t.id));
      taken.add(tile.id);
      next.push(tile.id);
    }
    setHints(count);
    setSlots(next);
    if (next.length === word.length) check(next);
  };

  const mix = () => {
    if (state !== "play") return;
    setTiles((now) => shuffle(now));
  };

  const skip = () => {
    if (state !== "play") return;
    goNext(scores);
  };

  const restart = (nextMode = mode) => {
    clearTimeout(timer.current);
    const nextRound = newRound(nextMode === "two" ? DUEL_WORDS : SOLO_WORDS);
    setMode(nextMode);
    setRound(nextRound);
    setIndex(0);
    setTiles(scramble(nextRound[0].word));
    setSlots([]);
    setHints(0);
    setScores([0, 0]);
    setIsNewBest(false);
    setState("play");
  };

  let result = null;
  if (state === "done" && mode === "one") {
    result = {
      emoji: isNewBest ? "🏆" : scores[0] >= 60 ? "🌟" : "👏",
      title: isNewBest
        ? `New best: ${scores[0]} points!`
        : `${scores[0]} points`,
      text:
        best && !isNewBest
          ? `Your best is ${best} points.`
          : "Play again for new words!",
    };
  } else if (state === "done") {
    const [a, b] = scores;
    result = {
      emoji: a === b ? "🤝" : "🏆",
      title: a === b ? "It's a draw!" : `${NAMES[a > b ? 0 : 1]} wins!`,
      text: `${a} – ${b} points`,
    };
  }

  return (
    <GameShell emoji="🔤" title="Word scramble" game="words" onExit={onExit}>
      <Tabs label="Players" options={MODES} value={mode} onChange={restart} />

      {mode === "two" ? (
        <ScoreBar
          turn={state === "done" ? -1 : turn}
          players={NAMES.map((name, i) => ({ name, score: scores[i] }))}
        />
      ) : (
        <div className="flex justify-center gap-2 text-[14px] font-semibold">
          <span className="h-9 px-3.5 rounded-full bg-white flex items-center">
            ⭐ {scores[0]} points
          </span>
          {best && (
            <span className="h-9 px-3.5 rounded-full bg-white flex items-center">
              🏆 {best}
            </span>
          )}
        </div>
      )}

      {result && <Result {...result} onAgain={() => restart()} />}

      {state === "pass" && (
        <div className="ui-card ui-up text-center flex flex-col items-center py-7">
          <span
            className="text-[46px] leading-none ui-float"
            aria-hidden="true"
          >
            📱
          </span>
          <p
            className="text-[18px] font-bold mt-3"
            style={{ color: COLORS[turn].color }}
          >
            {NAMES[turn]}&apos;s turn
          </p>
          <p className="text-[14px] ui-muted mt-1">
            Pass the phone. Word {index + 1} of {round.length}.
          </p>
          <button
            type="button"
            onClick={() => setState("play")}
            className="ui-btn mt-5 w-full max-w-[240px]"
          >
            I&apos;m ready
          </button>
        </div>
      )}

      {!result && state !== "pass" && (
        <>
          <div className="ui-card text-center py-5">
            <p className="text-[13px] font-semibold text-[#00703B]">
              Word {index + 1} of {round.length}
              {mode === "two" && ` · ${NAMES[turn]}`} · worth {worth}
            </p>
            <p className="text-[15px] leading-5 mt-1.5">💡 {clue}</p>

            <div
              className={`flex flex-wrap justify-center gap-1.5 mt-4 ${
                state === "wrong" ? "animate-pulse" : ""
              }`}
              aria-label={`Your answer: ${typed || "empty"}`}
            >
              {[...word].map((_, i) => {
                const id = slots[i];
                const ch =
                  id === undefined ? "" : tiles.find((t) => t.id === id).ch;
                const isHint = i < hints;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => removeAt(i)}
                    disabled={!ch || isHint}
                    aria-label={
                      ch ? `Letter ${ch}, tap to take it back` : "Empty"
                    }
                    className="w-9 h-11 rounded-xl text-[20px] font-bold flex items-center justify-center duration-150"
                    style={{
                      background:
                        state === "right"
                          ? "#E7F8EF"
                          : state === "wrong"
                            ? "#FDECEC"
                            : ch
                              ? "#fff"
                              : "#F4F7F5",
                      color: isHint
                        ? "#9A5B00"
                        : state === "wrong"
                          ? "#B42318"
                          : "#13201A",
                      boxShadow: ch
                        ? `inset 0 0 0 2px ${state === "right" ? "#0F7A47" : "#D5DED9"}`
                        : "inset 0 -2px 0 #C9D3CE",
                    }}
                  >
                    {ch}
                  </button>
                );
              })}
            </div>
            <p
              className="text-[14px] font-semibold mt-3 min-h-[20px]"
              aria-live="polite"
            >
              {state === "right" && `Right! +${worth} 🎉`}
              {state === "wrong" && "Not quite. Try again!"}
            </p>
          </div>

          <div
            className="flex flex-wrap justify-center gap-2"
            aria-label="Letters"
          >
            {tiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => addTile(tile)}
                disabled={used.has(tile.id) || state !== "play"}
                className="w-12 h-12 rounded-2xl bg-[#0F7A47] text-white text-[22px] font-bold shadow-[0_2px_0_#0A5A34] active:translate-y-0.5 active:shadow-none duration-100 disabled:bg-[#DCE5E0] disabled:text-transparent disabled:shadow-none"
              >
                {tile.ch}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={mix}
              className="ui-btn-soft !bg-white"
            >
              <LuShuffle size={17} /> Mix
            </button>
            <button
              type="button"
              onClick={hint}
              disabled={hints >= word.length - 1}
              className="ui-btn-soft !bg-white disabled:opacity-50"
            >
              <LuLightbulb size={17} /> Hint −{HINT_COST}
            </button>
            <button
              type="button"
              onClick={skip}
              className="ui-btn-soft !bg-white"
            >
              <LuSkipForward size={17} /> Skip
            </button>
          </div>
        </>
      )}
    </GameShell>
  );
};

export default WordScramble;
