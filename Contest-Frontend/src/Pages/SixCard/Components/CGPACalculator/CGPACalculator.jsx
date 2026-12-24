import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { LuArrowRight } from "react-icons/lu";
import SemesterList from "../../../../Components/Common/SemesterList";
import ScrollRow from "../../../../Components/Common/ScrollRow";
import { HeroStat } from "../../../../Components/Common/PageHero";
import CgpaRing from "../../../../Components/Common/CgpaRing";
import { getCompleteCourse } from "../../../../features/completeCourse/serviceApi";
import {
  GRADE_POINTS,
  gpaOf,
  moodOfCgpa,
  totalsOf,
  useSemesters,
} from "../../../../hooks/useSemesters";

const CGPACalculator = () => {
  const plan = useSemesters();
  const { data: results } = useSelector((state) => state?.completeCourse);
  const dispatch = useDispatch();
  useEffect(() => {
    getCompleteCourse(dispatch);
  }, [dispatch]);
  // A small CGPA tag shows at the top once the big ring is scrolled away.
  const heroRef = useRef(null);
  const [isRingAway, setIsRingAway] = useState(false);
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !window.IntersectionObserver) return undefined;
    const watch = new IntersectionObserver(([entry]) =>
      setIsRingAway(!entry.isIntersecting),
    );
    watch.observe(hero);
    return () => watch.disconnect();
  }, []);

  const subjects = plan.semesters.flatMap((semester) => semester.subjects);
  const cgpa = gpaOf(subjects);
  const { credits } = totalsOf(subjects);
  const filled = subjects.filter(
    (subject) => subject.grade && parseFloat(subject.credit) > 0,
  ).length;
  const [emoji, title, line] = moodOfCgpa(cgpa);
  const hasWork = subjects.some(
    (subject) => subject.subject || subject.grade || subject.credit,
  );

  const takeResults = () => {
    if (hasWork && !window.confirm("Replace your plan with your results?")) {
      return;
    }
    plan.fillFromResults(results);
    toast.success("Your results are in 🎉");
  };
  const startOver = () => {
    if (window.confirm("Start a new plan? Your subjects will be cleared.")) {
      plan.reset();
    }
  };

  return (
    <div className="mt-2 flex flex-col gap-3">
      <section
        ref={heroRef}
        aria-label="Your CGPA"
        className="relative overflow-hidden rounded-[24px] p-4 bg-gradient-to-br from-[#F1ECFF] via-[#F6F2FF] to-[#E7F8EF]"
      >
        <p className="text-[13px] font-semibold text-[#5B3FB0]">
          CGPA calculator
        </p>
        <div className="flex items-center gap-4 mt-2">
          <CgpaRing value={cgpa} />
          <div className="min-w-0">
            <h2 className="text-[19px] font-bold leading-6">
              <span aria-hidden="true">{emoji}</span> {title}
            </h2>
            <p className="text-[13px] leading-[19px] text-[#4F5F57] mt-0.5">
              {line}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              <HeroStat>⭐ {credits} credits</HeroStat>
              <HeroStat>📚 {filled} graded</HeroStat>
            </div>
          </div>
        </div>
        {(results?.length > 0 || hasWork) && (
          <div className="flex gap-2 mt-3.5">
            {results?.length > 0 && (
              <button
                type="button"
                onClick={takeResults}
                className="flex-1 h-10 rounded-full bg-[#5B3FB0] text-white text-[13px] font-semibold active:scale-[0.97] duration-150"
              >
                📥 Use my results
              </button>
            )}
            {hasWork && (
              <button
                type="button"
                onClick={startOver}
                className="flex-1 h-10 rounded-full bg-white text-[#2B3A33] text-[13px] font-semibold shadow-[0_0_0_1px_#E2DAFB] active:scale-[0.97] duration-150"
              >
                ↺ Start over
              </button>
            )}
          </div>
        )}
      </section>

      <section aria-label="Grade points">
        <p className="text-[12px] font-semibold ui-muted px-1 mb-1.5">
          Grade points
        </p>
        <ScrollRow className="gap-1.5 px-4 py-0.5">
          {Object.entries(GRADE_POINTS).map(([grade, points]) => (
            <span
              key={grade}
              className="shrink-0 h-8 px-3 rounded-full bg-white text-[12px] font-semibold text-[#2B3A33] flex items-center gap-1 shadow-[0_1px_2px_rgba(19,32,26,0.06)]"
            >
              <b>{grade}</b>
              <span className="ui-muted">{points.toFixed(2)}</span>
            </span>
          ))}
        </ScrollRow>
      </section>

      {isRingAway && (
        <span
          className="ui-pop fixed z-20 top-[76px] right-[max(16px,calc(50%-272px))] min-[769px]:right-[max(16px,calc(50%-396px))] lg:right-[max(16px,calc(50%-488px))] whitespace-nowrap h-9 px-3.5 rounded-full bg-[#5B3FB0] text-white text-[13px] font-bold flex items-center shadow-[0_6px_16px_rgba(91,63,176,0.35)]"
          aria-hidden="true"
        >
          🎯 CGPA {cgpa || "0.00"}
        </span>
      )}

      <SemesterList
        semesters={plan.semesters}
        gradePoints={GRADE_POINTS}
        calculateSemesterCGPA={(semester) => gpaOf(semester.subjects)}
        handleSemesterNameChange={plan.handleSemesterNameChange}
        handleInputChange={plan.handleInputChange}
        handleAddSubject={plan.handleAddSubject}
        handleRemoveSubject={plan.handleRemoveSubject}
        handleAddSemester={plan.handleAddSemester}
        handleRemoveSemester={plan.handleRemoveSemester}
      />

      <Link
        to="/buI/cgpaAnalyzer"
        className="ui-card !p-3.5 flex items-center gap-3 active:scale-[0.99] duration-150"
      >
        <span
          className="w-11 h-11 shrink-0 rounded-2xl bg-[#E8F5FF] flex items-center justify-center text-[20px]"
          aria-hidden="true"
        >
          📈
        </span>
        <span className="flex-1 min-w-0">
          <span className="block text-[15px] font-semibold">
            Set a target CGPA
          </span>
          <span className="block text-[12px] ui-muted">
            See the grade you need next, with charts
          </span>
        </span>
        <LuArrowRight
          size={18}
          className="text-[#5B6B63] shrink-0"
          aria-hidden="true"
        />
      </Link>
    </div>
  );
};

export default CGPACalculator;
