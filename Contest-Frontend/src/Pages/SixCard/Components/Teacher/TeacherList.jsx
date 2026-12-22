/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuSearch, LuSearchX, LuUsers, LuX } from "react-icons/lu";
import EmptyState from "../../../../Components/Common/EmptyState";
import TeacherCard, {
  TeacherDetails,
} from "../../../../Components/Card/TeacherCard";
import Tabs from "../../../../Components/Common/Tabs";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import { getTeachers } from "../../../../features/teachers/serviceApi";
import { getCourses } from "../../../../features/course/serviceApi";
import { sameName } from "../../../../helpers/sameName";
import { shortDepartment } from "../../../../helpers/format";

const Heading = ({ children }) => (
  <h2 className="text-[13px] font-semibold text-[#6B7A72] mt-2">{children}</h2>
);

const TeacherList = () => {
  const { data } = useSelector((state) => state?.teachers);
  const { data: myCourses } = useSelector((state) => state?.courseList);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const [scope, setScope] = useState(null); // "mine" | "all"; null: not chosen
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const department = currentUser?.department;
  const batch = currentUser?.batch;

  useEffect(() => {
    getTeachers(dispatch);
  }, [dispatch]);
  // The student's courses tell who teaches them this semester.
  useEffect(() => {
    if (!myCourses && department && batch)
      getCourses(dispatch, department, batch);
  }, [dispatch, myCourses, department, batch]);

  if (!data) return <LoaderHub type={"teachers"} />;

  // The courses of the student that this teacher has, by course code.
  const teachesOf = (teacher) =>
    (myCourses || [])
      .filter((course) => sameName(course?.teacherName, teacher?.name))
      .map((course) => course.courseCode || course.courseName);

  const inMyDepartment = data.filter((teacher) =>
    sameName(teacher.department, department),
  );
  const shown = (scope || (inMyDepartment.length ? "mine" : "all")) === "mine";
  const words = query.trim().toLowerCase();
  const list = (shown ? inMyDepartment : data).filter(
    (teacher) =>
      !words ||
      [
        teacher.name,
        teacher.position,
        teacher.department,
        ...(teacher.courseList || []).flatMap((course) => [
          course?.courseName,
          course?.courseCode,
        ]),
      ].some((text) =>
        String(text ?? "")
          .toLowerCase()
          .includes(words),
      ),
  );
  const yours = list.filter((teacher) => teachesOf(teacher).length);
  const others = list.filter((teacher) => !teachesOf(teacher).length);
  const opened = data.find((teacher) => teacher._id === openId);

  const card = (teacher) => (
    <TeacherCard
      key={teacher._id}
      teacher={teacher}
      teaches={teachesOf(teacher)}
      onOpen={() => setOpenId(teacher._id)}
    />
  );

  return (
    <div className="mt-2 flex flex-col gap-3">
      <label className="relative block">
        <span className="sr-only">Search teachers</span>
        <LuSearch
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#6B7A72]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or course"
          className="ui-input !pl-11 !pr-11 !bg-white"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full text-[#5B6B63]"
          >
            <LuX size={18} aria-hidden="true" />
          </button>
        )}
      </label>

      {!!inMyDepartment.length && inMyDepartment.length < data.length && (
        <Tabs
          label="Teachers"
          value={shown ? "mine" : "all"}
          onChange={setScope}
          options={[
            [
              "mine",
              `${shortDepartment(department) || "My department"} (${inMyDepartment.length})`,
            ],
            ["all", `All (${data.length})`],
          ]}
        />
      )}

      {!list.length ? (
        <EmptyState
          icon={words ? LuSearchX : LuUsers}
          emoji={words ? "🔍" : "👩‍🏫"}
          title={
            words ? `No teacher found for "${query.trim()}"` : "No teachers yet"
          }
          text={
            words
              ? "Try a name, or a course code like CSE 301."
              : "Teachers will show up here when the office adds them."
          }
          action={
            words && { label: "Clear search", onClick: () => setQuery("") }
          }
        />
      ) : (
        <>
          {!!yours.length && (
            <>
              <Heading>Your teachers this semester ({yours.length})</Heading>
              {yours.map(card)}
            </>
          )}
          {!!others.length && (
            <>
              {!!yours.length && (
                <Heading>Other teachers ({others.length})</Heading>
              )}
              {others.map(card)}
            </>
          )}
        </>
      )}

      <TeacherDetails
        teacher={opened}
        teaches={opened ? teachesOf(opened) : []}
        handleClose={() => setOpenId(null)}
      />
    </div>
  );
};

export default TeacherList;
