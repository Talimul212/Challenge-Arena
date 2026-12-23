import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { shortDepartment } from "../../../helpers/format";

// Two big doors on the home page: the games and the news.
// Nothing loads here, so the home page stays fast.
const PlayAndNews = () => {
  const department = useSelector(
    (state) => state?.auth?.currentUser?.department,
  );
  const field = shortDepartment(department || "");
  const doors = [
    {
      to: "/buI/games",
      emoji: "🎮",
      title: "Games",
      text: "4 quick games",
      background: "from-[#F1ECFF] to-[#FBF9FF]",
      ink: "text-[#5B3FB0]",
    },
    {
      to: "/buI/news",
      emoji: "🗞️",
      title: "News",
      text: field ? `For ${field} & BD` : "For your field",
      background: "from-[#E8F5FF] to-[#F7FBFF]",
      ink: "text-[#0A6AA8]",
    },
  ];
  return (
    <section className="flex flex-col gap-3" aria-label="Games and news">
      <h2 className="mx-1 text-base font-bold">Break time 🎮</h2>
      <div className="grid grid-cols-2 gap-2.5">
        {doors.map((door) => (
          <Link
            key={door.to}
            to={door.to}
            className={`relative overflow-hidden rounded-[22px] p-3.5 bg-gradient-to-br ${door.background} shadow-[0_1px_2px_rgba(19,32,26,0.06)] active:scale-[0.97] duration-150 flex items-center gap-3`}
          >
            <span
              className="w-11 h-11 shrink-0 rounded-2xl bg-white flex items-center justify-center text-[22px] leading-none"
              aria-hidden="true"
            >
              {door.emoji}
            </span>
            <span className="min-w-0">
              <span className="block text-[15px] font-bold leading-5 text-[#13201A]">
                {door.title}
              </span>
              <span
                className={`block text-[12px] font-semibold truncate ${door.ink}`}
              >
                {door.text}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default PlayAndNews;
