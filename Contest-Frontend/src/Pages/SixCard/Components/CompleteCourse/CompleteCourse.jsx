import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuAward } from "react-icons/lu";
import CeCourseCard from "../../../../Components/Card/CeCourseCard";
import { getCompleteCourse } from "../../../../features/completeCourse/serviceApi";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHero, { HeroStat } from "../../../../Components/Common/PageHero";

// Grade points weighted by credits: (3.75 x 3 + 4 x 1.5) / 4.5
const gpaOf = (courses) => {
  const credits = courses.reduce((sum, c) => sum + (c.credits || 0), 0);
  if (!credits) return null;
  const points = courses.reduce(
    (sum, c) => sum + (c.cgpaPoint || 0) * (c.credits || 0),
    0,
  );
  return (points / credits).toFixed(2);
};

const CompleteCourse = () => {
  const { data } = useSelector((state) => state?.completeCourse);
  const dispatch = useDispatch();
  useEffect(() => {
    getCompleteCourse(dispatch);
  }, [dispatch]);

  if (!data) return <LoaderHub type={"completeCourse"} />;
  if (!data.length) {
    return (
      <div className="mt-2">
        <EmptyState
          icon={LuAward}
          emoji="🏆"
          title="No results yet"
          text="Your results show up here after your teacher adds the marks. Best of luck!"
          action={{ label: "Plan with the CGPA calculator", to: "/buI/cgpa" }}
        />
      </div>
    );
  }

  const sorted = [...data].sort(
    (a, b) => a.semesterCompleted - b.semesterCompleted,
  );
  // A failed course is in the list, but it is not completed.
  const completed = sorted.filter((course) => course.cgpa !== "F");
  const earned = completed.reduce((sum, c) => sum + (c.credits || 0), 0);
  const aPlus = completed.filter((course) => course.cgpa === "A+").length;
  const cgpa = gpaOf(sorted);
  const semesters = [...new Set(sorted.map((c) => c.semesterCompleted))];
  const count = completed.length;

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        label="My results"
        theme="violet"
        emoji="🏆"
        title={`You have completed ${count} course${count === 1 ? "" : "s"}`}
        text={
          cgpa >= 3.5
            ? "Amazing work! Keep the streak going. 🌟"
            : "Every course is a step forward. Keep going! 💪"
        }
      >
        <div className="flex flex-wrap gap-2 mt-3">
          {cgpa && <HeroStat>🎯 CGPA {cgpa}</HeroStat>}
          {earned > 0 && <HeroStat>⭐ {earned} credits</HeroStat>}
          {aPlus > 0 && <HeroStat>🏅 {aPlus} A+</HeroStat>}
        </div>
      </PageHero>

      {semesters.map((semester) => {
        const courses = sorted.filter(
          (course) => course.semesterCompleted === semester,
        );
        const gpa = gpaOf(courses);
        return (
          <section key={semester} aria-label={`Semester ${semester}`}>
            <h2 className="flex items-center gap-2 px-1 mb-2 text-[16px] font-bold">
              Semester {semester}
              {gpa && (
                <span className="text-[12px] font-semibold text-[#5B3FB0] bg-[#F1ECFF] rounded-full px-2 py-0.5">
                  GPA {gpa}
                </span>
              )}
            </h2>
            <ul className="flex flex-col gap-2.5">
              {courses.map((course) => (
                <CeCourseCard key={course._id} course={course} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

export default CompleteCourse;
