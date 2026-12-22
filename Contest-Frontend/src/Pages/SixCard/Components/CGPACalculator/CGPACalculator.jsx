import { useState } from "react";
import SemesterList from "../../../../Components/Common/SemesterList";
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

const CGPACalculator = () => {
  const [semesters, setSemesters] = useState([
    {
      name: "Semester 1",
      subjects: [{ subject: "", credit: "", grade: "" }],
    },
  ]);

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

  return (
    <div className="mt-2 flex flex-col gap-3">
      <div className="sticky top-16 z-10 rounded-[22px] bg-[#0F7A47] text-white p-4 flex items-center justify-between shadow-[0_8px_20px_rgba(15,122,71,0.25)]">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-wide text-white/85">
            Overall CGPA
          </p>
          <p className="text-[32px] font-bold leading-tight">
            {calculateOverallCGPA() || "0.00"}
          </p>
        </div>
        <p className="text-[13px] text-white/85 text-right max-w-[150px]">
          Add your subjects, grades and credits
        </p>
      </div>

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

export default CGPACalculator;
