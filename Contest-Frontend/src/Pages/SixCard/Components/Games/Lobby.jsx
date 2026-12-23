/* eslint-disable react/prop-types */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Avatar from "../../../../Components/Common/Avatar";
import ScrollRow from "../../../../Components/Common/ScrollRow";
import Sheet from "../../../../Components/Common/Sheet";
import { getErrorMessage } from "../../../../helpers/errorMessage";
import { shortDepartment } from "../../../../helpers/format";
import { GameShell } from "./parts";
import {
  GAME_IDS,
  GAME_INFO,
  MEDALS,
  acceptInvite,
  firstName,
  gameApi,
  matchLink,
  useLobby,
} from "./onlineKit";

// The online part of the games page: the top players, invites, who is
// online, and starting a match.

// Starts a match and opens it. who: a student to invite, or none for a
// random player.
const useStart = () => {
  const navigate = useNavigate();
  const [isBusy, setIsBusy] = useState(false);
  const start = async (game, who, options = { state: { fromGames: true } }) => {
    if (isBusy) return;
    setIsBusy(true);
    try {
      const view = who
        ? await gameApi.invite(game, who._id)
        : await gameApi.quick(game);
      navigate(matchLink(view._id), options);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };
  return [start, isBusy];
};

// The top 3 inside the page card. Tap: the whole leaderboard.
export const TopThree = ({ lobby, onOpen }) => {
  const top = lobby?.top || [];
  const me = lobby?.me;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="Open the leaderboard"
      className="mt-3 w-full rounded-[20px] bg-white/85 p-3 text-left shadow-[0_0_0_1px_rgba(19,32,26,0.05)] active:scale-[0.99] duration-150"
    >
      <span className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-bold text-[#5B3FB0]">
          🏆 Top players
        </span>
        <span className="text-[12px] font-semibold text-[#0F7A47]">
          See all ›
        </span>
      </span>
      {!lobby ? (
        <span className="mt-2 grid grid-cols-3 gap-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-[86px] rounded-2xl bg-[#F4F1FF] animate-pulse"
            />
          ))}
        </span>
      ) : top.length === 0 ? (
        <span className="block text-[13px] leading-5 text-[#4F5F57] mt-1">
          Nobody is on the board yet. Win a game and be the first! 🚀
        </span>
      ) : (
        <span className="mt-2 grid grid-cols-3 gap-2">
          {top.map((item, i) => (
            <span
              key={item.user._id}
              className="flex flex-col items-center text-center rounded-2xl py-2 px-1"
              style={{ background: ["#FFF6DB", "#F2F4F7", "#FCEBDD"][i] }}
            >
              <span className="relative">
                <Avatar
                  person={item.user}
                  className="w-11 h-11 rounded-full ring-2 ring-white"
                />
                <span
                  className="absolute -right-2 -bottom-1 text-[18px] leading-none"
                  aria-hidden="true"
                >
                  {MEDALS[i]}
                </span>
              </span>
              <span className="block w-full text-[12px] font-semibold leading-4 truncate mt-1.5">
                {firstName(item.user)}
              </span>
              <span className="block text-[11px] font-bold leading-4 text-[#5B3FB0] tabular-nums">
                {item.points} pts
              </span>
            </span>
          ))}
        </span>
      )}
      {me?.points > 0 && (
        <span className="block text-[12px] font-semibold text-[#2B3A33] mt-2">
          ⭐ You: {me.points} pts{me.rank ? ` · #${me.rank}` : ""}
        </span>
      )}
    </button>
  );
};

// "Nila wants to play Quick math": Play or No.
export const InviteList = ({ invites, onAnswer }) => {
  const navigate = useNavigate();
  if (!invites?.length) return null;
  const answer = async (invite, isYes) => {
    if (isYes) await acceptInvite(invite._id, navigate);
    else await gameApi.decline(invite._id).catch(() => {});
    onAnswer?.();
  };
  return (
    <section aria-label="Invites" className="flex flex-col gap-2">
      {invites.map((invite) => {
        const info = GAME_INFO[invite.game];
        return (
          <div
            key={invite._id}
            className="ui-card ui-pop flex items-center gap-3 !p-3 shadow-[inset_0_0_0_2px_#F5B544]"
          >
            <Avatar person={invite.from} className="w-11 h-11 rounded-full" />
            <p className="flex-1 min-w-0 text-[14px] leading-5">
              <b>{firstName(invite.from)}</b> wants to play
              <span className="block text-[13px] text-[#5B6B63] truncate">
                {info.emoji} {info.title}
              </span>
            </p>
            <button
              type="button"
              onClick={() => answer(invite, false)}
              className="h-10 px-3 rounded-full bg-[#F4F7F5] text-[13px] font-semibold"
            >
              No
            </button>
            <button
              type="button"
              onClick={() => answer(invite, true)}
              className="h-10 px-4 rounded-full bg-[#0F7A47] text-white text-[13px] font-semibold"
            >
              Play
            </button>
          </div>
        );
      })}
    </section>
  );
};

// A sheet to pick a game: for a random player, or to invite one student.
const GamePicker = ({ who, isOpen, onClose, onPick, isBusy }) => (
  <Sheet
    isOpen={isOpen}
    handleClose={onClose}
    title={who ? `Play with ${firstName(who)}` : "Play with a random student"}
  >
    <p className="text-[14px] ui-muted -mt-1 mb-3">
      {who
        ? `Pick a game. ${firstName(who)} gets an invite and has 90 seconds to say yes.`
        : "Pick a game. You play with the next student who looks for the same game."}
    </p>
    <div className="grid grid-cols-2 gap-2.5">
      {GAME_IDS.map((game) => (
        <button
          key={game}
          type="button"
          disabled={isBusy}
          onClick={() => onPick(game)}
          className="rounded-2xl bg-[#F4F7F5] p-3 text-left active:scale-[0.97] duration-150 disabled:opacity-60"
        >
          <span className="text-[28px] leading-none" aria-hidden="true">
            {GAME_INFO[game].emoji}
          </span>
          <span className="block text-[15px] font-bold mt-2">
            {GAME_INFO[game].title}
          </span>
          <span className="block text-[12px] ui-muted">
            {GAME_INFO[game].goal}
          </span>
        </button>
      ))}
    </div>
  </Sheet>
);

const OnlineDot = ({ count }) => (
  <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0F7A47]">
    <span className="relative flex w-2 h-2" aria-hidden="true">
      <span className="absolute inset-0 rounded-full bg-[#22C55E] animate-ping opacity-70" />
      <span className="relative w-2 h-2 rounded-full bg-[#22C55E]" />
    </span>
    {count} online
  </span>
);

// On the games page: who is online now, and the random player button.
export const OnlineNow = ({ lobby, isFailed }) => {
  const [picking, setPicking] = useState(null); // { who } while the sheet is open
  const [start, isBusy] = useStart();
  const people = lobby?.online || [];
  return (
    <section aria-label="Play online" className="ui-card flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[17px] font-bold">🌐 Play online</h3>
        {lobby && <OnlineDot count={people.length} />}
      </div>
      {isFailed && !lobby ? (
        <p className="text-[13px] ui-muted">
          Can&apos;t reach the server. Online games need the internet; the
          games below work without it.
        </p>
      ) : people.length > 0 ? (
        <>
          <p className="text-[13px] leading-[18px] ui-muted -mt-1">
            Tap a student to invite them, or play with a random one.
          </p>
          <ScrollRow className="flex gap-3 px-4 pb-1">
            {people.map((person) => (
              <button
                key={person._id}
                type="button"
                disabled={person.isBusy}
                onClick={() => setPicking({ who: person })}
                aria-label={`Invite ${person.name}${person.isBusy ? ", playing now" : ""}`}
                className="w-[68px] shrink-0 flex flex-col items-center text-center active:scale-95 duration-150 disabled:opacity-60"
              >
                <span className="relative">
                  <Avatar
                    person={person}
                    className="w-14 h-14 rounded-full ring-2 ring-[#E7F8EF]"
                  />
                  <span
                    className={`absolute right-0 bottom-0 w-3.5 h-3.5 rounded-full ring-2 ring-white ${
                      person.isBusy ? "bg-[#F5B544]" : "bg-[#22C55E]"
                    }`}
                    aria-hidden="true"
                  />
                </span>
                <span className="block w-full text-[12px] font-semibold leading-4 truncate mt-1">
                  {firstName(person)}
                </span>
                <span className="block w-full text-[11px] leading-4 text-[#5B6B63] truncate">
                  {person.isBusy
                    ? "Playing"
                    : shortDepartment(person.department || "")}
                </span>
              </button>
            ))}
          </ScrollRow>
        </>
      ) : (
        <p className="text-[13px] leading-[18px] ui-muted -mt-1">
          {lobby
            ? "Nobody else is online right now. Tap Random player and wait a little, or ask a classmate to open Games."
            : "Looking who is online..."}
        </p>
      )}
      <button
        type="button"
        onClick={() => setPicking({ who: null })}
        className="ui-btn w-full"
      >
        🎲 Random player
      </button>
      <GamePicker
        who={picking?.who}
        isOpen={!!picking}
        isBusy={isBusy}
        onClose={() => setPicking(null)}
        onPick={(game) => start(game, picking?.who)}
      />
    </section>
  );
};

// A match that is still on (after the back button, for example).
export const ActiveMatch = ({ active }) => {
  const navigate = useNavigate();
  if (!active) return null;
  const info = GAME_INFO[active.game];
  return (
    <button
      type="button"
      onClick={() =>
        navigate(matchLink(active._id), { state: { fromGames: true } })
      }
      className="ui-card ui-pop flex items-center gap-3 !p-3 text-left shadow-[inset_0_0_0_2px_#0F7A47]"
    >
      <span className="text-[28px] leading-none" aria-hidden="true">
        {info.emoji}
      </span>
      <span className="flex-1 min-w-0">
        <span className="block text-[14px] font-bold">
          Your {info.title} match is still on
        </span>
        <span className="block text-[13px] ui-muted">
          Go back before the other player wins.
        </span>
      </span>
      <span className="h-10 px-4 rounded-full bg-[#0F7A47] text-white text-[13px] font-semibold flex items-center">
        Back to it
      </span>
    </button>
  );
};

// Inside a game, "Online": a random player or a student who is online.
export const OnlinePlay = ({ game, onExit }) => {
  const info = GAME_INFO[game];
  const { lobby, isFailed } = useLobby(6000);
  const [start, isBusy] = useStart();
  // The match takes the place of this screen, so "back" leaves both.
  const open = (who) =>
    start(game, who, { replace: true, state: { fromGames: true } });
  const people = lobby?.online || [];
  return (
    <GameShell
      emoji={info.emoji}
      title={`${info.title} online`}
      onExit={onExit}
    >
      <div className="ui-card flex flex-col items-center text-center py-6">
        <span className="text-[44px] leading-none ui-float" aria-hidden="true">
          🎲
        </span>
        <p className="text-[18px] font-bold mt-3">Play with a random student</p>
        <p className="text-[13px] leading-[18px] ui-muted mt-1 max-w-[280px]">
          {info.goal}. A win gives 3 points on the leaderboard, a draw 1.
        </p>
        <button
          type="button"
          disabled={isBusy}
          onClick={() => open(null)}
          className="ui-btn mt-4 w-full max-w-[260px] disabled:opacity-60"
        >
          Find a player
        </button>
      </div>

      <div className="flex items-center justify-between mx-1">
        <h3 className="text-[16px] font-bold">Online now</h3>
        {lobby && <OnlineDot count={people.length} />}
      </div>
      {people.length === 0 ? (
        <p className="ui-card text-[14px] leading-5 ui-muted text-center">
          {isFailed
            ? "Can't reach the server. Please check the internet."
            : lobby
              ? "Nobody else is online right now. Tap Find a player and wait a little, or ask a classmate to open Games."
              : "Looking who is online..."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {people.map((person) => (
            <li
              key={person._id}
              className="ui-card flex items-center gap-3 !p-3"
            >
              <Avatar person={person} className="w-11 h-11 rounded-full" />
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-semibold truncate">
                  {person.name}
                </span>
                <span className="block text-[12px] text-[#5B6B63] truncate">
                  {shortDepartment(person.department || "")} · ⭐{" "}
                  {person.points} pts
                </span>
              </span>
              {person.isBusy ? (
                <span className="h-9 px-3 rounded-full bg-[#FFF1DB] text-[#9A5B00] text-[12px] font-semibold flex items-center">
                  Playing
                </span>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => open(person)}
                  className="h-10 px-4 rounded-full bg-[#0F7A47] text-white text-[13px] font-semibold active:scale-95 duration-150 disabled:opacity-60"
                >
                  Invite
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </GameShell>
  );
};
