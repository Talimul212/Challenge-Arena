import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import {
  LuFilterX,
  LuFlaskConical,
  LuLandmark,
  LuSearch,
  LuUserPlus,
  LuUsers,
} from "react-icons/lu";
import NEwTable from "../../../../Components/Table/NewTable/NEwTable";
import AddStudent from "../../../../Components/Modal/AddStudent/AddStudent";
import { getUser } from "../../../../features/users/serviceApi";
import { getFaculty } from "../../../../features/Faculty/serviceApi";
import { useMyFaculty } from "../../../../hooks/useMyFaculty";
import { sameName } from "../../../../helpers/sameName";
import { isSample } from "../../../../helpers/students";
import PageHead from "../../../../Components/Common/PageHead";
import {
  BTN_DARK,
  BTN_GHOST,
  INPUT,
  PANEL,
  SELECT_SM as SELECT,
  plural,
} from "../../../../helpers/ui";
import Dropdown from "../../../../Components/Common/Dropdown";
import { can } from "../../../../helpers/access";
import { useSession } from "../../../../hooks/useSession";

const Students = () => {
  const dispatch = useDispatch();
  const { totalUser } = useSelector((state) => state?.user);
  const faculties = useMyFaculty();
  const canAdd = can(useSession(), "students", "edit");
  const [params, setParams] = useSearchParams();
  // The search box in the top bar opens this page with ?q=.
  const [query, setQuery] = useState(params.get("q") || "");
  // A department in the overview's donut opens its students here.
  const [department, setDepartment] = useState(params.get("department") || "");
  const [batch, setBatch] = useState("");
  const [adding, setAdding] = useState(params.get("add") === "1");

  useEffect(() => {
    getUser(dispatch);
    getFaculty(dispatch);
  }, [dispatch]);

  // Links from other pages: ?add=1 opens the form, ?department= and ?q=
  // filter the list. Then the address is made clean again.
  useEffect(() => {
    const q = params.get("q");
    const dep = params.get("department");
    const add = params.get("add");
    if (q === null && dep === null && !add) return;
    if (q !== null) setQuery(q);
    if (dep !== null) {
      setDepartment(dep);
      setBatch("");
    }
    if (add) setAdding(true);
    setParams({}, { replace: true });
  }, [params, setParams]);

  const batches =
    faculties?.find((item) => item.facultyName === department)?.batchlist || [];
  const takenIds = useMemo(
    () => new Set((totalUser || []).map((item) => item.studentId)),
    [totalUser]
  );
  const text = query.trim().toLowerCase();
  const shown = (totalUser || [])
    .filter(
      (item) =>
        (!department || item.department === department) &&
        (!batch || sameName(item.batch, batch)) &&
        (!text ||
          `${item.name} ${item.studentId} ${item.email || ""}`
            .toLowerCase()
            .includes(text))
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const isFiltered = !!(text || department || batch);
  const samples = totalUser?.filter(isSample).length || 0;

  const clearFilters = () => {
    setQuery("");
    setDepartment("");
    setBatch("");
  };

  return (
    <>
      <div className="space-y-5">
        <PageHead
          title="Students"
          note="Everyone who can sign in to the student app. Search, filter, view, edit or add one."
          chips={
            totalUser
              ? [
                  { label: plural(totalUser.length, "student"), Icon: LuUsers },
                  {
                    label: plural(faculties?.length || 0, "faculty"),
                    Icon: LuLandmark,
                  },
                  ...(samples > 0
                    ? [
                        {
                          label: `${samples} sample accounts`,
                          Icon: LuFlaskConical,
                        },
                      ]
                    : []),
                ]
              : [{ label: "Loading students...", Icon: LuUsers }]
          }
        >
          {canAdd && (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className={BTN_DARK}
            >
              <LuUserPlus size={16} aria-hidden="true" />
              Add student
            </button>
          )}
        </PageHead>

        <section
          aria-label="Student list"
          className={`${PANEL} overflow-hidden`}
        >
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4 sm:px-5">
            <label className="relative min-w-[220px] flex-1">
              <span className="sr-only">Search students</span>
              <LuSearch
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, student ID or email"
                className={`${INPUT} h-10 rounded-full ps-10`}
              />
            </label>
            {faculties?.length > 1 && (
              <label className="flex items-center gap-2 text-sm text-slate-600">
                Department
                <Dropdown
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    setBatch("");
                  }}
                  className={`${SELECT} max-w-[220px]`}
                >
                  <option value="">All</option>
                  {faculties.map((item) => (
                    <option key={item._id} value={item.facultyName}>
                      {item.facultyName}
                    </option>
                  ))}
                </Dropdown>
              </label>
            )}
            <label className="flex items-center gap-2 text-sm text-slate-600">
              Batch
              <Dropdown
                value={batch}
                onChange={(e) => setBatch(e.target.value)}
                disabled={faculties?.length > 1 && !department}
                className={`${SELECT} min-w-[150px] max-w-[220px]`}
              >
                <option value="">All</option>
                {(faculties?.length === 1
                  ? faculties[0].batchlist
                  : batches
                )?.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Dropdown>
            </label>
            {isFiltered && (
              <button
                type="button"
                onClick={clearFilters}
                className={`${BTN_GHOST} h-10`}
              >
                <LuFilterX size={16} aria-hidden="true" />
                Clear
              </button>
            )}
          </div>
          {isFiltered && (
            <p className="border-b border-slate-100 px-4 py-2 text-xs text-slate-500">
              Showing {shown.length} of {totalUser?.length || 0}
            </p>
          )}
          <NEwTable students={shown} />
        </section>
      </div>
      {adding && canAdd && (
        <AddStudent
          faculties={faculties}
          takenIds={takenIds}
          onAdded={() => getUser(dispatch)}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  );
};

export default Students;
