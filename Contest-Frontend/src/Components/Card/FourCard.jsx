/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const study = [
  ["/buI/classes", "📅", "Classes"],
  ["/buI/classmate", "👥", "Classmates"],
  ["/buI/course", "📘", "Courses"],
  ["/buI/completeCourse", "✅", "Results"],
  ["/buI/teacher", "🧑‍🏫", "Teachers"],
  ["/buI/examSchedules", "📝", "Exams"],
];

const campus = [
  ["/buI/noticeEvent", "📢", "Notices"],
  ["/buI/tuition", "🎓", "Tuition"],
  ["/buI/bloodBank", "🩸", "Blood bank"],
  ["/buI/cgpa", "🧮", "CGPA"],
  ["/buI/gellary", "📸", "Gallery"],
  ["/buySell", "🛍️", "Buy & Sell"],
  ["/buI/faculty", "🏛️", "Faculties"],
  ["/buI/newsfeed", "📰", "Newsfeed"],
];

const Tile = ({ to, emoji, title, isSmall }) => (
  <Link
    to={to}
    className={`ui-card !p-1.5 flex flex-col items-center justify-center text-[#13201A] active:scale-[0.97] duration-150 ${
      isSmall ? "h-[88px] gap-1.5" : "h-24 gap-2"
    }`}
  >
    <span
      className={`rounded-full bg-[#F4F7F5] flex items-center justify-center leading-none ${
        isSmall ? "w-10 h-10 text-[20px]" : "w-11 h-11 text-[22px]"
      }`}
      aria-hidden="true"
    >
      {emoji}
    </span>
    <span
      className={`font-semibold text-center leading-4 ${
        isSmall ? "text-[12px]" : "text-[13px]"
      }`}
    >
      {title}
    </span>
  </Link>
);

// The shortcut grids on the home page. Each one can be moved or hidden.
export const StudyTiles = () => (
  <section className="flex flex-col gap-3" aria-label="Study shortcuts">
    <h2 className="mx-1 text-base font-bold">Study 📚</h2>
    <div className="grid grid-cols-3 gap-2.5">
      {study.map(([to, emoji, title]) => (
        <Tile key={to} to={to} emoji={emoji} title={title} />
      ))}
    </div>
  </section>
);

export const CampusTiles = () => (
  <section className="flex flex-col gap-3" aria-label="Campus life shortcuts">
    <h2 className="mx-1 text-base font-bold">Campus life 🎈</h2>
    <div className="grid grid-cols-4 gap-2">
      {campus.map(([to, emoji, title]) => (
        <Tile key={to} to={to} emoji={emoji} title={title} isSmall />
      ))}
    </div>
  </section>
);
