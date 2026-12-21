import { useState } from "react";
import { MdLibraryAdd } from "react-icons/md";
import ClassLogo from "../../../../assets/RoutineIcon/ClassSchedule.png";
import DepartmentList from "../../../../Components/Common/DepartmentList";
import PageTitle from "../../../../Components/Common/PageTitle";
import RowActions from "../../../../Components/Common/RowActions";
import ClassRows from "../../../../Components/Form/RoutineForm/ClassRows";
import EditModal from "../../../../Components/Modal/EditModal/EditModal";
import { DAYS, readTimes } from "../../../../helpers/routine";
import { sameName } from "../../../../helpers/sameName";
import { remove, send } from "../../../../helpers/send";
import { useData } from "../../../../hooks/useData";
import { useDepartment } from "../../../../hooks/useDepartment";

const EMPTY_CLASS = { start: "", end: "", courseName: "", instructor: "" };

const Classes = () => {
  const { data, error, load } = useData("/classes");
  const {
    names,
    name,
    isOld,
    select,
    canChange,
    faculties,
    batches,
    routines,
    coursesOf,
    teachersOf,
  } = useDepartment(data);
  const [form, setForm] = useState(null); // the routine in the form

  const departmentOf = (values) => values.department || name;
  const fields = [
    {
      name: "department",
      label: "Department",
      type: "select",
      options: faculties?.map((item) => item.facultyName),
      resets: ["batch"],
      showIf: () => isOld,
    },
    {
      name: "batch",
      label: "Batch",
      type: "select",
      options: (values) =>
        faculties?.find((item) => item.facultyName === departmentOf(values))
          ?.batchlist,
    },
    { name: "day", label: "Day", type: "select", options: DAYS },
    {
      name: "courses",
      label: "Classes",
      render: ({ value, onChange, values }) => (
        <ClassRows
          value={value}
          onChange={onChange}
          courses={coursesOf(departmentOf(values)).filter((course) =>
            course.batch?.some((batch) => sameName(batch, values.batch))
          )}
          teachers={teachersOf(departmentOf(values))}
        />
      ),
    },
  ];

  const handleEdit = (item) =>
    setForm({
      ...item,
      // The batch name of an old routine has to be selected again.
      batch: isOld ? undefined : item.batch,
      courses: item.courses.map((course) => ({
        ...readTimes(course),
        courseName: course.courseName,
        instructor: course.instructor,
      })),
    });
  const handleSave = async (values) => {
    const payload = { department: name, ...values };
    const isSaved = form._id
      ? await send("put", `/classes/${form._id}`, payload)
      : await send("post", "/classes", payload);
    if (isSaved) load();
    return isSaved;
  };
  const handleDelete = async ({ _id, day, batch }) => {
    if (await remove(`${day} of ${batch}`, `/classes/${_id}`)) load();
  };

  const groups = [
    ...new Set([
      ...(batches || []),
      ...(routines?.map((item) => item.batch) || []),
    ]),
  ];

  return (
    <div className="  items-center justify-center pe-6">
      <div className="bg-white text-center text flex justify-center items-center rounded text-lg font-semibold shadow py-2 uppercase">
        Class <span className="ms-3 text-[#00bf61]"> Routine</span>
      </div>
      <div className="  grid grid-cols-2 rounded gap-2  mt-2 ">
        <div className="bg-[#38b6ff]  text-center flex justify-center items-center rounded shadow text-lg font-semibold text-white py-2">
          <img className="w-52" src={ClassLogo} alt="Class Routine" />
        </div>
        <div className="text-center bg-white shadow rounded card-bordered  pt-2">
          <DepartmentList names={names} selected={name} onSelect={select} />
        </div>
      </div>
      <div className="mb-16">
        <PageTitle
          title={name || "Class Routine"}
          icon={<MdLibraryAdd />}
          onAdd={
            canChange && name && !isOld
              ? () => setForm({ courses: [EMPTY_CLASS] })
              : undefined
          }
        />
        {(!data || !groups.length) && (
          <p className="bg-white rounded shadow p-6 text-center text-gray-400">
            {error || (data ? "No batches yet" : "Loading...")}
          </p>
        )}
        {data &&
          groups.map((batch) => {
            const days = routines.filter((item) => item.batch === batch);
            return (
              <div key={batch} className="bg-white rounded shadow p-4 mb-2">
                <p className="font-semibold text-[#00bf63]">{batch}</p>
                {!days.length && (
                  <p className="text-gray-400">No class routine yet</p>
                )}
                {days.map((item) => (
                  <div
                    key={item._id}
                    className="flex justify-between items-start gap-5 border-t-[1px] mt-2 pt-2"
                  >
                    <p className="w-28 shrink-0 font-semibold">{item.day}</p>
                    <div className="flex flex-wrap gap-2 grow">
                      {item.courses.map((course) => (
                        <div
                          key={course._id}
                          className="border-[1px] rounded px-3 py-1"
                        >
                          <p className="text-sm text-[#38b6ff] font-semibold">
                            {course.period}
                          </p>
                          <p>{course.courseName}</p>
                          <p className="text-sm text-gray-400">
                            {course.instructor}
                          </p>
                        </div>
                      ))}
                    </div>
                    {canChange && (
                      <RowActions
                        className=""
                        onEdit={() => handleEdit(item)}
                        onDelete={() => handleDelete(item)}
                      />
                    )}
                  </div>
                ))}
              </div>
            );
          })}
      </div>
      {form && (
        <EditModal
          title={form._id ? "Edit class routine" : "Add class routine"}
          fields={fields}
          values={form}
          onSave={handleSave}
          onClose={() => setForm(null)}
        />
      )}
    </div>
  );
};

export default Classes;
