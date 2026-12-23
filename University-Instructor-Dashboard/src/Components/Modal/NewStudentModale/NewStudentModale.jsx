/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuX } from "react-icons/lu";
import { getCourses } from "../../../features/Courses/serviceApi";
import { sameName } from "../../../helpers/sameName";
import { useData } from "../../../hooks/useData";
import { isSample } from "../../../helpers/students";
import StudentAvatar from "../../Common/StudentAvatar";

const dateOf = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "–";

// What the student fills in on the phone.
const missingOf = (student) =>
  [
    !student?.photoURL?.filename && "photo",
    !student?.gender && "gender",
  ].filter(Boolean);

// Running and completed courses with the results of the student.
const Results = ({ student, running }) => {
  const { data, error } = useData(`/completeCourse/student/${student}`);
  const passed = data?.filter((item) => item.cgpa !== "F");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-sky-50 px-4 py-3">
          <p className="text-xs font-medium text-sky-800">Running courses</p>
          <p className="text-2xl font-bold text-slate-900">{running}</p>
        </div>
        <div className="rounded-xl bg-[#E7F8EF] px-4 py-3">
          <p className="text-xs font-medium text-[#0B5E37]">
            Completed courses
          </p>
          <p className="text-2xl font-bold text-slate-900">
            {passed?.length ?? "–"}
          </p>
        </div>
      </div>
      {error && <p className="text-sm text-red-700">{error}</p>}
      {data?.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[480px] text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                <th scope="col" className="px-3 py-2">
                  Course
                </th>
                <th scope="col" className="px-3 py-2">
                  Semester
                </th>
                <th scope="col" className="px-3 py-2">
                  Total
                </th>
                <th scope="col" className="px-3 py-2">
                  Grade
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((item) => (
                <tr key={item._id} className="border-t border-slate-100">
                  <th scope="row" className="px-3 py-2 text-left font-normal">
                    <span className="font-semibold text-slate-900">
                      {item.courseCode}
                    </span>{" "}
                    <span className="text-slate-600">{item.courseName}</span>
                  </th>
                  <td className="px-3 py-2">{item.semesterCompleted}</td>
                  <td className="px-3 py-2">Total: {item.totalMark}</td>
                  <td className="px-3 py-2 font-semibold">
                    {item.cgpa} ({item.cgpaPoint})
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const NewStudentModale = ({ student }) => {
  const { data: courses } = useSelector((state) => state?.coursesList);
  const dispatch = useDispatch();
  useEffect(() => {
    getCourses(dispatch);
  }, [dispatch]);
  const running = courses?.filter(
    (course) =>
      course.department === student?.department &&
      course.batch?.some((batch) => sameName(batch, student?.batch))
  );
  const missing = missingOf(student);
  const facts = [
    ["Department", student?.department],
    ["Batch", student?.batch],
    ["Semester", student?.semseter],
    [
      "Gender",
      student?.gender
        ? student.gender.charAt(0).toUpperCase() + student.gender.slice(1)
        : "Not set",
    ],
    ["Credits", student?.credits ?? 0],
    ["CGPA", student?.cgpa ? Number(student.cgpa).toFixed(2) : "–"],
    ["Joined", dateOf(student?.createdAt)],
    ["Profile last changed", dateOf(student?.updatedAt)],
  ];

  return (
    <dialog
      id="my_modal_3"
      className="modal"
      aria-labelledby="h-student-details"
    >
      <div className="modal-box rounded-[28px] bg-white p-0 text-left shadow-[0_30px_80px_-30px_rgba(5,20,12,0.6)] ring-1 ring-slate-100 max-w-3xl">
        <div className="flex items-start gap-4 bg-[#F4F7F5] px-6 py-5">
          <StudentAvatar
            key={student?._id}
            student={student}
            className="h-20 w-20 rounded-2xl text-2xl"
          />
          <div className="min-w-0 flex-1">
            <h3
              id="h-student-details"
              className="truncate text-xl font-bold text-slate-900"
            >
              {student?.name}
            </h3>
            <p className="truncate text-sm text-slate-600">
              Student ID {student?.studentId} · {student?.email || "No email"}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {missing.length === 0 ? (
                <span className="rounded-full bg-[#E7F8EF] px-2.5 py-0.5 text-xs font-semibold text-[#0B5E37]">
                  Profile complete
                </span>
              ) : (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                  Not added yet: {missing.join(", ")}
                </span>
              )}
              {isSample(student) && (
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Sample account
                </span>
              )}
            </div>
          </div>
          <form method="dialog">
            <button
              title="Close"
              aria-label="Close"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-[#17603D] hover:text-white"
            >
              <LuX size={20} aria-hidden="true" />
            </button>
          </form>
        </div>

        <div className="space-y-6 px-6 py-5">
          <section aria-labelledby="h-profile">
            <h4
              id="h-profile"
              className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500"
            >
              Profile
            </h4>
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="truncate text-[15px] font-medium text-slate-900">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
            {missing.length > 0 && (
              <p className="mt-3 text-xs text-slate-500">
                The student adds these in the app under Profile. They show here
                after that.
              </p>
            )}
          </section>

          <section aria-labelledby="h-courses">
            <h4
              id="h-courses"
              className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500"
            >
              Courses and results
            </h4>
            {student && (
              <Results
                key={student._id}
                student={student._id}
                running={running?.length || 0}
              />
            )}
          </section>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button aria-label="Close">close</button>
      </form>
    </dialog>
  );
};

export default NewStudentModale;
