/* eslint-disable react/prop-types */
import { LuPlus, LuTrash2, LuX } from "react-icons/lu";
import { totalsOf } from "../../hooks/useSemesters";

const field =
  "h-11 min-w-0 rounded-xl border border-[#D5DED9] bg-white px-3 text-[15px]";

// Colors of a grade: A green, B blue, C and D amber, F red.
const gradeColor = (grade = "") => {
  if (!grade) return "bg-white text-[#6B7A72]";
  if (grade === "F") return "bg-[#FDECEC] text-[#B42318] border-[#F3B4B0]";
  if (grade.startsWith("A")) {
    return "bg-[#E7F8EF] text-[#00703B] border-[#BFE3CF]";
  }
  if (grade.startsWith("B")) {
    return "bg-[#E8F5FF] text-[#0A6AA8] border-[#BFE0FF]";
  }
  return "bg-[#FFF1DB] text-[#9A5B00] border-[#FFE1A8]";
};
// A small happy word for a GPA.
const moodOf = (gpa) => {
  const n = Number(gpa);
  if (!n) return "";
  if (n >= 3.75) return "🏆";
  if (n >= 3.5) return "🌟";
  if (n >= 3) return "👍";
  if (n >= 2.5) return "🙂";
  return "💪";
};

// The semesters with their subjects, grades and credits.
// Used by the CGPA calculator and the CGPA analyzer.
const SemesterList = ({
  semesters,
  gradePoints,
  calculateSemesterCGPA,
  handleSemesterNameChange,
  handleInputChange,
  handleAddSubject,
  handleRemoveSubject,
  handleAddSemester,
  handleRemoveSemester,
}) => (
  <>
    {semesters.map((semester, semIndex) => {
      const gpa = calculateSemesterCGPA(semester);
      const { credits } = totalsOf(semester.subjects);
      return (
        <section
          key={semIndex}
          className="ui-card !p-0 overflow-hidden"
          aria-label={semester.name || `Semester ${semIndex + 1}`}
        >
          <div className="flex items-center gap-2 px-4 pt-3.5 pb-3 bg-gradient-to-r from-[#F1ECFF] to-[#F6FBF8]">
            <span
              className="w-9 h-9 shrink-0 rounded-full bg-white text-[#5B3FB0] text-[15px] font-bold flex items-center justify-center shadow-[0_1px_2px_rgba(19,32,26,0.08)]"
              aria-hidden="true"
            >
              {semIndex + 1}
            </span>
            <input
              type="text"
              name="semesterName"
              aria-label="Semester name"
              value={semester.name}
              onChange={(event) => handleSemesterNameChange(semIndex, event)}
              placeholder="Semester name"
              className="flex-1 min-w-0 h-10 text-[17px] font-bold bg-transparent rounded-lg px-1"
            />
            <span className="shrink-0 text-[13px] font-bold text-[#5B3FB0] bg-white rounded-full px-3 py-1 shadow-[0_1px_2px_rgba(19,32,26,0.08)]">
              GPA {gpa || "0.00"} {moodOf(gpa)}
            </span>
            {semesters.length > 1 && (
              <button
                type="button"
                aria-label={`Remove ${semester.name}`}
                onClick={() => handleRemoveSemester(semIndex)}
                className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[#5B6B63] hover:bg-white"
              >
                <LuX size={19} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="px-4 pt-3 pb-4">
            <div className="grid grid-cols-[1fr_78px_64px_36px] gap-2 text-[12px] font-semibold ui-muted px-0.5 mb-1">
              <span>Subject</span>
              <span>Grade</span>
              <span>Credit</span>
              <span />
            </div>
            {semester.subjects.map((subject, subIndex) => (
              <div
                key={subIndex}
                className="grid grid-cols-[1fr_78px_64px_36px] gap-2 mb-2 items-center"
              >
                <input
                  type="text"
                  name="subject"
                  aria-label="Subject"
                  value={subject.subject}
                  onChange={(event) =>
                    handleInputChange(semIndex, subIndex, event)
                  }
                  placeholder={`Subject ${subIndex + 1}`}
                  className={field}
                />
                <select
                  name="grade"
                  aria-label="Grade"
                  value={subject.grade}
                  onChange={(event) =>
                    handleInputChange(semIndex, subIndex, event)
                  }
                  className={`${field} px-2 font-bold ${gradeColor(subject.grade)}`}
                >
                  <option value="" disabled>
                    –
                  </option>
                  {Object.keys(gradePoints).map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  name="credit"
                  aria-label="Credit"
                  min="0"
                  step="0.5"
                  inputMode="decimal"
                  value={subject.credit}
                  onChange={(event) =>
                    handleInputChange(semIndex, subIndex, event)
                  }
                  placeholder="0"
                  className={`${field} px-2`}
                />
                <button
                  type="button"
                  aria-label="Remove subject"
                  disabled={semester.subjects.length < 2}
                  onClick={() => handleRemoveSubject(semIndex, subIndex)}
                  className="w-9 h-11 rounded-xl flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5] disabled:opacity-30"
                >
                  <LuTrash2 size={17} aria-hidden="true" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => handleAddSubject(semIndex)}
                className="flex-1 min-h-[44px] rounded-xl border border-dashed border-[#B9C6BF] text-[14px] font-semibold text-[#00703B] flex items-center justify-center gap-2"
              >
                <LuPlus size={18} aria-hidden="true" /> Add subject
              </button>
              <span className="shrink-0 text-[12px] font-semibold ui-muted px-1">
                {semester.subjects.length} subject
                {semester.subjects.length === 1 ? "" : "s"} · {credits} cr
              </span>
            </div>
          </div>
        </section>
      );
    })}
    <button
      type="button"
      onClick={handleAddSemester}
      className="w-full min-h-[52px] rounded-[20px] bg-white text-[15px] font-semibold text-[#5B3FB0] flex items-center justify-center gap-2 shadow-[0_1px_2px_rgba(19,32,26,0.06)] border border-dashed border-[#D9CCFF]"
    >
      <LuPlus size={18} aria-hidden="true" /> Add semester
    </button>
  </>
);

export default SemesterList;
