/* eslint-disable react/prop-types */
import { LuChevronRight, LuMail } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa";
import Avatar from "../Common/Avatar";
import Sheet from "../Common/Sheet";
import { shortDepartment } from "../../helpers/format";

// Saved as a number, so "01711111111" is 1711111111. WhatsApp wants 8801711111111.
const whatsappLink = (number) => {
  let digits = String(number ?? "").replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("1")) digits = `880${digits}`;
  else if (digits.length === 11 && digits.startsWith("0"))
    digits = `88${digits}`;
  return digits.length >= 10 ? `https://wa.me/${digits}` : null;
};

const courseNames = (teacher) =>
  (teacher?.courseList || []).filter((course) => course?.courseName);

// One teacher in the list. "teaches" are the student's courses this teacher has.
const TeacherCard = ({ teacher, teaches = [], onOpen }) => {
  const codes = courseNames(teacher)
    .map((course) => course.courseCode)
    .filter(Boolean);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full text-left bg-white rounded-2xl p-3 flex gap-3 items-center shadow-[0_0_0_1px_#E3E9E6] active:bg-[#F4F7F5] duration-150"
    >
      <Avatar person={teacher} className="w-14 h-14 rounded-2xl bg-[#EBF4EF]" />
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold leading-5 truncate">
          {teacher.name}
        </p>
        <p className="text-[13px] ui-muted truncate">
          {[teacher.position, shortDepartment(teacher.department)]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {teaches.length ? (
          <p className="text-[12px] font-semibold text-[#00703B] truncate mt-0.5">
            Teaches you {teaches.join(", ")}
          </p>
        ) : (
          !!codes.length && (
            <p className="flex gap-1 mt-1 overflow-hidden">
              {codes.slice(0, 3).map((code) => (
                <span
                  key={code}
                  className="shrink-0 text-[11px] font-semibold text-[#4F5F57] bg-[#F4F7F5] rounded-md px-1.5 py-0.5"
                >
                  {code}
                </span>
              ))}
              {codes.length > 3 && (
                <span className="shrink-0 text-[11px] font-semibold text-[#6B7A72] px-1 py-0.5">
                  +{codes.length - 3}
                </span>
              )}
            </p>
          )
        )}
      </div>
      <LuChevronRight
        size={18}
        className="shrink-0 text-[#6B7A72]"
        aria-hidden="true"
      />
    </button>
  );
};

// Everything about one teacher, in a panel from the bottom.
export const TeacherDetails = ({ teacher, teaches = [], handleClose }) => {
  const whatsapp = whatsappLink(teacher?.whatsappNumber);
  const courses = courseNames(teacher);
  return (
    <Sheet isOpen={!!teacher} handleClose={handleClose} title="Teacher details">
      {teacher && (
        <>
          <div className="flex flex-col items-center text-center pt-1">
            <Avatar
              person={teacher}
              className="w-28 h-28 rounded-[28px] bg-[#EBF4EF]"
            />
            <p className="text-[20px] font-bold leading-6 mt-3">
              {teacher.name}
            </p>
            <p className="text-[14px] text-[#4F5F57] mt-0.5">
              {teacher.position}
            </p>
            <p className="text-[13px] text-[#6B7A72]">{teacher.department}</p>
            {!!teaches.length && (
              <span className="mt-2 text-[12px] font-semibold text-[#00703B] bg-[#EBF4EF] rounded-full px-2.5 py-1">
                Your teacher this semester
              </span>
            )}
          </div>

          {(teacher.email || whatsapp) && (
            <div className="grid grid-cols-2 gap-2 mt-5">
              {teacher.email && (
                <a
                  href={`mailto:${teacher.email}`}
                  className={`ui-btn-soft ${whatsapp ? "" : "col-span-2"}`}
                >
                  <LuMail size={18} aria-hidden="true" />
                  Email
                </a>
              )}
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className={`ui-btn-soft !bg-[#0F7A47] !text-white ${
                    teacher.email ? "" : "col-span-2"
                  }`}
                >
                  <FaWhatsapp size={18} aria-hidden="true" />
                  WhatsApp
                </a>
              )}
            </div>
          )}
          {teacher.email && (
            <p className="text-center text-[13px] text-[#6B7A72] mt-2 break-all">
              {teacher.email}
            </p>
          )}

          <h3 className="text-[13px] font-semibold text-[#6B7A72] mt-5 mb-2">
            Courses ({courses.length})
          </h3>
          {courses.length ? (
            <ul className="flex flex-col divide-y divide-[#EDF0EE] rounded-2xl shadow-[0_0_0_1px_#E3E9E6] mb-2">
              {courses.map((course, index) => (
                <li
                  key={course._id || index}
                  className="flex items-center gap-3 px-3.5 py-3"
                >
                  <span className="shrink-0 min-w-[64px] text-[12px] font-bold text-[#00703B]">
                    {course.courseCode}
                  </span>
                  <span className="text-[14px] font-medium leading-5">
                    {course.courseName}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[14px] ui-muted mb-2">No courses added yet</p>
          )}
        </>
      )}
    </Sheet>
  );
};

export default TeacherCard;
