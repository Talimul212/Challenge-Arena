/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from "react";
import Tabs from "../../../../Components/Common/Tabs";
import { COLORS, buzz } from "./gameKit";
import { reportSolo } from "./onlineKit";
import { GameShell, ScoreBar } from "./parts";

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];
const MARK = { X: "✕", O: "◯" };
const other = (mark) => (mark === "X" ? "O" : "X");

// { mark: "X" | "O" | "draw", line } or null while the game goes on.
const winnerOf = (board) => {
  const line = LINES.find(
    ([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c],
  );
  if (line) return { mark: board[line[0]], line };
  return board.every(Boolean) ? { mark: "draw", line: [] } : null;
};

const freeCells = (board) =>
  board.map((cell, i) => (cell ? -1 : i)).filter((i) => i >= 0);

const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

// A move that wins at once for "mark", or -1.
const winningMove = (board, mark) =>
  freeCells(board).find((i) => {
    const next = [...board];
    next[i] = mark;
    return winnerOf(next)?.mark === mark;
  }) ?? -1;

// The phone never loses on "Hard": it looks at every possible game.
const bestMove = (board, me) => {
  const free = freeCells(board);
  if (free.length >= 8) {
    return board[4] ? pickOne([0, 2, 6, 8]) : 4;
  }
  const score = (now, turn, depth) => {
    const result = winnerOf(now);
    if (result) {
      if (result.mark === "draw") return 0;
      return result.mark === me ? 10 - depth : depth - 10;
    }
    const scores = freeCells(now).map((i) => {
      now[i] = turn;
      const value = score(now, other(turn), depth + 1);
      now[i] = null;
      return value;
    });
    return turn === me ? Math.max(...scores) : Math.min(...scores);
  };
  const work = [...board];
  let top = -Infinity;
  let moves = [];
  free.forEach((i) => {
    work[i] = me;
    const value = score(work, other(me), 1);
    work[i] = null;
    if (value > top) {
      top = value;
      moves = [i];
    } else if (value === top) {
      moves.push(i);
    }
  });
  return pickOne(moves);
};

// On "Easy" the phone often misses things.
const easyMove = (board, me) => {
  const win = winningMove(board, me);
  if (win >= 0 && Math.random() < 0.7) return win;
  const block = winningMove(board, other(me));
  if (block >= 0 && Math.random() < 0.45) return block;
  return pickOne(freeCells(board));
};

const MODES = [
  ["easy", "🤖 Easy"],
  ["hard", "🧠 Hard"],
  ["two", "👥 2 players"],
];

const empty = () => Array(9).fill(null);

const TicTacToe = ({ onExit }) => {
  const [mode, setMode] = useState("easy");
  const [board, setBoard] = useState(empty);
  const [starter, setStarter] = useState("X");
  const [turn, setTurn] = useState("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });
  const isPhone = mode !== "two";
  const result = winnerOf(board);
  const isPhoneTurn = isPhone && turn === "O" && !result;

  const play = useCallback(
    (i) => {
      if (board[i] || winnerOf(board)) return;
      const next = [...board];
      next[i] = turn;
      setBoard(next);
      const end = winnerOf(next);
      if (end) {
        setScores((old) => ({ ...old, [end.mark]: old[end.mark] + 1 }));
        buzz(end.mark === "draw" ? 20 : 60);
        // A win or a draw against the phone: a point for the leaderboard.
        if (mode !== "two" && end.mark !== "O") reportSolo("ttt");
      } else {
        setTurn(other(turn));
      }
    },
    [board, turn, mode],
  );

  // The phone plays "O" after a short think.
  useEffect(() => {
    if (!isPhoneTurn) return undefined;
    const timer = setTimeout(
      () => play(mode === "hard" ? bestMove(board, "O") : easyMove(board, "O")),
      450,
    );
    return () => clearTimeout(timer);
  }, [isPhoneTurn, board, mode, play]);

  // The next round: the other side starts.
  const again = () => {
    const first = other(starter);
    setStarter(first);
    setTurn(first);
    setBoard(empty());
  };

  const changeMode = (next) => {
    setMode(next);
    setScores({ X: 0, O: 0, draw: 0 });
    setStarter("X");
    setTurn("X");
    setBoard(empty());
  };

  const names = isPhone
    ? { X: "You", O: "Phone" }
    : { X: "Player ✕", O: "Player ◯" };

  let status;
  if (result?.mark === "draw") status = "It's a draw 🤝";
  else if (result && isPhone) {
    status = result.mark === "X" ? "You win! 🎉" : "The phone wins 🤖";
  } else if (result) status = `${names[result.mark]} wins! 🎉`;
  else if (isPhoneTurn) status = "The phone is thinking...";
  else status = isPhone ? "Your turn" : `${names[turn]}'s turn`;

  return (
    <GameShell emoji="⭕" title="Tic-tac-toe" game="ttt" onExit={onExit}>
      <Tabs
        label="Who to play"
        options={MODES}
        value={mode}
        onChange={changeMode}
      />

      <ScoreBar
        turn={result ? -1 : turn === "X" ? 0 : 1}
        players={[
          { name: names.X, emoji: "✕", score: scores.X },
          { name: names.O, emoji: isPhone ? "🤖" : "◯", score: scores.O },
        ]}
      />

      <div className="flex items-center justify-center gap-3 min-h-[44px]">
        <p className="text-[17px] font-semibold" aria-live="polite">
          {status}
        </p>
        {result && (
          <button
            type="button"
            onClick={again}
            className="ui-pop h-11 px-4 rounded-full bg-[#0F7A47] text-white text-[14px] font-semibold active:scale-95 duration-150"
          >
            Next round
          </button>
        )}
      </div>

      <div
        role="grid"
        aria-label="Game board"
        className="grid grid-cols-3 gap-2.5 p-2.5 bg-white rounded-[26px] shadow-[0_1px_2px_rgba(19,32,26,0.06)] w-full max-w-[360px] mx-auto"
      >
        {board.map((cell, i) => {
          const isWin = result?.line.includes(i);
          const color = cell ? COLORS[cell === "X" ? 0 : 1] : null;
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}, ${
                cell ? names[cell] : "empty"
              }`}
              disabled={!!cell || !!result || isPhoneTurn}
              onClick={() => play(i)}
              className="aspect-square rounded-2xl flex items-center justify-center text-[46px] font-bold leading-none duration-200 disabled:cursor-default active:scale-95"
              style={{
                background: isWin ? color.soft : "#F4F7F5",
                color: color?.color,
                boxShadow: isWin ? `inset 0 0 0 3px ${color.color}` : "none",
              }}
            >
              {cell && <span className="ui-pop">{MARK[cell]}</span>}
            </button>
          );
        })}
      </div>

      <p className="text-center text-[13px] ui-muted">
        Draws: {scores.draw}
        {mode === "hard" && " · On Hard the phone never loses. Can you draw?"}
      </p>
    </GameShell>
  );
};

export default TicTacToe;
