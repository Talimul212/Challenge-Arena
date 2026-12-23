/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  LuArrowUpRight,
  LuLandmark,
  LuLayers,
  LuPlus,
  LuUsers,
} from "react-icons/lu";
import { vercel } from "../../../helpers/api";
import FacutlyForm from "../../Form/FacutlyForm/FacutlyForm";
import { getFaculty } from "../../../features/Faculty/serviceApi";
import LoaderHub from "../../Loader/LoaderHub";
import { getUser } from "../../../features/users/serviceApi";
import EditModal from "../../Modal/EditModal/EditModal";
import RowActions from "../../Common/RowActions";
import PageHead from "../../Common/PageHead";
import EmptyState from "../../Common/EmptyState";
import { remove, send } from "../../../helpers/send";
import { useMyFaculty } from "../../../hooks/useMyFaculty";
import { useSession } from "../../../hooks/useSession";
import { BTN_DARK, PANEL, plural } from "../../../helpers/ui";

const fields = [
  { name: "facultyName", label: "Faculty name", wide: true },
  { name: "totalCredits", label: "Total Credits", type: "number", min: 1 },
  { name: "photoURL", label: "Logo", type: "photo", wide: true },
];

// The faculty's logo, or a building icon when there is none.
const FacultyLogo = ({ photo }) => {
  const [broken, setBroken] = useState(false);
  if (!photo?.filename || broken) {
    return (
      <LuLandmark size={26} aria-hidden="true" className="text-[#0F7A47]" />
    );
  }
  return (
    <img
      src={`${vercel}/images/${photo.filename}`}
      className="h-11 w-11 object-contain"
      alt=""
      onError={() => setBroken(true)}
    />
  );
};

// One number in a faculty card.
const Fact = ({ label, value }) => (
  <div className="rounded-2xl bg-[#F1F6F3] px-3 py-2">
    <dt className="text-[11px] font-semibold text-slate-500">{label}</dt>
    <dd className="text-xl font-bold tabular-nums text-[#0B1F14]">{value}</dd>
  </div>
);

const FacultyCard = () => {
  const [editing, setEditing] = useState(null);
  const { role } = useSession();
  const facultyData = useMyFaculty();
  const { totalFaculty, isLoading } = useSelector(
    (state) => state?.facultyList
  );
  const { totalUser } = useSelector((state) => state?.user);
  const dispatch = useDispatch();
  useEffect(() => {
    getFaculty(dispatch);
    getUser(dispatch);
  }, [dispatch]);

  if (isLoading && !totalFaculty) {
    return <LoaderHub type={"facultyCard"} />;
  }
  const isAdmin = role === "admin";
  const reload = () => {
    getFaculty(dispatch);
    getUser(dispatch); // the students hold the name of the faculty
  };
  const handleSave = async (values) => {
    const isSaved = await send("put", `/faculty/${editing._id}`, values);
    if (isSaved) reload();
    return isSaved;
  };
  const handleDelete = async ({ _id, facultyName }) => {
    if (await remove(facultyName, `/faculty/${_id}`)) reload();
  };
  const studentsOf = (name) =>
    totalUser?.filter((item) => item.department == name).length || 0;
  const list = facultyData || [];
  const students = list.reduce(
    (sum, item) => sum + studentsOf(item.facultyName),
    0
  );
  const batches = list.reduce(
    (sum, item) => sum + (item.batchlist?.length || 0),
    0
  );

  return (
    <div className="space-y-5">
      <PageHead
        title="Faculties"
        note="Every faculty with its students, batches and credits. Open one to see its courses."
        chips={[
          { label: plural(list.length, "faculty"), Icon: LuLandmark },
          { label: plural(students, "student"), Icon: LuUsers },
          { label: plural(batches, "batch"), Icon: LuLayers },
        ]}
      >
        {isAdmin && (
          <button
            type="button"
            className={BTN_DARK}
            onClick={() => document.getElementById("facultyName")?.focus()}
          >
            <LuPlus size={16} aria-hidden="true" />
            Add faculty
          </button>
        )}
      </PageHead>

      <div
        className={`grid items-start gap-5 ${
          isAdmin ? "xl:grid-cols-[minmax(0,1fr)_340px]" : ""
        }`}
      >
        {list.length ? (
          <ul className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(250px,1fr))]">
            {list.map((item) => (
              <li
                key={item._id}
                data-card
                className={`${PANEL} card-bordered flex flex-col p-5 transition duration-300 hover:-translate-y-0.5`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/70">
                    <FacultyLogo photo={item.photoURL} />
                  </span>
                  {isAdmin && (
                    <RowActions
                      className=""
                      onEdit={() => setEditing(item)}
                      onDelete={() => handleDelete(item)}
                    />
                  )}
                </div>
                <h3 className="mt-4 line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-snug text-[#0B1F14]">
                  {item.facultyName}
                </h3>
                <dl className="mt-4 grid grid-cols-3 gap-2">
                  <Fact label="Students" value={studentsOf(item.facultyName)} />
                  <Fact label="Batches" value={item.batchlist?.length || 0} />
                  <Fact label="Credits" value={item.totalCredits ?? "–"} />
                </dl>
                <Link
                  to="/UI/courses"
                  state={{ faculty: item.facultyName }}
                  className="mt-4 flex h-10 items-center justify-between rounded-full bg-[#0B1F14]/[0.06] px-4 text-sm font-semibold text-[#0B1F14] transition hover:bg-[#0B1F14] hover:text-white"
                >
                  See courses
                  <LuArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className={PANEL}>
            <EmptyState
              Icon={LuLandmark}
              title="No faculties yet"
              note={
                isAdmin
                  ? "Add the first faculty with the form beside this."
                  : "An admin adds the faculties."
              }
            />
          </div>
        )}
        {isAdmin && (
          <aside
            aria-labelledby="h-add-faculty"
            className={`${PANEL} p-5 xl:sticky xl:top-28`}
          >
            <h3
              id="h-add-faculty"
              className="text-[17px] font-bold tracking-tight text-[#0B1F14]"
            >
              Add New Faculty
            </h3>
            <p className="mt-0.5 text-sm text-slate-600">
              Its logo, name and the credits a student needs.
            </p>
            <FacutlyForm />
          </aside>
        )}
      </div>
      {editing && (
        <EditModal
          title="Edit faculty"
          fields={fields}
          values={editing}
          onSave={handleSave}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
};

export default FacultyCard;
