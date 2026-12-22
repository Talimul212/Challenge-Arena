import { useState } from "react";
import { Bar } from "react-chartjs-2";
import SemesterList from "../../../../Components/Common/SemesterList";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
);

const gradePoints = {
  "A+": 4.0,
  A: 3.75,
  "A-": 3.5,
  "B+": 3.25,
  B: 3.0,
  "B-": 2.75,
  "C+": 2.5,
  C: 2.25,
  D: 2.0,
  F: 0.0,
};

const CGPAAnalyzer = () => {
  const [semesters, setSemesters] = useState([
    {
      name: "Semester 1",
      subjects: [{ subject: "", credit: "", grade: "" }],
    },
  ]);
  const [targetCGPA, setTargetCGPA] = useState(0);

  const handleSemesterNameChange = (index, event) => {
    const values = [...semesters];
    values[index].name = event.target.value;
    setSemesters(values);
  };

  const handleInputChange = (semIndex, subIndex, event) => {
    const semValues = [...semesters];
    const subjectValues = [...semValues[semIndex].subjects];
    subjectValues[subIndex][event.target.name] = event.target.value;
    semValues[semIndex].subjects = subjectValues;
    setSemesters(semValues);
  };

  const handleAddSubject = (semIndex) => {
    const semValues = [...semesters];
    semValues[semIndex].subjects.push({ subject: "", credit: "", grade: "" });
    setSemesters(semValues);
  };

  const handleRemoveSubject = (semIndex, subIndex) => {
    const semValues = [...semesters];
    const subjectValues = [...semValues[semIndex].subjects];
    if (subjectValues.length > 1) {
      subjectValues.splice(subIndex, 1);
      semValues[semIndex].subjects = subjectValues;
      setSemesters(semValues);
    }
  };

  const handleAddSemester = () => {
    setSemesters([
      ...semesters,
      {
        name: `Semester ${semesters.length + 1}`,
        subjects: [{ subject: "", credit: "", grade: "" }],
      },
    ]);
  };

  const handleRemoveSemester = (semIndex) => {
    const semValues = [...semesters];
    if (semValues.length > 1) {
      semValues.splice(semIndex, 1);
      setSemesters(semValues);
    }
  };

  const calculateSemesterCGPA = (semester) => {
    let totalCredits = 0;
    let totalPoints = 0;
    semester.subjects.forEach(({ credit, grade }) => {
      const creditValue = parseFloat(credit);
      const gradeValue = gradePoints[grade];
      if (creditValue > 0 && !isNaN(gradeValue)) {
        totalCredits += creditValue;
        totalPoints += creditValue * gradeValue;
      }
    });
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
  };

  const calculateOverallCGPA = () => {
    let totalCredits = 0;
    let totalPoints = 0;
    semesters.forEach((semester) => {
      semester.subjects.forEach(({ credit, grade }) => {
        const creditValue = parseFloat(credit);
        const gradeValue = gradePoints[grade];
        if (creditValue > 0 && !isNaN(gradeValue)) {
          totalCredits += creditValue;
          totalPoints += creditValue * gradeValue;
        }
      });
    });
    return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
  };

  const cgpaData = {
    labels: ["Highest", "Your CGPA", "Target", "Expected"],
    datasets: [
      {
        label: "CGPA",
        data: [
          4.0,
          calculateOverallCGPA(),
          targetCGPA,
          (Number(calculateOverallCGPA()) + targetCGPA) / 2,
        ],
        backgroundColor: ["#C9D3CE", "#0F7A47", "#0A6AA8", "#E8A33D"],
        borderRadius: 8,
      },
    ],
  };

  const courseData = {
    labels: semesters.flatMap((semester) =>
      semester.subjects.map((subject) => subject.subject),
    ),
    datasets: [
      {
        label: "Your grade",
        data: semesters.flatMap((semester) =>
          semester.subjects.map((subject) => gradePoints[subject.grade]),
        ),
        backgroundColor: "#0F7A47",
        borderRadius: 6,
      },
      {
        label: "Target",
        data: semesters.flatMap((semester) =>
          semester.subjects.map(() => targetCGPA),
        ),
        backgroundColor: "#0A6AA8",
        borderRadius: 6,
      },
    ],
  };
  const chartOptions = (showLegend) => ({
    plugins: { legend: { display: showLegend, position: "bottom" } },
    scales: { y: { min: 0, max: 4 } },
  });
  const totalCredits = semesters
    .flatMap((semester) =>
      semester.subjects.map((subject) =>
        Math.max(0, parseFloat(subject.credit) || 0),
      ),
    )
    .reduce((a, b) => a + b, 0);

  return (
    <div className="mt-2 flex flex-col gap-3">
      <div className="rounded-[22px] bg-[#0F7A47] text-white p-4">
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            ["Target", targetCGPA.toFixed(2)],
            ["Your CGPA", calculateOverallCGPA() || "0.00"],
            ["Credits", totalCredits],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-white/85">
                {label}
              </p>
              <p className="text-[24px] font-bold leading-tight">{value}</p>
            </div>
          ))}
        </div>
        <label
          className="block text-[13px] font-semibold text-white/90 mb-1.5"
          htmlFor="targetCGPA"
        >
          Your target CGPA
        </label>
        <input
          id="targetCGPA"
          type="number"
          value={targetCGPA}
          min="0"
          max="4"
          step="0.01"
          inputMode="decimal"
          onChange={(e) =>
            setTargetCGPA(
              Math.min(4, Math.max(0, parseFloat(e.target.value) || 0)),
            )
          }
          placeholder="Target CGPA"
          className="w-full h-12 rounded-[14px] px-4 text-[16px] text-[#13201A] bg-white"
        />
      </div>
      <section className="ui-card">
        <h2 className="text-[16px] font-bold mb-3">CGPA analysis</h2>
        <Bar data={cgpaData} options={chartOptions(false)} />
      </section>
      <section className="ui-card">
        <h2 className="text-[16px] font-bold mb-3">Course grade comparison</h2>
        <Bar data={courseData} options={chartOptions(true)} />
      </section>
      <SemesterList
        semesters={semesters}
        gradePoints={gradePoints}
        calculateSemesterCGPA={calculateSemesterCGPA}
        handleSemesterNameChange={handleSemesterNameChange}
        handleInputChange={handleInputChange}
        handleAddSubject={handleAddSubject}
        handleRemoveSubject={handleRemoveSubject}
        handleAddSemester={handleAddSemester}
        handleRemoveSemester={handleRemoveSemester}
      />
    </div>
  );
};

export default CGPAAnalyzer;
