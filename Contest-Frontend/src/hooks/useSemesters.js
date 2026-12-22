import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

// The university's grades and their points.
export const GRADE_POINTS = {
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

// Credits and grade points of the subjects that have both.
export const totalsOf = (subjects) =>
  subjects.reduce(
    (sum, { credit, grade }) => {
      const credits = parseFloat(credit);
      const points = GRADE_POINTS[grade];
      if (!(credits > 0) || points === undefined) return sum;
      return {
        credits: sum.credits + credits,
        points: sum.points + credits * points,
      };
    },
    { credits: 0, points: 0 },
  );
// "3.45", or 0 when nothing is filled in yet.
export const gpaOf = (subjects) => {
  const { credits, points } = totalsOf(subjects);
  return credits > 0 ? (points / credits).toFixed(2) : 0;
};

// A happy title and line for a CGPA.
export const moodOfCgpa = (cgpa) => {
  const n = Number(cgpa);
  if (!n)
    return [
      "🧮",
      "Let's find your CGPA",
      "Add subjects with a grade and credits below.",
    ];
  if (n >= 3.75)
    return ["🏆", "Outstanding!", "Top of the class. Keep shining."];
  if (n >= 3.5)
    return ["🌟", "Excellent work", "You are very close to the top."];
  if (n >= 3) return ["👍", "Good going", "A little push and you reach 3.50."];
  if (n >= 2.5)
    return ["🙂", "Keep pushing", "Every good grade lifts your CGPA."];
  return ["💪", "You can climb up", "Focus on one subject at a time."];
};

const emptySubject = () => ({ subject: "", credit: "", grade: "" });
const newSemester = (n) => ({
  name: `Semester ${n}`,
  subjects: [emptySubject()],
});

// One plan of semesters for the CGPA calculator and the CGPA analyzer.
// It is kept on this phone, so it is still there next time.
export const useSemesters = () => {
  const userId = useSelector((state) => state?.auth?.currentUser?._id);
  const key = `cgpaPlan:${userId || "guest"}`;
  const [semesters, setSemesters] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {
      // a broken saved plan: start a new one
    }
    return [newSemester(1)];
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(semesters));
  }, [key, semesters]);

  const changeSemester = (index, change) =>
    setSemesters((old) =>
      old.map((semester, i) => (i === index ? change(semester) : semester)),
    );

  return {
    semesters,
    handleSemesterNameChange: (index, event) =>
      changeSemester(index, (semester) => ({
        ...semester,
        name: event.target.value,
      })),
    handleInputChange: (semIndex, subIndex, event) => {
      const { name, value } = event.target;
      changeSemester(semIndex, (semester) => ({
        ...semester,
        subjects: semester.subjects.map((subject, i) =>
          i === subIndex ? { ...subject, [name]: value } : subject,
        ),
      }));
    },
    handleAddSubject: (semIndex) =>
      changeSemester(semIndex, (semester) => ({
        ...semester,
        subjects: [...semester.subjects, emptySubject()],
      })),
    handleRemoveSubject: (semIndex, subIndex) =>
      changeSemester(semIndex, (semester) =>
        semester.subjects.length > 1
          ? {
              ...semester,
              subjects: semester.subjects.filter((_, i) => i !== subIndex),
            }
          : semester,
      ),
    handleAddSemester: () =>
      setSemesters((old) => [...old, newSemester(old.length + 1)]),
    handleRemoveSemester: (semIndex) =>
      setSemesters((old) =>
        old.length > 1 ? old.filter((_, i) => i !== semIndex) : old,
      ),
    reset: () => setSemesters([newSemester(1)]),
    // Fill the plan from the results the teachers added.
    fillFromResults: (results) => {
      const bySemester = {};
      results.forEach((result) => {
        (bySemester[result.semesterCompleted] ||= []).push({
          subject: result.courseName,
          credit: String(result.credits ?? ""),
          grade: result.cgpa,
        });
      });
      const filled = Object.keys(bySemester)
        .sort((a, b) => a - b)
        .map((n) => ({ name: `Semester ${n}`, subjects: bySemester[n] }));
      if (filled.length) setSemesters(filled);
    },
  };
};
