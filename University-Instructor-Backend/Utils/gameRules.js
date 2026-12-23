// The rules of the online games. The server keeps the true state and checks
// every move; each player gets a view without secrets (hidden memory cards,
// the answers).
// move(match, player, body) gives { state, turn?, scores?, end? } or
// { wrong: true } when nothing changes. end = { winner: 0 | 1 | null }.
const { httpError } = require("../middleware/errors");

const shuffle = (list) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const random = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const notYourTurn = () => httpError(409, "Wait for your turn");
const winnerOf = ([a, b]) => (a === b ? null : a > b ? 0 : 1);
const addPoint = (scores, player) => scores.map((s, i) => (i === player ? s + 1 : s));

// ---- Tic-tac-toe: player 0 is ✕, player 1 is ◯ ---------------------------
const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const ttt = {
  start: () => ({ board: Array(9).fill(null) }),
  move({ state, turn }, player, { cell }) {
    if (turn !== player) throw notYourTurn();
    if (!Number.isInteger(cell) || cell < 0 || cell > 8 || state.board[cell] !== null) {
      throw httpError(400, "Pick an empty square");
    }
    const board = [...state.board];
    board[cell] = player;
    const line = LINES.find(([a, b, c]) => board[a] === player && board[b] === player && board[c] === player);
    if (line) return { state: { board, line }, end: { winner: player } };
    if (board.every((one) => one !== null)) return { state: { board }, end: { winner: null } };
    return { state: { board }, turn: 1 - player };
  },
  view: ({ state }) => state,
};

// ---- Memory match: find a pair and play again ------------------------------
const FACES = ["📚", "🎓", "🧪", "💻", "🧮", "⚽", "🎨", "☕"];

const memory = {
  start: () => ({
    deck: shuffle([...FACES, ...FACES]),
    owner: Array(16).fill(null),
    open: [],
    miss: null,
  }),
  move({ state, turn, scores }, player, { card }) {
    if (turn !== player) throw notYourTurn();
    if (!Number.isInteger(card) || card < 0 || card > 15 || state.owner[card] !== null || state.open.includes(card)) {
      throw httpError(400, "Pick a hidden card");
    }
    const open = [...state.open, card];
    if (open.length === 1) return { state: { ...state, open, miss: null } };
    const [a, b] = open;
    if (state.deck[a] !== state.deck[b]) {
      // Both see the two cards for a moment; then the other player plays.
      return { state: { ...state, open: [], miss: [a, b] }, turn: 1 - player };
    }
    const owner = [...state.owner];
    owner[a] = player;
    owner[b] = player;
    const next = addPoint(scores, player);
    const after = { ...state, owner, open: [], miss: null };
    if (owner.every((one) => one !== null)) {
      return { state: after, scores: next, end: { winner: winnerOf(next) } };
    }
    return { state: after, scores: next };
  },
  view: ({ state }) => {
    const shown = new Set([...state.open, ...(state.miss || [])]);
    return {
      cards: state.deck.map((face, i) => (state.owner[i] !== null || shown.has(i) ? face : null)),
      owner: state.owner,
      open: state.open,
      miss: state.miss,
    };
  },
};

// ---- Quick math: the first right answer wins the point ---------------------
const MATH_GOAL = 7;
const WAIT_AFTER_WRONG = 1200;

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
  return { text: `${a} ${op} ${b}`, answer, choices: shuffle([...choices]) };
};

const math = {
  goal: MATH_GOAL,
  start: () => ({ round: 0, q: makeQuestion(1), lock: [0, 0], lastPoint: null }),
  move({ state, scores }, player, { round, choice }) {
    if (round !== state.round) throw httpError(409, "Too late! The other player was faster.");
    if (state.lock[player] > Date.now()) throw httpError(429, "Wait a moment");
    if (Number(choice) !== state.q.answer) {
      const lock = [...state.lock];
      lock[player] = Date.now() + WAIT_AFTER_WRONG;
      return { state: { ...state, lock }, wrong: true };
    }
    const next = addPoint(scores, player);
    const after = {
      round: state.round + 1,
      q: makeQuestion(1 + Math.floor((next[0] + next[1]) / 4)),
      lock: [0, 0],
      lastPoint: { player, text: state.q.text, answer: state.q.answer },
    };
    if (next[player] >= MATH_GOAL) return { state: after, scores: next, end: { winner: player } };
    return { state: after, scores: next };
  },
  view: ({ state }) => ({
    round: state.round,
    question: { text: state.q.text, choices: state.q.choices },
    lock: state.lock,
    lastPoint: state.lastPoint,
    goal: MATH_GOAL,
  }),
};

// ---- Word scramble: the first right word wins the point --------------------
const WORDS_GOAL = 4;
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
];

const scramble = (word) => {
  let letters;
  do letters = shuffle([...word]);
  while (letters.join("") === word);
  return letters.join("");
};

const wordRound = (list, round) => ({ letters: scramble(list[round][0]) });

const words = {
  goal: WORDS_GOAL,
  start: () => {
    const list = shuffle(WORDS).slice(0, WORDS_GOAL * 2 - 1);
    return { list, round: 0, ...wordRound(list, 0), lastPoint: null };
  },
  move({ state, scores }, player, { round, answer }) {
    if (round !== state.round) throw httpError(409, "Too late! The other player got it.");
    const [word] = state.list[state.round];
    if (String(answer || "").trim().toUpperCase() !== word) return { wrong: true };
    const next = addPoint(scores, player);
    const lastPoint = { player, word };
    if (next[player] >= WORDS_GOAL || state.round + 1 >= state.list.length) {
      return { state: { ...state, lastPoint }, scores: next, end: { winner: winnerOf(next) } };
    }
    const nextRound = state.round + 1;
    return {
      state: { ...state, round: nextRound, ...wordRound(state.list, nextRound), lastPoint },
      scores: next,
    };
  },
  view: ({ state }) => ({
    round: state.round,
    letters: state.letters,
    clue: state.list[state.round][1],
    lastPoint: state.lastPoint,
    goal: WORDS_GOAL,
  }),
};

module.exports = { ttt, memory, math, words };
