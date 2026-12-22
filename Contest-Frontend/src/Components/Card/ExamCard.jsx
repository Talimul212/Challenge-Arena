/* eslint-disable react/prop-types */
// One exam course on a day of the exam routine.
const ExamCard = ({ courseCode, courseName, semester }) => (
  <div className="ui-card !p-3 mb-2">
    <p className="text-[15px] font-semibold">{courseName}</p>
    <p className="text-[13px] ui-muted">{courseCode}</p>
    <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[13px] ui-muted">
      Semester:
      {semester.map((sem, index) => (
        <span
          key={index}
          className="text-[12px] font-semibold text-[#0A6AA8] bg-[#E8F5FF] rounded-full px-2.5 py-0.5"
        >
          {sem}
        </span>
      ))}
    </div>
  </div>
);

export default ExamCard;
