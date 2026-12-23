/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import {
  LuCalendarPlus,
  LuGraduationCap,
  LuMegaphone,
  LuPlus,
} from "react-icons/lu";
import { useSession } from "../../hooks/useSession";
import { can } from "../../helpers/access";
import { greeting } from "../../helpers/home";

const SOFT =
  "bg-white text-[#0B1F14] ring-1 ring-slate-200/70 shadow-[0_6px_18px_-12px_rgba(16,40,28,0.4)] hover:ring-[#2E9E5B]/40";

// "Good evening, Talimul" and the main things to do, on top of the overview.
const OverviewHeader = ({ comingCount }) => {
  const session = useSession();
  const { name } = session;
  const firstName = name?.split(" ")[0] || "there";

  const actions = [
    {
      to: "/UI/students?add=1",
      area: "students",
      label: "Add student",
      Icon: LuPlus,
      look: "bg-[#17603D] text-white shadow-[0_10px_24px_-10px_rgba(23,96,61,0.7)] hover:bg-[#124D31]",
    },
    {
      to: "/UI/noticeEvent",
      area: "notices",
      label: "Post a notice",
      Icon: LuMegaphone,
    },
    {
      to: "/UI/teacherForm",
      area: "teachers",
      label: "Add teacher",
      Icon: LuGraduationCap,
    },
    {
      to: "/UI/examSchedules",
      area: "exams",
      label: "Exam day",
      Icon: LuCalendarPlus,
    },
  ].filter((item) => can(session, item.area, "edit"));

  return (
    <section
      aria-labelledby="h-hello"
      className="flex flex-wrap items-end justify-between gap-4"
    >
      <div className="min-w-0">
        <h2
          id="h-hello"
          className="text-[28px] font-semibold leading-tight tracking-tight text-[#0B1F14] sm:text-[36px]"
        >
          {greeting()}, {firstName}{" "}
          <span
            aria-hidden="true"
            className="inline-block origin-[70%_70%] motion-safe:animate-wave"
          >
            👋
          </span>
        </h2>
        <p className="mt-1 text-[15px] text-slate-700">
          {comingCount
            ? `${comingCount} ${
                comingCount === 1 ? "thing is" : "things are"
              } coming up on campus. Here is your day at a glance.`
            : "All calm on campus. Here is your day at a glance."}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {actions.map(({ to, label, Icon, look }) => (
          <Link
            key={to}
            to={to}
            className={`flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition motion-safe:hover:-translate-y-0.5 ${
              look || SOFT
            }`}
          >
            <Icon size={17} aria-hidden="true" />
            {label}
          </Link>
        ))}
      </div>
    </section>
  );
};

export default OverviewHeader;
