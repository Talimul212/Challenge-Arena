import { useCallback, useState } from "react";
import { LuLayoutDashboard } from "react-icons/lu";
import Profile, { MyNumbers } from "./Profile";
import WhatsNew from "./WhatsNew";
import CampusMoments from "./CampusMoments";
import PlayAndNews from "./PlayAndNews";
import CustomizeHome from "./CustomizeHome";
import ClassCard from "../../../Components/Card/ClassCard";
import { CampusTiles, StudyTiles } from "../../../Components/Card/FourCard";
import QuoteBanner from "../../../Components/Banner/QuoteBanner";
import EmptyState from "../../../Components/Common/EmptyState";
import { useHomeLayout } from "../../../hooks/useHomeLayout";

const parts = {
  numbers: MyNumbers,
  news: WhatsNew,
  classes: ClassCard,
  quote: QuoteBanner,
  study: StudyTiles,
  campus: CampusTiles,
  play: PlayAndNews,
  moments: CampusMoments,
};

// The home page. The welcome card is always first; the student picks which
// other parts show and in what order.
const Home = () => {
  const home = useHomeLayout();
  const [isEditing, setIsEditing] = useState(false);
  const openEditor = useCallback(() => setIsEditing(true), []);
  const closeEditor = useCallback(() => setIsEditing(false), []);
  const shown = home.layout.order.filter(
    (id) => !home.layout.hidden.includes(id),
  );

  return (
    <div className="max-w-xl xl:max-w-[1040px] mx-auto px-4 pt-1 pb-28 flex flex-col gap-4">
      <Profile onCustomize={openEditor} />
      {/* Two columns on big screens. */}
      {shown.length > 0 && (
        <div className="flex flex-col gap-4 xl:block xl:columns-2 xl:gap-4 xl:[&>*]:break-inside-avoid xl:[&>*]:mb-4">
          {shown.map((id) => {
            const Part = parts[id];
            return <Part key={id} />;
          })}
        </div>
      )}

      {shown.length === 0 ? (
        <EmptyState
          icon={LuLayoutDashboard}
          emoji="🙈"
          title="Everything is hidden"
          text="Turn on the parts you want to see on your home page."
          action={{ label: "Customize home", onClick: openEditor }}
        />
      ) : (
        <button
          type="button"
          onClick={openEditor}
          className="flex items-center gap-3 rounded-[22px] border-2 border-dashed border-[#CFE3D8] p-3.5 text-left active:bg-[#F4F7F5] duration-150"
        >
          <span
            className="w-11 h-11 shrink-0 rounded-full bg-[#E7F8EF] flex items-center justify-center text-[20px] leading-none"
            aria-hidden="true"
          >
            🎨
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold leading-5">
              Make home yours
            </span>
            <span className="block text-[13px] ui-muted">
              {home.layout.hidden.length > 0
                ? `${home.layout.hidden.length} hidden · show, hide or move parts`
                : "Show, hide or move parts of this page"}
            </span>
          </span>
        </button>
      )}

      <CustomizeHome isOpen={isEditing} handleClose={closeEditor} home={home} />
    </div>
  );
};

export default Home;
