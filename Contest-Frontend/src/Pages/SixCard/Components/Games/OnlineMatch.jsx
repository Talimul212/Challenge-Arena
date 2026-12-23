/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import Avatar from "../../../../Components/Common/Avatar";
import Sheet from "../../../../Components/Common/Sheet";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { onRealtime } from "../../../../helpers/realtime";
import { buzz } from "./gameKit";
import { GameShell } from "./parts";
import { GAME_INFO, firstName, gameApi } from "./onlineKit";
import { MathBoard, MemoryBoard, TttBoard, Versus, WordsBoard } from "./boards";

const OPEN = ["waiting", "invited", "playing"];
const CHECK_EVERY = 1000;
const INVITE_SECONDS = 90;
const BOARDS = {
  ttt: TttBoard,
  memory: MemoryBoard,
  math: MathBoard,
  words: WordsBoard,
};
const HAS_TURNS = { ttt: true, memory: true };

// Asks the server for the match every second while it is on, and at once
// when the live connection says it changed. The server is the referee.
const useMatch = (id) => {
  const [match, setMatch] = useState(null);
  const [problem, setProblem] = useState("");
  const shownRef = useRef({ id: null, version: null, status: null });
  const checkRef = useRef(() => {});

  // Never goes back to an older answer of the same match.
  const apply = useCallback((view) => {
    if (!view?.status) return;
    const shown = shownRef.current;
    if (view._id === shown.id && view.version < shown.version) return;
    shownRef.current = {
      id: view._id,
      version: view.version,
      status: view.status,
    };
    setMatch(view);
  }, []);

  useEffect(() => {
    let isOn = true;
    let timer;
    let isBusy = false;
    let isAgain = false;
    const check = async () => {
      if (!isOn) return;
      if (isBusy) {
        isAgain = true;
        return;
      }
      isBusy = true;
      clearTimeout(timer);
      const shown = shownRef.current;
      try {
        apply(await gameApi.match(id, shown.id === id ? shown.version : null));
        setProblem("");
      } catch (err) {
        if (isOn && err.response?.status === 404) {
          setProblem("This match is not here any more.");
          shownRef.current = { ...shownRef.current, status: "gone" };
        }
      }
      isBusy = false;
      if (!isOn) return;
      if (isAgain) {
        isAgain = false;
        check();
        return;
      }
      const { status } = shownRef.current;
      if (!status || OPEN.includes(status))
        timer = setTimeout(check, CHECK_EVERY);
    };
    checkRef.current = check;
    check();
    const stop = onRealtime(
      "game",
      (data) => String(data?._id) === id && check(),
    );
    return () => {
      isOn = false;
      clearTimeout(timer);
      stop();
    };
  }, [id, apply]);

  return { match, problem, apply, check: () => checkRef.current() };
};

// Seconds since the screen showed this status.
const useSeconds = (key) => {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    setSeconds(0);
    if (!key) return undefined;
    const timer = setInterval(() => setSeconds((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, [key]);
  return seconds;
};

const Waiting = ({ emoji, title, text, children }) => (
  <div className="ui-card ui-fade flex flex-col items-center text-center py-8 px-5">
    <span
      className="relative w-24 h-24 flex items-center justify-center"
      aria-hidden="true"
    >
      <span className="absolute inset-0 rounded-full bg-[#F1ECFF] animate-ping opacity-60" />
      <span className="absolute inset-2 rounded-full bg-[#F1ECFF]" />
      <span className="relative text-[40px] leading-none ui-float">
        {emoji}
      </span>
    </span>
    <p className="text-[19px] font-bold mt-5" role="status">
      {title}
    </p>
    {text && (
      <p className="text-[14px] leading-5 ui-muted mt-1 max-w-[300px]">
        {text}
      </p>
    )}
    {children}
  </div>
);

const END_TEXT = {
  declined: (name) => `${name} said no this time.`,
  "no answer": (name) => `${name} did not answer in time.`,
  cancelled: () => "The match was stopped.",
  left: () => "The match was stopped.",
};

const OnlineMatch = ({ id, onExit }) => {
  const [, setParams] = useSearchParams();
  const { state: routeState } = useLocation();
  const { match, problem, apply, check } = useMatch(id);
  const [pending, setPending] = useState(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const latest = useRef(null);
  latest.current = match;
  const seconds = useSeconds(match ? `${match._id}:${match.status}` : null);

  // A random match can join another one: follow it.
  useEffect(() => {
    if (match?._id && match._id !== id) {
      setParams({ match: match._id }, { replace: true, state: routeState });
    }
  }, [match?._id, id, setParams, routeState]);

  // A short buzz when it's my turn, and at the end.
  const turnKey = match && `${match.status}:${match.turn}`;
  useEffect(() => {
    const now = latest.current;
    if (!now) return;
    if (now.status === "done") buzz(now.winner === now.me ? [60, 50, 60] : 40);
    else if (
      now.status === "playing" &&
      HAS_TURNS[now.game] &&
      now.turn === now.me
    )
      buzz(25);
  }, [turnKey]);

  // Going away stops a search or an invite (the match is cancelled at once).
  useEffect(
    () => () => {
      const now = latest.current;
      const isMine =
        now?.status === "waiting" ||
        (now?.status === "invited" && now.me === 0);
      if (isMine) gameApi.leave(now._id).catch(() => {});
    },
    [],
  );

  const move = async (body) => {
    if (pending || !match) return null;
    setPending(body);
    try {
      const view = await gameApi.move(match._id, body);
      apply(view);
      return view;
    } catch (err) {
      const code = err.response?.status;
      if (code === 409) {
        toast.info(getErrorMessage(err), {
          toastId: "game-late",
          autoClose: 1500,
        });
      } else if (code !== 429) {
        toast.error(getErrorMessage(err), { toastId: "game-error" });
      }
      check();
      return null;
    } finally {
      setPending(null);
    }
  };

  const back = () => {
    if (match?.status === "playing") setIsLeaving(true);
    else onExit();
  };

  const leave = async () => {
    setIsLeaving(false);
    try {
      await gameApi.leave(match._id);
    } catch {
      // The other player wins anyway when this phone stops asking.
    }
    onExit();
  };

  // After a match: the same player again, or a new random one.
  const playAgain = async (isSame) => {
    try {
      const other = match.players[1 - match.me];
      apply(
        isSame
          ? await gameApi.invite(match.game, other._id)
          : await gameApi.quick(match.game),
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const answerInvite = async (isYes) => {
    try {
      if (isYes) apply(await gameApi.accept(match._id));
      else {
        await gameApi.decline(match._id);
        onExit();
      }
    } catch (err) {
      toast.info(getErrorMessage(err));
      check();
    }
  };

  const info = GAME_INFO[match?.game] || { emoji: "🎮", title: "Online match" };
  const other = match?.players?.[1 - match.me];
  const name = firstName(other);
  const Board = BOARDS[match?.game];

  let body;
  if (problem) {
    body = (
      <Waiting
        emoji="🤷"
        title={problem}
        text="It may have ended. Start a new one from the games page."
      >
        <button
          type="button"
          onClick={onExit}
          className="ui-btn mt-5 w-full max-w-[240px]"
        >
          Back to the games
        </button>
      </Waiting>
    );
  } else if (!match) {
    body = (
      <p role="status" className="py-16 text-center ui-muted">
        Loading the match...
      </p>
    );
  } else if (match.status === "waiting") {
    body = (
      <Waiting
        emoji="🔎"
        title="Looking for a player..."
        text={
          seconds < 25
            ? `Anyone who taps "Random player" for ${info.title} now plays with you.`
            : "Nobody is free yet. Keep this open, or go back and invite a student who is online."
        }
      >
        <p className="text-[13px] font-semibold tabular-nums text-[#5B3FB0] mt-3">
          {seconds}s
        </p>
        <button
          type="button"
          onClick={onExit}
          className="ui-btn-soft mt-4 w-full max-w-[240px]"
        >
          Stop looking
        </button>
      </Waiting>
    );
  } else if (match.status === "invited" && match.me === 0) {
    body = (
      <Waiting
        emoji="📨"
        title={`Waiting for ${name}...`}
        text={`${name} got your invite. They have ${Math.max(0, INVITE_SECONDS - seconds)} seconds to say yes.`}
      >
        <button
          type="button"
          onClick={onExit}
          className="ui-btn-soft mt-5 w-full max-w-[240px]"
        >
          Take back the invite
        </button>
      </Waiting>
    );
  } else if (match.status === "invited") {
    body = (
      <Waiting
        emoji={info.emoji}
        title={`${name} wants to play`}
        text={`${info.title} · ${info.goal}`}
      >
        <div className="flex gap-2 mt-5 w-full max-w-[300px]">
          <button
            type="button"
            onClick={() => answerInvite(false)}
            className="ui-btn-soft flex-1"
          >
            No thanks
          </button>
          <button
            type="button"
            onClick={() => answerInvite(true)}
            className="ui-btn flex-1"
          >
            Play
          </button>
        </div>
      </Waiting>
    );
  } else if (match.status === "cancelled") {
    body = (
      <Waiting
        emoji="🙈"
        title="No match this time"
        text={(END_TEXT[match.endReason] || END_TEXT.cancelled)(name)}
      >
        <div className="flex gap-2 mt-5 w-full max-w-[300px]">
          <button type="button" onClick={onExit} className="ui-btn-soft flex-1">
            Back
          </button>
          <button
            type="button"
            onClick={() => playAgain(false)}
            className="ui-btn flex-1"
          >
            🎲 Random player
          </button>
        </div>
      </Waiting>
    );
  } else {
    const isOn = match.status === "playing";
    const isMyTurn = !HAS_TURNS[match.game] || match.turn === match.me;
    let status;
    if (!isOn) status = null;
    else if (!HAS_TURNS[match.game]) status = `${info.goal} wins. Be quick!`;
    else status = isMyTurn ? "Your turn" : `${name} is playing...`;
    body = (
      <>
        <Versus match={match} hasTurns={HAS_TURNS[match.game]} />
        {status && (
          <p
            className="text-center text-[17px] font-semibold min-h-[28px]"
            aria-live="polite"
          >
            {status}
          </p>
        )}
        {match.status === "done" && (
          <MatchResult
            match={match}
            name={name}
            onAgain={playAgain}
            onExit={onExit}
          />
        )}
        <Board
          match={match}
          canPlay={isOn && isMyTurn}
          pending={pending}
          onMove={move}
        />
      </>
    );
  }

  return (
    <GameShell emoji={info.emoji} title={`${info.title} online`} onExit={back}>
      {body}
      <Sheet
        isOpen={isLeaving}
        handleClose={() => setIsLeaving(false)}
        title="Leave the match?"
      >
        <div className="flex items-center gap-3 mb-4">
          <Avatar person={other} className="w-11 h-11 rounded-full" />
          <p className="text-[14px] leading-5 text-[#4F5F57]">
            If you leave now, <b>{name}</b> wins and gets 3 points.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsLeaving(false)}
            className="ui-btn flex-1"
          >
            Keep playing
          </button>
          <button
            type="button"
            onClick={leave}
            className="ui-btn-soft flex-1 !text-[#B42318]"
          >
            Leave
          </button>
        </div>
      </Sheet>
    </GameShell>
  );
};

const MatchResult = ({ match, name, onAgain, onExit }) => {
  const isDraw = match.winner === null;
  const isWin = match.winner === match.me;
  let emoji = "💪";
  let title = `${name} won`;
  let text = "Good game! No points this time. Try again?";
  if (isDraw) {
    emoji = "🤝";
    title = "It's a draw";
    text = "+1 point each on the leaderboard.";
  } else if (isWin) {
    emoji = "🏆";
    title = "You won!";
    text =
      match.endReason === "left"
        ? `${name} left the match. +3 points for you.`
        : "+3 points on the leaderboard.";
  }
  return (
    <div
      role="status"
      className="ui-card ui-up text-center flex flex-col items-center py-5"
    >
      <span className="text-[48px] leading-none ui-bounce" aria-hidden="true">
        {emoji}
      </span>
      <p className="text-[19px] font-bold mt-2">{title}</p>
      <p className="text-[14px] leading-5 ui-muted mt-1">{text}</p>
      <div className="flex flex-col gap-2 mt-4 w-full max-w-[280px]">
        <button type="button" onClick={() => onAgain(true)} className="ui-btn">
          Play {name} again
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onExit} className="ui-btn-soft flex-1">
            Back
          </button>
          <button
            type="button"
            onClick={() => onAgain(false)}
            className="ui-btn-soft flex-1"
          >
            🎲 New player
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnlineMatch;
