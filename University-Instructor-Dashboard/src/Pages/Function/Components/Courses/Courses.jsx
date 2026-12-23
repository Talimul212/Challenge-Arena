import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuBookOpen, LuLandmark, LuPlus } from "react-icons/lu";
import CourseTables from "../../../../Components/Table/CourseTables/CourseTables";
import PageHead from "../../../../Components/Common/PageHead";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import { getCourses } from "../../../../features/Courses/serviceApi";
import { useMyFaculty } from "../../../../hooks/useMyFaculty";
import { useSession } from "../../../../hooks/useSession";
import { can } from "../../../../helpers/access";
import { facultyShort } from "../../../../helpers/students";
import { BTN_DARK, plural } from "../../../../helpers/ui";

const Courses = () => {
  const { totalFaculty, isLoading } = useSelector(
    (state) => state?.facultyList
  );
  const { data } = useSelector((state) => state?.coursesList);
  const dispatch = useDispatch();
  const session = useSession();
  // Teachers change only the hours and books, so they add no courses.
  const canAdd = session.role !== "teacher" && can(session, "courses", "edit");
  const facultyData = useMyFaculty();
  // The faculty page can open this page for one faculty.
  const [selected, setSelected] = useState(useLocation().state?.faculty);
  const faculty =
    facultyData?.find((item) => item.facultyName === selected) ||
    facultyData?.[0];
  const type = faculty?.facultyName;
  const name = faculty?._id;
  useEffect(() => {
    getFaculty(dispatch);
    getCourses(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"courses"} />;
  }

  const list = facultyData || [];
  const countOf = (facultyName) =>
    data?.filter((item) => item?.department === facultyName).length || 0;
  const total = list.reduce((sum, item) => sum + countOf(item.facultyName), 0);

  return (
    <div className="space-y-5">
      <PageHead
        title="Courses"
        note="Pick a faculty to see its courses, who teaches them, the books and the marks."
        chips={[
          { label: plural(total, "course"), Icon: LuBookOpen },
          { label: plural(list.length, "faculty"), Icon: LuLandmark },
        ]}
      >
        {canAdd && type && (
          <Link
            to={`/UI/${name}/coursesForm/${encodeURIComponent(type)}`}
            className={BTN_DARK}
          >
            <LuPlus size={16} aria-hidden="true" />
            Add course
          </Link>
        )}
      </PageHead>

      {list.length > 1 && (
        <div
          role="tablist"
          aria-label="Faculties"
          className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2"
        >
          {list.map((item) => {
            const isOn = item.facultyName === type;
            const count = countOf(item.facultyName);
            return (
              <button
                key={item._id}
                type="button"
                role="tab"
                aria-selected={isOn}
                onClick={() => setSelected(item.facultyName)}
                className={`w-[230px] shrink-0 rounded-[22px] p-4 text-left ring-1 transition duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#00bf63]/30 ${
                  isOn
                    ? "bg-[#0B1F14]/90 text-white ring-white/10 shadow-[0_16px_32px_-18px_rgba(5,20,12,0.8)]"
                    : "bg-white text-[#0B1F14] ring-slate-200/70 hover:-translate-y-0.5 hover:ring-[#2E9E5B]/40"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-xl font-bold tracking-tight">
                    {facultyShort(item.facultyName)}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isOn
                        ? "bg-[#9BE15D] text-[#0B1F14]"
                        : "bg-[#E3F6EB] text-[#0F6B40]"
                    }`}
                  >
                    {count} {count === 1 ? "course" : "courses"}
                  </span>
                </span>
                <span
                  className={`mt-1 line-clamp-2 min-h-[2rem] text-xs ${
                    isOn ? "text-white/70" : "text-slate-500"
                  }`}
                >
                  {item.facultyName}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <CourseTables data={data} type={type} name={name} faculty={faculty} />
    </div>
  );
};

export default Courses;
