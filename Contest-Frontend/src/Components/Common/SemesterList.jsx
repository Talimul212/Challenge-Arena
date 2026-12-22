/* eslint-disable react/prop-types */
import { LuPlus, LuTrash2, LuX } from "react-icons/lu";

const field =
  "h-11 min-w-0 rounded-xl border border-[#D5DED9] bg-[#F4F7F5] px-3 text-[15px]";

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
    {semesters.map((semester, semIndex) => (
      <section key={semIndex} className="ui-card">
        <div className="flex items-center gap-2 mb-3">
          <input
            type="text"
            name="semesterName"
            aria-label="Semester name"
            value={semester.name}
            onChange={(event) => handleSemesterNameChange(semIndex, event)}
            placeholder="Semester name"
            className="flex-1 min-w-0 h-10 text-[17px] font-bold bg-transparent rounded-lg px-1 -mx-1"
          />
          <span className="shrink-0 text-[13px] font-semibold text-[#00703B] bg-[#E7F8EF] rounded-full px-3 py-1">
            GPA {calculateSemesterCGPA(semester) || "0.00"}
          </span>
          {semesters.length > 1 && (
            <button
              type="button"
              aria-label={`Remove ${semester.name}`}
              onClick={() => handleRemoveSemester(semIndex)}
              className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5]"
            >
              <LuX size={20} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-[1fr_76px_68px_40px] gap-2 text-[12px] font-semibold ui-muted px-0.5 mb-1">
          <span>Subject</span>
          <span>Grade</span>
          <span>Credit</span>
          <span />
        </div>
        {semester.subjects.map((subject, subIndex) => (
          <div
            key={subIndex}
            className="grid grid-cols-[1fr_76px_68px_40px] gap-2 mb-2 items-center"
          >
            <input
              type="text"
              name="subject"
              aria-label="Subject"
              value={subject.subject}
              onChange={(event) => handleInputChange(semIndex, subIndex, event)}
              placeholder="Subject"
              className={field}
            />
            <select
              name="grade"
              aria-label="Grade"
              value={subject.grade}
              onChange={(event) => handleInputChange(semIndex, subIndex, event)}
              className={`${field} px-2`}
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
              onChange={(event) => handleInputChange(semIndex, subIndex, event)}
              placeholder="0"
              className={`${field} px-2`}
            />
            <button
              type="button"
              aria-label="Remove subject"
              disabled={semester.subjects.length < 2}
              onClick={() => handleRemoveSubject(semIndex, subIndex)}
              className="w-10 h-11 rounded-xl flex items-center justify-center text-[#5B6B63] hover:bg-[#F4F7F5] disabled:opacity-30"
            >
              <LuTrash2 size={18} aria-hidden="true" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => handleAddSubject(semIndex)}
          className="mt-1 w-full min-h-[44px] rounded-xl border border-dashed border-[#B9C6BF] text-[14px] font-semibold text-[#00703B] flex items-center justify-center gap-2"
        >
          <LuPlus size={18} aria-hidden="true" /> Add subject
        </button>
      </section>
    ))}
    <button
      type="button"
      onClick={handleAddSemester}
      className="ui-btn-soft !bg-white !min-h-[52px] w-full shadow-[0_1px_2px_rgba(19,32,26,0.06)]"
    >
      <LuPlus size={18} aria-hidden="true" /> Add semester
    </button>
  </>
);

export default SemesterList;
