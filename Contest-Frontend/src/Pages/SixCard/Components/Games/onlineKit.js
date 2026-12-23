import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { onRealtime } from "../../../../helpers/realtime";
import { publicRequest } from "../../../../requestMethod";

// The online games: requests to the server, and the names shown in the app.

export const GAME_INFO = {
  ttt: { emoji: "⭕", title: "Tic-tac-toe", goal: "Three in a row" },
  memory: { emoji: "🃏", title: "Memory match", goal: "Most pairs" },
  math: { emoji: "⚡", title: "Quick math", goal: "First to 7" },
  words: { emoji: "🔤", title: "Word scramble", goal: "First to 4" },
};
export const GAME_IDS = Object.keys(GAME_INFO);

// What each leaderboard counts.
export const BOARDS = [
  { id: "overall", label: "All", unit: "pts", emoji: "🏆" },
  { id: "math", label: "Math", unit: "right", emoji: "⚡" },
  { id: "words", label: "Words", unit: "points", emoji: "🔤" },
  { id: "memory", label: "Memory", unit: "moves", emoji: "🃏" },
  { id: "ttt", label: "✕◯", unit: "wins", emoji: "⭕" },
];

export const MEDALS = ["🥇", "🥈", "🥉"];

export const firstName = (person) =>
  String(person?.name || "Student")
    .trim()
    .split(/\s+/)[0];

const dataOf = (response) => response.data?.data;

export const gameApi = {
  ping: () => publicRequest.post("/games/ping").then(dataOf),
  lobby: () => publicRequest.get("/games/lobby").then(dataOf),
  board: (board) =>
    publicRequest.get("/games/leaderboard", { params: { board } }).then(dataOf),
  quick: (game) => publicRequest.post("/games/quick", { game }).then(dataOf),
  invite: (game, userId) =>
    publicRequest.post("/games/invite", { game, userId }).then(dataOf),
  match: (id, version) =>
    publicRequest
      .get(`/games/matches/${id}`, {
        params: version == null ? {} : { version },
      })
      .then(dataOf),
  accept: (id) =>
    publicRequest.post(`/games/matches/${id}/accept`).then(dataOf),
  decline: (id) => publicRequest.post(`/games/matches/${id}/decline`),
  leave: (id) => publicRequest.post(`/games/matches/${id}/leave`),
  move: (id, body) =>
    publicRequest.post(`/games/matches/${id}/move`, body).then(dataOf),
  solo: (body) => publicRequest.post("/games/solo", body).then(dataOf),
};

// A finished round alone: a point for the leaderboard (a few each day) and
// maybe a new best score. Without the internet the game still works.
export const reportSolo = async (game, score) => {
  try {
    const result = await gameApi.solo({ game, score });
    if (result?.isNewBest) {
      toast.success("🏆 New best! It's on the leaderboard.", {
        toastId: "game-solo",
        autoClose: 2500,
      });
    } else if (result?.isCounted) {
      toast(`⭐ +1 point · ${result.points} in all`, {
        toastId: "game-solo",
        autoClose: 1800,
      });
    }
  } catch {
    // Offline or logged out: the game does not need the server.
  }
};

// The link to a match, from anywhere in the app.
export const matchLink = (id) => `/buI/games?match=${id}`;

// Says yes to an invite and opens the match.
export const acceptInvite = async (id, navigate) => {
  try {
    const view = await gameApi.accept(id);
    navigate(matchLink(view._id), { state: { fromGames: true } });
  } catch (err) {
    toast.info(getErrorMessage(err));
  }
};

// Who is online, my invites, the top 3 and my points. Asked again every few
// seconds while the page is open, and at once when an invite comes.
export const useLobby = (every = 8000) => {
  const [lobby, setLobby] = useState(null);
  const [isFailed, setIsFailed] = useState(false);
  const load = useCallback(async () => {
    try {
      setLobby(await gameApi.lobby());
      setIsFailed(false);
    } catch {
      setIsFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
    const timer = setInterval(
      () => document.visibilityState === "visible" && load(),
      every,
    );
    const stop = onRealtime("gameInvite", load);
    return () => {
      clearInterval(timer);
      stop();
    };
  }, [load, every]);
  return { lobby, isFailed, reload: load };
};
