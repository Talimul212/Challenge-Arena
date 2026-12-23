/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import Avatar from "../../../../Components/Common/Avatar";
import Tabs from "../../../../Components/Common/Tabs";
import { shortDepartment } from "../../../../helpers/format";
import { GameShell } from "./parts";
import { BOARDS, MEDALS, firstName, gameApi } from "./onlineKit";

const NOTES = {
  overall:
    "Points: an online win 3, a draw 1, and 1 for each round you finish alone (up to 20 a day).",
  math: "The most right answers in 60 seconds, alone.",
  words: "The most points in one word game, alone.",
  memory: "The fewest moves to find all 8 pairs, alone. Fewer is better!",
  ttt: "Wins against other students online.",
};

// The podium: 2nd, 1st, 3rd, with the 1st one higher.
const Podium = ({ list, unit }) => {
  const order = [list[1], list[0], list[2]];
  return (
    <div className="grid grid-cols-3 items-end gap-2 pt-2">
      {order.map((item, k) => {
        if (!item) return <span key={k} />;
        const place = item.rank - 1;
        return (
          <div
            key={item.user._id}
            className="flex flex-col items-center text-center ui-up"
          >
            <span className="relative">
              <Avatar
                person={item.user}
                className={`${place === 0 ? "w-[72px] h-[72px]" : "w-14 h-14"} rounded-full ring-4 ${
                  item.isMe ? "ring-[#0F7A47]" : "ring-white"
                }`}
              />
              <span
                className="absolute -right-1 -bottom-1 text-[24px] leading-none"
                aria-hidden="true"
              >
                {MEDALS[place]}
              </span>
            </span>
            <span className="block w-full text-[13px] font-bold leading-4 truncate mt-2">
              {item.isMe ? "You" : firstName(item.user)}
            </span>
            <span className="block w-full text-[11px] text-[#5B6B63] truncate">
              {shortDepartment(item.user.department || "")}
            </span>
            <span
              className={`mt-1.5 w-full rounded-t-2xl flex flex-col items-center justify-center font-bold text-[#5B3FB0] ${
                [
                  "h-[76px] bg-[#FFE9A8]",
                  "h-[56px] bg-[#E6E9EF]",
                  "h-[44px] bg-[#F8D9C2]",
                ][place]
              }`}
            >
              <span className="text-[18px] tabular-nums leading-5">
                {item.value}
              </span>
              <span className="text-[11px] font-semibold">{unit}</span>
            </span>
          </div>
        );
      })}
    </div>
  );
};

const Leaderboard = ({ onExit }) => {
  const [board, setBoard] = useState("overall");
  const [boards, setBoards] = useState({}); // board id: { list, me }
  const [isFailed, setIsFailed] = useState(false);
  const info = BOARDS.find((one) => one.id === board);
  const data = boards[board];

  useEffect(() => {
    let isOn = true;
    setIsFailed(false);
    gameApi
      .board(board)
      .then(
        (result) => isOn && setBoards((old) => ({ ...old, [board]: result })),
      )
      .catch(() => isOn && setIsFailed(true));
    return () => {
      isOn = false;
    };
  }, [board]);

  const rest = data?.list.slice(3) || [];
  const isMeShown = data?.list.some((item) => item.isMe);

  return (
    <GameShell emoji="🏆" title="Leaderboard" onExit={onExit}>
      <Tabs
        label="Leaderboard"
        options={BOARDS.map((one) => [one.id, one.label])}
        value={board}
        onChange={setBoard}
      />
      <p className="text-[13px] leading-[18px] ui-muted text-center px-3 -mt-1">
        {NOTES[board]}
      </p>

      {!data ? (
        <p role="status" className="py-12 text-center ui-muted">
          {isFailed
            ? "Can't load the leaderboard. Please check the internet."
            : "Loading..."}
        </p>
      ) : data.list.length === 0 ? (
        <div className="ui-card text-center py-8">
          <span
            className="text-[44px] leading-none ui-float inline-block"
            aria-hidden="true"
          >
            {info.emoji}
          </span>
          <p className="text-[17px] font-bold mt-3">Nobody here yet</p>
          <p className="text-[14px] ui-muted mt-1">
            Play a round and be the first on this board!
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-[24px] bg-gradient-to-b from-[#F1ECFF] to-[#FBF9FF] px-3 pt-3">
            <Podium list={data.list} unit={info.unit} />
          </div>
          {rest.length > 0 && (
            <ol className="ui-card !p-1.5 flex flex-col">
              {rest.map((item) => (
                <li
                  key={item.user._id}
                  className={`flex items-center gap-3 rounded-2xl px-2.5 py-2 ${
                    item.isMe ? "bg-[#E7F8EF]" : ""
                  }`}
                >
                  <span className="w-7 text-center text-[14px] font-bold text-[#5B6B63] tabular-nums">
                    {item.rank}
                  </span>
                  <Avatar
                    person={item.user}
                    className="w-10 h-10 rounded-full"
                  />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[14px] font-semibold truncate">
                      {item.isMe ? "You" : item.user.name}
                    </span>
                    <span className="block text-[12px] text-[#5B6B63] truncate">
                      {shortDepartment(item.user.department || "")}
                    </span>
                  </span>
                  <span className="text-[15px] font-bold tabular-nums text-[#5B3FB0]">
                    {item.value}
                    <span className="text-[11px] font-semibold ms-0.5">
                      {info.unit}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      {data && !isMeShown && (
        <p className="ui-card !py-3 text-center text-[14px] font-semibold">
          {data.me.rank
            ? `⭐ Your place: #${data.me.rank} · ${data.me.value} ${info.unit}`
            : "⭐ You are not on this board yet. Play a round!"}
        </p>
      )}
    </GameShell>
  );
};

export default Leaderboard;
