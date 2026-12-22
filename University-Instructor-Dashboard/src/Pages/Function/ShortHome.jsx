import { useParams } from "react-router-dom";
import Faculty from "./Components/Faculty/Faculty";
import Batch from "./Components/Batch/Batch";
import Teachers from "./Components/Teachers/Teachers";
import Courses from "./Components/Courses/Courses";
import Classes from "./Components/Class/Classes";
import Exam from "./Components/Exam/Exam";
import Gallery from "./Components/Gallery/Gallery";
import Accounts from "./Components/Accounts/Accounts";
import Notice from "./Components/Notice/Notice";
import Newsfeed from "./Components/Newsfeed/Newsfeed";
import Inbox from "./Components/Inbox/Inbox";
import Profile from "./Components/Profile/Profile";
import BloodBank from "./Components/BloodBank/BloodBank";

const ShortHome = () => {
  const { id } = useParams();
  return (
    <div className="h-[100vh]">
      {id === "faculty" ? (
        <Faculty />
      ) : id === "batch" ? (
        <Batch />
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
      ) : id === "noticeEvent" ? (
        <Notice />
      ) : id === "newsfeed" ? (
        <Newsfeed />
      ) : id === "notifications" ? (
        <Inbox />
      ) : id === "profile" ? (
        <Profile />
      ) : id === "bloodBank" ? (
        <BloodBank />
      ) : (
        ""
      )}
    </div>
  );
};

export default ShortHome;
