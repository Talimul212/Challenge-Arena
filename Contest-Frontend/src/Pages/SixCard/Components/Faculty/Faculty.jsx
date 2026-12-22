/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  LuChevronDown,
  LuGraduationCap,
  LuLayers,
  LuUsers,
} from "react-icons/lu";
import { getFaculty } from "../../../../features/faculty/serviceApi";
import { getTeachers } from "../../../../features/teachers/serviceApi";
import LoaderHub from "../../../../Components/Loader/LoaderHub";
import EmptyState from "../../../../Components/Common/EmptyState";
import { imageUrl } from "../../../../helpers/imageUrl";
import { shortDepartment } from "../../../../helpers/format";
import { sameName } from "../../../../helpers/sameName";

// "Batch-1 (Spring-2022)" -> ["Batch 1", "Spring 2022"]
const batchParts = (name = "") => {
  const found = name.match(
    /batch\s*-?\s*(\d+)\s*\(?\s*([a-z]+)\s*-?\s*(\d{4})/i,
  );
  if (!found) return [name, ""];
  const season = found[2][0].toUpperCase() + found[2].slice(1).toLowerCase();
  return [`Batch ${found[1]}`, `${season} ${found[3]}`];
};
const degreeOf = (name = "") =>
  /^master|\bM\.?Sc\b|\bMBA\b/i.test(name) ? "Master's" : "Bachelor's";

// The department's logo, or its short name when there is no logo.
const Logo = ({ item, size }) => {
  const [isBroken, setIsBroken] = useState(false);
  const hasPhoto = item?.photoURL?.filename && !isBroken;
  return (
    <span
      className={`${size} shrink-0 rounded-2xl bg-[#F4F7F5] flex items-center justify-center overflow-hidden`}
    >
      {hasPhoto ? (
        <img
          src={imageUrl(item.photoURL)}
          onError={() => setIsBroken(true)}
          className="w-[78%] h-[78%] object-contain"
          alt=""
        />
      ) : (
        <span className="text-[13px] font-bold text-[#00703B]">
          {shortDepartment(item.facultyName).slice(0, 4)}
        </span>
      )}
    </span>
  );
};

const Batches = ({ list, mine }) =>
  list?.length ? (
    <div className="flex flex-wrap gap-1.5">
      {list.map((name) => {
        const [batch, term] = batchParts(name);
        const isMine = sameName(name, mine);
        return (
          <span
            key={name}
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] ${
              isMine ? "bg-[#0F7A47] text-white" : "bg-[#F4F7F5] text-[#3D4C44]"
            }`}
          >
            <span className="font-semibold">{batch}</span>
            {term && (
              <span className={isMine ? "text-white/80" : "text-[#6B7A72]"}>
                {term}
              </span>
            )}
            {isMine && <span className="font-semibold">· You</span>}
          </span>
        );
      })}
    </div>
  ) : (
    <p className="text-[13px] ui-muted">No batches yet</p>
  );

const Fact = ({ icon: Icon, children }) => (
  <span className="inline-flex items-center gap-1.5 text-[13px] text-[#4F5F57]">
    <Icon size={15} className="text-[#0F7A47]" aria-hidden="true" />
    {children}
  </span>
);

const Faculty = () => {
  const { totalFaculty, isLoading } = useSelector((state) => state?.faculty);
  const { data: teachers } = useSelector((state) => state?.teachers);
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const [openId, setOpenId] = useState(null);
  useEffect(() => {
    getFaculty(dispatch);
    getTeachers(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) return <LoaderHub type={"facultyCard"} />;
  const all = totalFaculty || [];
  if (!all.length) {
    return (
      <EmptyState
        icon={LuGraduationCap}
        emoji="🏛️"
        title="No departments yet"
        text="The university's departments will show up here."
      />
    );
  }

  const isMine = (item) => sameName(item.facultyName, currentUser?.department);
  const mine = all.find(isMine);
  const others = all.filter((item) => !isMine(item));
  const teacherCount = (item) =>
    teachers?.filter((teacher) =>
      sameName(teacher.department, item.facultyName),
    ).length;
  const batchCount = all.reduce(
    (sum, item) => sum + (item.batchlist?.length || 0),
    0,
  );
  const credits = Number(currentUser?.credits);
  const total = Number(mine?.totalCredits);
  const progress =
    credits >= 0 && total > 0 ? Math.min(100, (credits / total) * 100) : null;
  const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

  return (
    <div className="mt-2 flex flex-col gap-3">
      <div className="grid grid-cols-3 gap-2">
        {[
          [all.length, all.length === 1 ? "Department" : "Departments"],
          [batchCount, batchCount === 1 ? "Batch" : "Batches"],
          [teachers ? teachers.length : "–", "Teachers"],
        ].map(([value, label]) => (
          <div key={label} className="ui-card !p-3 text-center">
            <p className="text-[22px] font-bold leading-7">{value}</p>
            <p className="text-[12px] text-[#6B7A72] font-medium">{label}</p>
          </div>
        ))}
      </div>

      {mine && (
        <section className="ui-card" aria-label="Your department">
          <div className="flex items-start gap-3">
            <Logo item={mine} size="w-16 h-16" />
            <div className="min-w-0 flex-1">
              <span className="inline-block text-[11px] font-bold text-[#00703B] bg-[#EBF4EF] rounded-full px-2 py-0.5">
                Your department
              </span>
              <h2 className="text-[17px] font-bold leading-[22px] mt-1">
                {mine.facultyName}
              </h2>
              <p className="text-[13px] ui-muted mt-0.5">
                {degreeOf(mine.facultyName)} degree ·{" "}
                {shortDepartment(mine.facultyName)}
              </p>
            </div>
          </div>

          {progress !== null && (
            <div className="mt-4">
              <div className="flex justify-between text-[13px]">
                <span className="font-semibold">Your credits</span>
                <span className="ui-muted">
                  {credits} of {total} done
                </span>
              </div>
              <div
                className="mt-2 h-2 rounded-full bg-[#EDF0EE] overflow-hidden"
                role="progressbar"
                aria-label="Credits done"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={credits}
              >
                <div
                  className="h-full rounded-full bg-[#0F7A47] duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-4">
            <Fact icon={LuGraduationCap}>{mine.totalCredits} credits</Fact>
            <Fact icon={LuLayers}>
              {mine.batchlist?.length || 0}{" "}
              {mine.batchlist?.length === 1 ? "batch" : "batches"}
            </Fact>
            {teachers && (
              <Fact icon={LuUsers}>
                {plural(teacherCount(mine), "teacher")}
              </Fact>
            )}
          </div>

          <h3 className="text-[13px] font-semibold text-[#6B7A72] mt-4 mb-2">
            Batches
          </h3>
          <Batches list={mine.batchlist} mine={currentUser?.batch} />

          <Link to="/buI/teacher" className="ui-btn-soft w-full mt-4">
            <LuUsers size={18} aria-hidden="true" />
            See teachers
          </Link>
        </section>
      )}

      {!!others.length && (
        <h2 className="text-[13px] font-semibold text-[#6B7A72] mt-1">
          {mine ? "Other departments" : "Departments"} ({others.length})
        </h2>
      )}
      {others.map((item) => {
        const id = item._id || item.facultyName;
        const isOpen = openId === id;
        const count = item.batchlist?.length || 0;
        return (
          <div key={id} className="ui-card !p-0 overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : id)}
              aria-expanded={isOpen}
              className="w-full flex items-center gap-3 p-3 text-left"
            >
              <Logo item={item} size="w-14 h-14" />
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold leading-5">
                  {item.facultyName}
                </p>
                <p className="text-[13px] ui-muted mt-0.5">
                  {shortDepartment(item.facultyName)} · {item.totalCredits}{" "}
                  credits · {count} {count === 1 ? "batch" : "batches"}
                </p>
              </div>
              <LuChevronDown
                size={20}
                className={`shrink-0 text-[#6B7A72] duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div className="px-3 pb-3 pt-1 border-t border-[#EDF0EE] ui-fade">
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 my-2.5">
                  <Fact icon={LuGraduationCap}>
                    {degreeOf(item.facultyName)} degree
                  </Fact>
                  {teachers && (
                    <Fact icon={LuUsers}>
                      {plural(teacherCount(item), "teacher")}
                    </Fact>
                  )}
                </div>
                <Batches list={item.batchlist} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Faculty;
