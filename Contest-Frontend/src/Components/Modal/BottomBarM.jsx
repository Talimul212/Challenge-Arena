/* eslint-disable react/prop-types */
import { Link, useLocation } from "react-router-dom";
import {
  LuBarChart3,
  LuBell,
  LuBookOpen,
  LuBuilding2,
  LuCalculator,
  LuGamepad2,
  LuGlobe,
  LuGraduationCap,
  LuImage,
  LuInfo,
  LuLineChart,
  LuMegaphone,
  LuMessageSquare,
  LuNewspaper,
  LuX,
} from "react-icons/lu";
import { useNoScroll } from "../../hooks/useOnlyOneMenu";

// The pages in four groups.
const groups = [
  {
    title: "Community",
    items: [
      { route: "/buI/newsfeed", title: "Newsfeed", Icon: LuNewspaper },
      { route: "/buI/messages", title: "Messages", Icon: LuMessageSquare },
      { route: "/buI/createPoll", title: "Create poll", Icon: LuBarChart3 },
      { route: "/buI/noticeEvent", title: "Notices", Icon: LuMegaphone },
    ],
  },
  {
    title: "Study",
    items: [
      { route: "/buI/course", title: "Courses", Icon: LuBookOpen },
      { route: "/buI/faculty", title: "Faculty", Icon: LuBuilding2 },
      { route: "/buI/cgpa", title: "CGPA", Icon: LuCalculator },
      { route: "/buI/cgpaAnalyzer", title: "Analyzer", Icon: LuLineChart },
    ],
  },
  {
    title: "Campus & more",
    items: [
      { route: "/buI/tuition", title: "Tuition", Icon: LuGraduationCap },
      { route: "/buI/gellary", title: "Gallery", Icon: LuImage },
      { route: "/buI/notifications", title: "Alerts", Icon: LuBell },
      { route: "/buI/about", title: "About", Icon: LuInfo },
    ],
  },
  {
    title: "Break time",
    items: [
      { route: "/buI/games", title: "Games", Icon: LuGamepad2 },
      { route: "/buI/news", title: "News", Icon: LuGlobe },
    ],
  },
];

// The sheet that opens from "More" in the bottom bar. It sits above the
// bottom bar, so the bar stays usable. A tap outside closes it.
const BottomBarM = ({ isOpen, handleClose }) => {
  const { pathname } = useLocation();
  useNoScroll(isOpen);
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[98]" onClick={handleClose}>
      <div
        className="ui-fade absolute inset-0 bg-[#0E1A14]/45"
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-label="More pages"
        onClick={(e) => e.stopPropagation()}
        className="ui-up absolute inset-x-3 bottom-[calc(110px+env(safe-area-inset-bottom))] max-w-xl mx-auto max-h-[70vh] overflow-y-auto no-scrollbar bg-white rounded-[24px] px-4 pt-2 pb-3 shadow-[0_-1px_0_rgba(19,32,26,0.06),0_-12px_32px_rgba(14,26,20,0.14)]"
      >
        <div
          className="w-9 h-1 rounded-full bg-[#DCE2DF] mx-auto"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between mt-1">
          <h2 className="text-[17px] font-semibold tracking-[-0.01em]">
            All features
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={handleClose}
            className="w-10 h-10 -me-2 rounded-full flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5]"
          >
            <LuX size={20} aria-hidden="true" />
          </button>
        </div>
        {groups.map(({ title, items }, index) => (
          <section
            key={title}
            className={index ? "mt-1 pt-2 border-t border-[#EDF0EE]" : ""}
          >
            <h3 className="text-[12px] font-medium text-[#6B7A72] px-1 pb-1">
              {title}
            </h3>
            <div className="grid grid-cols-4">
              {items.map(({ route, title: name, Icon }) => {
                const isHere = pathname === route;
                return (
                  <Link
                    key={route}
                    to={route}
                    onClick={handleClose}
                    aria-current={isHere ? "page" : undefined}
                    className="group flex flex-col items-center gap-1.5 pt-1.5 pb-3"
                  >
                    <span
                      className={`w-12 h-12 rounded-[14px] flex items-center justify-center duration-150 ${
                        isHere
                          ? "bg-[#EBF4EF] text-[#0F7A47]"
                          : "bg-[#F4F7F5] text-[#26352D] group-hover:bg-[#EDF0EE]"
                      }`}
                    >
                      <Icon
                        size={21}
                        strokeWidth={isHere ? 2.1 : 1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <span
                      className={`text-[12px] text-center leading-4 ${
                        isHere
                          ? "font-semibold text-[#0B5E37]"
                          : "font-medium text-[#26352D]"
                      }`}
                    >
                      {name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default BottomBarM;
