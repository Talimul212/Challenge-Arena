const mongoose = require("mongoose");

const id = mongoose.Schema.Types.ObjectId;

// The games of the student app (approved by the user on 2026-12-23).
const GAMES = ["ttt", "memory", "math", "words"];

// One per student: leaderboard points, best solo scores, online results, and
// when the student was last seen in the app (for "Online now").
const gameProfileSchema = mongoose.Schema(
  {
    user: { type: id, ref: "Users", required: true, unique: true },
    points: { type: Number, default: 0 },
    played: { type: Number, default: 0 }, // online matches
    wins: { type: Number, default: 0 },
    // Best solo scores. Memory is the fewest moves.
    best: { math: Number, words: Number, memory: Number },
    // Online results per game: { ttt: { wins, draws, losses }, ... }
    online: { type: mongoose.Schema.Types.Mixed, default: {} },
    // Solo rounds give at most a few points a day.
    soloDay: String,
    soloToday: { type: Number, default: 0 },
    soloAt: { type: mongoose.Schema.Types.Mixed, default: {} }, // game -> last time
    seenAt: Date,
  },
  { timestamps: true, collection: "universitygameprofiles" }
);

// One online match between two students. The server keeps the true state;
// each player only gets what they may see.
const gameMatchSchema = mongoose.Schema(
  {
    game: { type: String, enum: GAMES, required: true },
    // waiting: looking for a random player; invited: waiting for an answer.
    status: {
      type: String,
      enum: ["waiting", "invited", "playing", "done", "cancelled"],
      required: true,
    },
    players: [{ type: id, ref: "Users" }], // [the one who started, the other]
    seen: [Date], // when each player last looked at the match
    state: { type: mongoose.Schema.Types.Mixed, default: {} },
    turn: { type: Number, default: 0 },
    scores: { type: [Number], default: [0, 0] },
    moves: { type: Number, default: 0 },
    winner: { type: Number, default: null }, // 0 or 1; null when done = a draw
    endReason: String, // finished, left
    version: { type: Number, default: 0 }, // goes up with every change
    expireAt: Date, // MongoDB removes the match after this time
  },
  { timestamps: true, collection: "universitygamematches" }
);
gameMatchSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

const GameProfiles = mongoose.model("UniversityGameProfiles", gameProfileSchema);
const GameMatches = mongoose.model("UniversityGameMatches", gameMatchSchema);
module.exports = { GameProfiles, GameMatches, GAMES };
