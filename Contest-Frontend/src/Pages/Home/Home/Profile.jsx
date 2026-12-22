/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { LuExternalLink, LuSlidersHorizontal } from "react-icons/lu";
import Avatar from "../../../Components/Common/Avatar";
import { shortDepartment } from "../../../helpers/format";
import { campusPhoto } from "../../SixCard/Components/gellary/photos";

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return ["☀️", "Good morning"];
  if (hour < 18) return ["🌤️", "Good afternoon"];
  return ["🌙", "Good evening"];
};

// The student's CGPA, credits and semester in three small cards.
export const MyNumbers = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const semester = Number(currentUser?.semseter) || null;
  const cgpa = Number(currentUser?.cgpa);
  const credits = Number(currentUser?.credits);
  const numbers = [
    ["🎯", cgpa > 0 ? cgpa.toFixed(2) : "–", "CGPA"],
    [
      "📚",
      credits >= 0 && currentUser?.credits != null ? credits : "–",
      "Credits",
    ],
    ["🗓️", semester || "–", "Semester"],
  ];

  return (
    <section className="grid grid-cols-3 gap-2" aria-label="My numbers">
      {numbers.map(([icon, value, label]) => (
        <div key={label} className="ui-card !p-3">
          <span className="text-[18px] leading-none" aria-hidden="true">
            {icon}
          </span>
          <p className="text-[20px] font-bold leading-6 mt-1.5">{value}</p>
          <p className="text-[12px] font-medium text-[#6B7A72]">{label}</p>
        </div>
      ))}
    </section>
  );
};

// The welcome card on the campus photo and the buttons under it.
const Profile = ({ onCustomize }) => {
  const { currentUser } = useSelector((state) => state?.auth);
  const [emoji, hello] = greeting();
  const semester = Number(currentUser?.semseter) || null;
  const about = [
    shortDepartment(currentUser?.department || ""),
    currentUser?.batch,
    semester && `Semester ${semester}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-[24px] h-[188px] bg-[#0F7A47]">
        <img
          src={campusPhoto}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[rgba(6,30,18,0.88)] via-[rgba(6,30,18,0.35)] to-[rgba(6,30,18,0.05)]" />
        <div className="relative h-full p-4 flex flex-col justify-between text-white">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[rgba(255,255,255,0.2)] px-3 py-1 text-[13px] font-semibold">
              <span aria-hidden="true">{emoji}</span>
              {hello}
            </span>
            <Link
              to="/profile"
              aria-label="Open my profile"
              className="rounded-full ring-2 ring-white shrink-0"
            >
              <Avatar person={currentUser} className="w-12 h-12 rounded-full" />
            </Link>
          </div>
          <div className="min-w-0">
            <h1 className="text-[24px] font-bold leading-7 tracking-tight truncate">
              {currentUser?.name}
            </h1>
            {about && (
              <p className="text-[13px] text-white/85 mt-1 truncate">{about}</p>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-2.5">
        <Link to="/profile" className="ui-btn flex-1 !min-h-[44px] !text-sm">
          My profile
        </Link>
        <a
          href="https://www.bubban.ac.bd/"
          target="_blank"
          rel="noreferrer"
          className="ui-btn-soft flex-1 !bg-white shadow-[0_0_0_1px_#E3E9E6]"
        >
          BUBBAN <LuExternalLink size={16} aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={onCustomize}
          aria-label="Customize home"
          title="Customize home"
          className="w-11 h-11 shrink-0 rounded-2xl bg-white shadow-[0_0_0_1px_#E3E9E6] flex items-center justify-center text-[#0F7A47] active:scale-[0.97] duration-150"
        >
          <LuSlidersHorizontal size={19} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
};

export default Profile;
