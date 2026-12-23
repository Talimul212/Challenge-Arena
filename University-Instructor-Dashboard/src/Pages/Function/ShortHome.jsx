import { useLocation, useParams } from "react-router-dom";
import LostCard from "../../Components/Common/LostCard";
import { sideBarData } from "../../demoData";
import { canOpen } from "../../helpers/access";
import { useSession } from "../../hooks/useSession";
import Faculty from "./Components/Faculty/Faculty";
import Batch from "./Components/Batch/Batch";
import Teachers from "./Components/Teachers/Teachers";
import Courses from "./Components/Courses/Courses";
import Classes from "./Components/Class/Classes";
import Exam from "./Components/Exam/Exam";
import Gallery from "./Components/Gallery/Gallery";
import Accounts from "./Components/Accounts/Accounts";
import Media from "./Components/Media/Media";
import Notice from "./Components/Notice/Notice";
import HomeSlider from "./Components/HomeSlider/HomeSlider";
import Games from "./Components/Games/Games";
import Newsfeed from "./Components/Newsfeed/Newsfeed";
import Inbox from "./Components/Inbox/Inbox";
import Profile from "./Components/Profile/Profile";
import BloodBank from "./Components/BloodBank/BloodBank";
import Students from "./Components/Students/Students";
import StudentChat from "./Components/StudentChat/StudentChat";

// A wrong address inside the dashboard: the menu stays, and the card offers
// the pages this person can open.
const NotFound = () => {
  const { pathname } = useLocation();
  const session = useSession();
  const links = sideBarData
    .filter((page) => canOpen(session, page.route))
    .slice(0, 6);
  return (
    <div className="grid min-h-[70vh] place-items-center py-6">
      <LostCard kind="missing" path={pathname} links={links} />
    </div>
  );
};

const ShortHome = () => {
  const { id } = useParams();
  return (
    <div className="mx-auto max-w-[1400px]">
      {id === "faculty" ? (
        <Faculty />
      ) : id === "batch" ? (
        <Batch />
      ) : id === "students" ? (
        <Students />
      ) : id === "teachers" ? (
        <Teachers />
      ) : id === "courses" ? (
        <Courses />
      ) : id === "classes" ? (
        <Classes />
      ) : id === "examSchedules" ? (
        <Exam />
      ) : id === "gallery" ? (
        <Gallery />
      ) : id === "accounts" ? (
        <Accounts />
      ) : id === "media" ? (
        <Media />
      ) : id === "noticeEvent" ? (
        <Notice />
      ) : id === "homeSlider" ? (
        <HomeSlider />
      ) : id === "games" ? (
        <Games />
      ) : id === "newsfeed" ? (
        <Newsfeed />
      ) : id === "notifications" ? (
        <Inbox />
      ) : id === "profile" ? (
        <Profile />
      ) : id === "bloodBank" ? (
        <BloodBank />
      ) : id === "studentChat" ? (
        <StudentChat />
      ) : (
        <NotFound />
      )}
    </div>
  );
};

export default ShortHome;
