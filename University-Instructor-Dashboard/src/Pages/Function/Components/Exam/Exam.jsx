import { useState } from "react";
import { MdLibraryAdd } from "react-icons/md";
import ExamLogo from "../../../../assets/RoutineIcon/ExamSchedule.png";
import DepartmentList from "../../../../Components/Common/DepartmentList";
import PageTitle from "../../../../Components/Common/PageTitle";
import RowActions from "../../../../Components/Common/RowActions";
import ExamRows from "../../../../Components/Form/RoutineForm/ExamRows";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { isoDate, showDate, today } from "../../../../helpers/routine";
import { remove, send } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useDepartment } from "../../../../hooks/useDepartment";

const Exam = () => {
  const { data, error, load } = useData("/examSchedules");
  const {
    names,
    name,
    isOld,
    select,
    canChange,
    faculties,
    routines,
    coursesOf,
  } = useDepartment(data);
  const [form, setForm] = useState(null); // the exam day in the form

  // The coming exams first, then the finished ones.
  const isOver = (item) => isoDate(item.date) < today();
  const exams = routines
    ?.slice()
    .sort(
      (a, b) =>
        isOver(a) - isOver(b) || isoDate(a.date).localeCompare(isoDate(b.date))
    );

  const fields = [
    {
      name: "department",
      label: "Department",
      type: "select",
      options: faculties?.map((item) => item.facultyName),
      showIf: () => isOld,
    },
    { name: "date", label: "Date", type: "date" },
    {
      name: "courses",
      label: "Exams",
      render: ({ value, onChange, values }) => (
        <ExamRows
          value={value}
          onChange={onChange}
          courses={coursesOf(values.department || name)}
        />
      ),
    },
  ];

  const handleSave = async (values) => {
    const payload = { department: name, ...values };
    const isSaved = form._id
      ? await send("put", `/examSchedules/${form._id}`, payload)
      : await send("post", "/examSchedules", payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async ({ _id, date }) => {
    const label = `the exams of ${showDate(date)}`;
    if (await remove(label, `/examSchedules/${_id}`)) load();
  };

  return (
    <div className="pe-6">
      <div className="bg-white text-center text flex justify-center items-center rounded text-lg font-semibold shadow py-2 uppercase">
        Exam <span className="ms-3 text-[#00bf61]"> Routine</span>
      </div>
      <div className="  grid grid-cols-2 rounded gap-2 mt-2">
        <div className="text-center bg-white shadow card-bordered rounded   pt-2">
          <DepartmentList names={names} selected={name} onSelect={select} />
        </div>
        <div className="bg-[#38b6ff]  text-center flex justify-center items-center rounded text-lg font-semibold text-white py-2 shadow">
          <img className="w-48" src={ExamLogo} alt="Class Routine" />
        </div>
      </div>
      <div className="mb-16">
        <PageTitle
          title={name || "Exam Routine"}
          icon={<MdLibraryAdd />}
          onAdd={
            canChange && name && !isOld
              ? () =>
                  setForm({
                    courses: [{ courseCode: "", courseName: "", semester: [] }],
                  })
              : undefined
          }
        />
        {!exams?.length && (
          <p className="bg-white rounded shadow p-6 text-center text-gray-400">
            {error || (data ? "No exam routine yet" : "Loading...")}
          </p>
        )}
        {exams?.map((item) => (
          <div
            key={item._id}
            className="bg-white rounded shadow p-4 mb-2 flex justify-between items-start gap-5"
          >
            <div className="min-w-0">
              <p
                className={`font-semibold ${
                  isOver(item) ? "text-gray-400" : "text-[#00bf63]"
                }`}
              >
                {showDate(item.date)} - {item.day}
                {isOver(item) && " (finished)"}
              </p>
              {item.courses.map((course) => (
                <div
                  key={course._id}
                  className="flex flex-wrap items-center gap-2 mt-1"
                >
                  <p>
                    {course.courseCode} - {course.courseName}
                  </p>
                  {course.semester.map((semester) => (
                    <span
                      key={semester}
                      className="bg-[#38b6ff] px-1 rounded text-white text-sm"
                    >
                      {semester}
                    </span>
                  ))}
                </div>
              ))}
            </div>
            {canChange && (
              <RowActions
                className=""
                onEdit={() => setForm({ ...item, date: isoDate(item.date) })}
                onDelete={() => handleDelete(item)}
              />
            )}
          </div>
        ))}
      </div>
      {form && (
        <EditModal
          title={form._id ? "Edit exam routine" : "Add exam routine"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default Exam;
