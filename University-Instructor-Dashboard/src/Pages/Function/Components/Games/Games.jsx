/* eslint-disable react/prop-types */
import { useEffect } from "react";
import {
  LuActivity,
  LuGamepad2,
  LuRefreshCw,
  LuTrophy,
  LuUsers,
} from "react-icons/lu";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHead from "../../../../Components/Common/PageHead";
import StudentAvatar from "../../../../Components/Common/StudentAvatar";
import { fromNow } from "../../../../helpers/format";
import { shortDept } from "../../../../helpers/students";
import { BTN_LIGHT, PANEL, plural } from "../../../../helpers/ui";
import { useData } from "../../../../hooks/useData";

// How students use the games of the app: who plays, who is on top, and the
// matches. Only the admin sees it. It loads again every 20 seconds.
const GAMES = {
  ttt: ["⭕", "Tic-tac-toe"],
  memory: ["🃏", "Memory match"],
  math: ["⚡", "Quick math"],
  words: ["🔤", "Word scramble"],
};
const BEST = {
  math: "right answers in 60 s",
  words: "points",
  memory: "moves (fewer is better)",
};
const MEDALS = ["🥇", "🥈", "🥉"];

const Tile = ({ label, value, note }) => (
  <div className={`${PANEL} p-4`}>
    <p className="text-xs font-semibold text-slate-500">{label}</p>
    <p className="mt-1 text-3xl font-bold tabular-nums text-[#0B1F14]">
      {value}
    </p>
    {note && <p className="mt-0.5 text-xs text-slate-500">{note}</p>}
  </div>
);

const Players = ({ match }) => (
  <span className="flex min-w-0 items-center gap-1.5">
    <StudentAvatar student={match.players[0]} className="h-7 w-7 text-[11px]" />
    <span className="truncate font-semibold">{match.players[0]?.name}</span>
    <span className="shrink-0 text-xs text-slate-400">vs</span>
    <StudentAvatar student={match.players[1]} className="h-7 w-7 text-[11px]" />
    <span className="truncate font-semibold">{match.players[1]?.name}</span>
  </span>
);

const resultOf = (match) => {
  if (match.winner === null || match.winner === undefined) return "Draw 🤝";
  const name = match.players[match.winner]?.name || "A student";
  return match.endReason === "left"
    ? `${name} won (the other left)`
    : `${name} won`;
};

const Games = () => {
  const { data, error, load } = useData("/games/admin/overview");

  useEffect(() => {
    const timer = setInterval(
      () => document.visibilityState === "visible" && load(),
      20000,
    );
    return () => clearInterval(timer);
  }, [load]);

  if (!data) {
    return (
      <div className={PANEL}>
        <EmptyState
          Icon={LuGamepad2}
          title={error || "Loading..."}
          note={error ? "Please try again." : ""}
        />
      </div>
    );
  }

  const { totals, week, playing, recent, top, bests } = data;
  const weekTotal = Object.values(week).reduce((sum, n) => sum + n, 0);

  return (
    <div className="space-y-5">
      <PageHead
        title="Games"
        note="How students use the games in the app: online matches, the leaderboard and the best scores. It updates every 20 seconds."
        chips={[
          { label: `${totals.online} online now`, Icon: LuActivity },
          { label: `${totals.players} on the leaderboard`, Icon: LuUsers },
          {
            label: `${plural(weekTotal, "match")} this week`,
            Icon: LuTrophy,
          },
        ]}
      >
        <button type="button" onClick={load} className={BTN_LIGHT}>
          <LuRefreshCw size={16} aria-hidden="true" /> Refresh
        </button>
      </PageHead>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Tile
          label="Online in the app"
          value={totals.online}
          note="last 75 seconds"
        />
        <Tile
          label="Playing now"
          value={totals.playingNow}
          note="online matches"
        />
        <Tile
          label="Matches today"
          value={totals.matchesToday}
          note="last 24 hours"
        />
        <Tile
          label="Rounds alone today"
          value={totals.soloToday}
          note="that gave points"
        />
        <Tile
          label="Players with points"
          value={totals.players}
          note="on the leaderboard"
        />
      </div>

      <section
        aria-label="Matches this week"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        {Object.entries(GAMES).map(([id, [emoji, name]]) => (
          <div key={id} className={`${PANEL} flex items-center gap-3 p-4`}>
            <span
              aria-hidden="true"
              className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-50 text-2xl"
            >
              {emoji}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-[#0B1F14]">
                {name}
              </span>
              <span className="block text-xs text-slate-500">
                <b className="text-base tabular-nums text-[#0B1F14]">
                  {week[id] || 0}
                </b>{" "}
                {(week[id] || 0) === 1 ? "match" : "matches"} this week
              </span>
            </span>
          </div>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section aria-label="Top players" className={`${PANEL} p-5`}>
          <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1F14]">
            <LuTrophy size={18} aria-hidden="true" className="text-amber-500" />
            Top players
          </h3>
          {top.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              Nobody has points yet.
            </p>
          ) : (
            <ol className="mt-3 divide-y divide-slate-100">
              {top.map((item, i) => (
                <li
                  key={item.user._id}
                  className="flex items-center gap-3 py-2.5"
                >
                  <span className="w-7 text-center text-sm font-bold text-slate-500">
                    {MEDALS[i] || i + 1}
                  </span>
                  <StudentAvatar
                    student={item.user}
                    className="h-9 w-9 text-xs"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-[#0B1F14]">
                      {item.user.name}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      ID {item.user.studentId} ·{" "}
                      {shortDept(item.user.department)}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-bold tabular-nums text-[#17603D]">
                      {item.points} pts
                    </span>
                    <span className="block text-xs text-slate-500">
                      {item.wins} wins
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <div className="space-y-5">
          <section aria-label="Best scores" className={`${PANEL} p-5`}>
            <h3 className="text-base font-bold text-[#0B1F14]">
              Best scores alone
            </h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              {bests.map((best) => (
                <li key={best.game} className="rounded-2xl bg-slate-50 p-3">
                  <p className="text-xs font-semibold text-slate-500">
                    {GAMES[best.game][0]} {GAMES[best.game][1]}
                  </p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-[#0B1F14]">
                    {best.value ?? "—"}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {BEST[best.game]}
                  </p>
                  {best.user && (
                    <p className="mt-1 truncate text-xs font-semibold text-[#17603D]">
                      {best.user.name}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <section aria-label="Playing now" className={`${PANEL} p-5`}>
            <h3 className="flex items-center gap-2 text-base font-bold text-[#0B1F14]">
              <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </span>
              Playing now
            </h3>
            {playing.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No match right now.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {playing.map((match) => (
                  <li
                    key={match._id}
                    className="flex items-center gap-3 rounded-2xl bg-emerald-50/60 px-3 py-2 text-sm"
                  >
                    <span aria-hidden="true" className="text-lg">
                      {GAMES[match.game][0]}
                    </span>
                    <Players match={match} />
                    {match.game !== "ttt" && (
                      <span className="ms-auto shrink-0 font-bold tabular-nums">
                        {match.scores.join(" : ")}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section aria-label="Last matches" className={`${PANEL} p-5`}>
        <h3 className="text-base font-bold text-[#0B1F14]">Last matches</h3>
        {recent.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No finished match yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {recent.map((match) => (
              <li
                key={match._id}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5 text-sm"
              >
                <span className="w-32 shrink-0 text-xs font-semibold text-slate-500">
                  {GAMES[match.game][0]} {GAMES[match.game][1]}
                </span>
                <span className="min-w-0 flex-1">
                  <Players match={match} />
                </span>
                <span className="text-xs font-semibold text-[#17603D]">
                  {resultOf(match)}
                </span>
                <span className="w-20 text-right text-xs text-slate-400">
                  {fromNow(match.updatedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default Games;
