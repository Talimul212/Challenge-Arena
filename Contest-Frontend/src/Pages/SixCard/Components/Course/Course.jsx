import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuBookOpen } from "react-icons/lu";
import CourseCard from "../../../../Components/Card/CourseCard";
import { getCourses } from "../../../../features/course/serviceApi";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import EmptyState from "../../../../Components/Common/EmptyState";
import PageHero, { HeroStat } from "../../../../Components/Common/PageHero";
import { shortDepartment } from "../../../../helpers/format";

const Course = () => {
  const { data } = useSelector((state) => state?.courseList);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  useEffect(() => {
    getCourses(dispatch, currentUser?.department, currentUser?.batch);
  }, [dispatch, currentUser?.department, currentUser?.batch]);

  if (!data) return <LoaderHub type={"course"} />;

  const theoryCount = data.filter((course) => course.type === "Theory").length;
  const labCount = data.filter((course) => course.type === "Lab").length;
  const credits = data.reduce((sum, course) => sum + (course.credits || 0), 0);
  const count = data.length;

  return (
    <div className="mt-2 flex flex-col gap-3">
      <PageHero
        label="This semester"
        emoji="📚"
        title={
          count
            ? `${count} course${count === 1 ? "" : "s"} to master`
            : "Courses are on the way"
        }
        text={`${shortDepartment(currentUser?.department || "")} · ${
          currentUser?.batch || ""
        }${currentUser?.semseter ? ` · Semester ${currentUser.semseter}` : ""}`}
      >
        {count > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            <HeroStat>📘 Theory {theoryCount}</HeroStat>
            <HeroStat>🧪 Lab {labCount}</HeroStat>
            {credits > 0 && <HeroStat>⭐ {credits} credits</HeroStat>}
          </div>
        )}
      </PageHero>

      {count ? (
        <ul className="flex flex-col gap-2.5" aria-label="Courses">
          {data.map((course, i) => (
            <CourseCard key={course._id || i} index={i} course={course} />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={LuBookOpen}
          emoji="📚"
          title="No courses yet"
          text="Your department will add this semester's courses soon."
        />
      )}
    </div>
  );
};

export default Course;
