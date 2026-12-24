import { lazy } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import ClassMateCard from "../../Components/Card/ClassMateCard";
import Classes from "./Components/Classes/Classes";
import Course from "./Components/Course/Course";
import CompleteCourse from "./Components/CompleteCourse/CompleteCourse";
import TeacherList from "./Components/Teacher/TeacherList";
import ExamRoutine from "./Components/ExamRoutine/ExamRoutine";
import TuitionHome from "./Components/Tuition/TuitionHome";
import BloodBank from "./Components/BloodBank/BloodBank";
import Faculty from "./Components/Faculty/Faculty";
import CGPACalculator from "./Components/CGPACalculator/CGPACalculator";
// import samplePDF from "../../assets/PDF/Pdf1.pdf"; // Replace './sample.pdf' with the path to your PDF file

// Required to avoid issues with displaying PDFs in some environments
// pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const Gellary = lazy(() => import("./Components/gellary/Gellary"));
const Messages = lazy(() => import("./Components/Messages/Messages"));
const Newsfeed = lazy(() => import("./Components/Newsfeed/Newsfeed"));
const CreatePoll = lazy(() => import("./Components/Poll/CreatePoll"));
const NoticeEvent = lazy(() => import("./Components/Notice/NoticeEvent"));
const NotificationList = lazy(
  () => import("./Components/Notifications/NotificationList"),
);
const InfoPage = lazy(() => import("./Components/Info/InfoPage"));
const ContactUs = lazy(() => import("../Contact/ContactUs"));
const Feedback = lazy(() => import("../Feedback/Feedback"));
const AboutUs = lazy(() => import("./Components/AboutUs/AboutUs"));
const Games = lazy(() => import("./Components/Games/Games"));
const News = lazy(() => import("./Components/News/News"));
const CGPAAnalyzer = lazy(
  () => import("./Components/CGPAAnalyzer/CGPAAnalyzer"),
);

const SixCardDetails = () => {
  const { item } = useParams();
  //   const [numPages, setNumPages] = useState(null);
  //   const [pageNumber, setPageNumber] = useState(1);

  //   function onDocumentLoadSuccess({ numPages }) {
  //     setNumPages(numPages);
  //   }

  return (
    <>
      <SixCardDetailsContainer>
        <p>{/* Page {pageNumber} of {numPages} */}</p>
        {item === "classmate" ? (
          <ClassMateCard />
        ) : item === "course" ? (
          <Course />
        ) : item === "faculty" ? (
          <Faculty />
        ) : item === "classes" ? (
          <Classes />
        ) : item === "completeCourse" ? (
          <CompleteCourse />
        ) : item === "teacher" ? (
          <TeacherList />
        ) : item === "examSchedules" ? (
          <ExamRoutine />
        ) : item === "gellary" ? (
          <Gellary />
        ) : item === "about" ? (
          <AboutUs />
        ) : item === "cgpa" ? (
          <CGPACalculator />
        ) : item === "cgpaAnalyzer" ? (
          <CGPAAnalyzer />
        ) : item === "messages" ? (
          <Messages />
        ) : item === "newsfeed" ? (
          <Newsfeed />
        ) : item === "createPoll" ? (
          <CreatePoll />
        ) : item === "noticeEvent" ? (
          <NoticeEvent />
        ) : item === "notifications" ? (
          <NotificationList />
        ) : item === "contact" ? (
          <ContactUs />
        ) : item === "feedback" ? (
          <Feedback />
        ) : item === "privacyPolicy" || item === "termsConditions" ? (
          <InfoPage page={item} />
        ) : item === "tuition" ? (
          <TuitionHome />
        ) : item === "bloodBank" ? (
          <BloodBank />
        ) : item === "games" ? (
          <Games />
        ) : item === "news" ? (
          <News />
        ) : (
          <></>
        )}
      </SixCardDetailsContainer>
    </>
  );
};

export default SixCardDetails;
// Every page under /buI: the same width and side space, and room for the bottom bar.
const SixCardDetailsContainer = styled.div`
  width: 100%;
  max-width: 576px;
  margin: 0 auto;
  padding: 0 16px 112px;
  box-sizing: border-box;

  /* Wider on computers, where the menu is a sidebar. */
  @media (min-width: 1024px) {
    max-width: 760px;
  }
`;
