import { useState } from "react";
import { useSelector } from "react-redux";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import SemesterList from "../../../../Components/Common/SemesterList";
import { HeroStat } from "../../../../Components/Common/PageHero";
import {
  GRADE_POINTS,
  gpaOf,
  totalsOf,
  useSemesters,
} from "../../../../hooks/useSemesters";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const TARGETS = [3, 3.25, 3.5, 3.75, 4];
const LEFT = [15, 30, 45, 60];
// The lowest grade that gives at least these points.
const gradeFor = (points) =>
  Object.entries(GRADE_POINTS)
    .reverse()
    .find(([, value]) => value >= points - 0.001)?.[0] || "A+";

const chip = (isOn) =>
  `shrink-0 h-9 px-3 rounded-full text-[13px] font-semibold duration-150 ${
    isOn
      ? "bg-[#0A6AA8] text-white"
      : "bg-white text-[#2B3A33] shadow-[0_0_0_1px_#DCE5E0]"
  }`;

const CGPAAnalyzer = () => {
  const plan = useSemesters();
  const { currentUser } = useSelector((state) => state?.auth);
  const [targetCGPA, setTargetCGPA] = useState(0);
  const [creditsLeft, setCreditsLeft] = useState("");

  // Now: from the subjects below, or from the profile when there are none.
  const subjects = plan.semesters.flatMap((semester) => semester.subjects);
  const totals = totalsOf(subjects);
  const fromPlan = totals.credits > 0;
  const doneCredits = fromPlan
    ? totals.credits
    : Number(currentUser?.credits) || 0;
  const current = fromPlan
    ? totals.points / totals.credits
    : Number(currentUser?.cgpa) || 0;
  const left = Math.max(0, parseFloat(creditsLeft) || 0);
  const needed =
    targetCGPA > 0 && left > 0
      ? (targetCGPA * (doneCredits + left) - current * doneCredits) / left
      : null;
  const best =
    left > 0 ? (current * doneCredits + 4 * left) / (doneCredits + left) : null;

  let verdict = [
    "🎯",
    "Pick a target",
    "Choose the CGPA you want, then add the credits you still have.",
  ];
  if (targetCGPA > 0 && !left) {
    verdict = [
      "📚",
      `Target ${targetCGPA.toFixed(2)}`,
      "Now add the credits you still have to finish.",
    ];
  } else if (needed !== null && needed > 4) {
    verdict = [
      "😮",
      "Not possible yet",
      `With ${left} credits left, the most you can reach is ${best.toFixed(2)}. Lower the target or add credits.`,
    ];
  } else if (needed !== null && needed <= 2) {
    verdict = [
      "🎉",
      "You are on track!",
      `Just pass your next ${left} credits and you reach ${targetCGPA.toFixed(2)}.`,
    ];
  } else if (needed !== null && needed <= current) {
    verdict = [
      "🎉",
      "You are on track!",
      `Keep about ${needed.toFixed(2)} (${gradeFor(needed)}) in your next ${left} credits. You are already above it.`,
    ];
  } else if (needed !== null) {
    verdict = [
      "💪",
      `You need ${needed.toFixed(2)}`,
      `That is about ${gradeFor(needed)} on average in your next ${left} credits.`,
    ];
  }
  const [emoji, title, line] = verdict;

  const graded = plan.semesters
    .flatMap((semester) => semester.subjects)
    .filter((subject) => subject.grade && subject.subject);
  const sorted = [...graded].sort(
    (a, b) => GRADE_POINTS[b.grade] - GRADE_POINTS[a.grade],
  );

  const cgpaData = {
    labels: ["Highest", "Your CGPA", "Target", "Needed"],
    datasets: [
      {
        label: "CGPA",
        data: [
          4.0,
          Number(current.toFixed(2)),
          targetCGPA,
          needed === null ? 0 : Math.min(4, Math.max(0, needed)),
        ],
        backgroundColor: ["#C9D3CE", "#0F7A47", "#0A6AA8", "#E8A33D"],
        borderRadius: 8,
      },
    ],
  };
  const courseData = {
    labels: graded.map((subject) => subject.subject),
    datasets: [
      {
        label: "Your grade",
        data: graded.map((subject) => GRADE_POINTS[subject.grade]),
        backgroundColor: "#0F7A47",
        borderRadius: 6,
      },
      {
        label: "Target",
        data: graded.map(() => targetCGPA),
        backgroundColor: "#0A6AA8",
        borderRadius: 6,
      },
    ],
  };
  const chartOptions = (showLegend) => ({
    plugins: { legend: { display: showLegend, position: "bottom" } },
    scales: { y: { min: 0, max: 4 } },
  });

  return (
    <div className="mt-2 flex flex-col gap-3">
      <section
        aria-label="Your target"
        className="relative overflow-hidden rounded-[24px] p-4 bg-gradient-to-br from-[#E8F5FF] via-[#F1FBF5] to-[#FFF6E5]"
      >
        <span
          className="absolute right-3 top-3 text-[42px] leading-none -rotate-6 ui-float"
          aria-hidden="true"
        >
          📈
        </span>
        <p className="text-[13px] font-semibold text-[#0A6AA8]">
          CGPA analyzer
        </p>
        <h2
          className="text-[20px] font-bold leading-7 pe-14"
          aria-live="polite"
        >
          <span aria-hidden="true">{emoji}</span> {title}
        </h2>
        <p className="text-[13px] leading-[19px] text-[#4F5F57] mt-1 pe-4">
          {line}
        </p>
        <div className="flex flex-wrap gap-1.5 mt-3">
          <HeroStat>
            🎓 Now {current ? current.toFixed(2) : "0.00"}
            {!fromPlan && current > 0 ? " (profile)" : ""}
          </HeroStat>
          <HeroStat>⭐ {doneCredits} credits done</HeroStat>
          {best !== null && <HeroStat>🚀 Max {best.toFixed(2)}</HeroStat>}
        </div>
      </section>

      <section className="ui-card flex flex-col gap-4" aria-label="Your plan">
        <div>
          <label className="ui-label" htmlFor="targetCGPA">
            🎯 Target CGPA
          </label>
          <input
            id="targetCGPA"
            type="number"
            value={targetCGPA || ""}
            min="0"
            max="4"
            step="0.01"
            inputMode="decimal"
            onChange={(e) =>
              setTargetCGPA(
                Math.min(4, Math.max(0, parseFloat(e.target.value) || 0)),
              )
            }
            placeholder="For example 3.50"
            className="ui-input"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {TARGETS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={targetCGPA === value}
                onClick={() => setTargetCGPA(value)}
                className={chip(targetCGPA === value)}
              >
                {value.toFixed(2)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="ui-label" htmlFor="creditsLeft">
            📚 Credits you still have
          </label>
          <input
            id="creditsLeft"
            type="number"
            value={creditsLeft}
            min="0"
            step="0.5"
            inputMode="decimal"
            onChange={(e) => setCreditsLeft(e.target.value)}
            placeholder="For example 30"
            className="ui-input"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {LEFT.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={left === value}
                onClick={() => setCreditsLeft(String(value))}
                className={chip(left === value)}
              >
                {value} credits
              </button>
            ))}
          </div>
        </div>
      </section>

      {sorted.length >= 2 && (
        <section className="grid grid-cols-2 gap-2.5" aria-label="Subjects">
          <div className="ui-card !p-3.5">
            <p className="text-[12px] font-semibold text-[#00703B]">
              💪 Your best
            </p>
            <p className="text-[15px] font-semibold truncate mt-1">
              {sorted[0].subject}
            </p>
            <p className="text-[13px] ui-muted">Grade {sorted[0].grade}</p>
          </div>
          <div className="ui-card !p-3.5">
            <p className="text-[12px] font-semibold text-[#9A5B00]">
              🎯 Needs focus
            </p>
            <p className="text-[15px] font-semibold truncate mt-1">
              {sorted.at(-1).subject}
            </p>
            <p className="text-[13px] ui-muted">Grade {sorted.at(-1).grade}</p>
          </div>
        </section>
      )}

      <section className="ui-card">
        <h2 className="text-[16px] font-bold mb-3">📊 Where you stand</h2>
        <Bar data={cgpaData} options={chartOptions(false)} />
      </section>
      <section className="ui-card">
        <h2 className="text-[16px] font-bold mb-1">
          📚 Each subject vs target
        </h2>
        {graded.length ? (
          <div className="mt-2">
            <Bar data={courseData} options={chartOptions(true)} />
          </div>
        ) : (
          <p className="text-[13px] ui-muted">
            Add subjects with a name and grade below to see them here.
          </p>
        )}
      </section>

      <div className="px-1">
        <h2 className="text-[16px] font-bold">✏️ Your subjects</h2>
        <p className="text-[12px] ui-muted">
          The same list as the CGPA calculator. It stays on this phone.
        </p>
      </div>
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
    </div>
  );
};

export default CGPAAnalyzer;
