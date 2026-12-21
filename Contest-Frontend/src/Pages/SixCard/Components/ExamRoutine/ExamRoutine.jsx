import { useDispatch, useSelector } from "react-redux";
import styled from "styled-components";
import ExamCard from "../../../../Components/Card/ExamCard";
import { primaryColor } from "../../../../Components/Color/Color";
import { useEffect } from "react";
import { getExamRoutine } from "../../../../features/examRoutine/serviceApi";
import LoaderHub from "../../../../Components/Loader/LoaderHub";

// Dates are saved as "2026-12-20" or, in old routines, "20/12/2026".
const isoDate = (date) => {
  const [day, month, year] = String(date).split("/");
  return year ? `${year}-${month}-${day}` : String(date);
};
const showDate = (date) => isoDate(date).split("-").reverse().join("/");

const ExamRoutine = () => {
  const { data } = useSelector((state) => state?.examRoutine);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  useEffect(() => {
    getExamRoutine(dispatch);
  }, [dispatch]);

  const examSchedule =
    data &&
    [...data].sort((a, b) => isoDate(a.date).localeCompare(isoDate(b.date)));

  // The next exam of the student's own semester ("5th").
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const today = now.toISOString().slice(0, 10);
  const nextExam = examSchedule?.find(
    (exam) =>
      isoDate(exam.date) >= today &&
      exam.courses.some((course) =>
        course.semester.some(
          (name) => parseInt(name) === Number(currentUser?.semseter)
        )
      )
  );
  return (
    <>
      {!data ? (
        <LoaderHub type={"examRoutine"} />
      ) : (
        <CourseContain>
          <Title>
            {nextExam
              ? `Your Exam will start: ${showDate(nextExam.date)}`
              : "You have no upcoming exam"}
          </Title>
          {examSchedule?.map((daySchedule) => (
            <ExamDay key={daySchedule._id}>
              <DayTitle>
                {showDate(daySchedule.date)} - {daySchedule.day}
              </DayTitle>
              {daySchedule?.courses.map((course) => (
                <ExamCard
                  key={course._id}
                  courseCode={course.courseCode}
                  courseName={course.courseName}
                  semester={course.semester}
                />
              ))}
            </ExamDay>
          ))}
        </CourseContain>
      )}
    </>
  );
};

export default ExamRoutine;

const CourseContain = styled.div`
  display: flex;
  flex-direction: column;
  margin-bottom: 90px;
`;

const Title = styled.p`
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 10px;
`;

const ExamDay = styled.div`
  margin-bottom: 20px;
`;

const DayTitle = styled.h3`
  font-size: 19px;
  font-weight: bold;
  margin-bottom: 10px;
  color: ${primaryColor};
`;
