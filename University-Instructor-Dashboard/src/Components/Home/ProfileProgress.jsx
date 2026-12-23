/* eslint-disable react/prop-types */
import { LuCamera, LuUserCheck } from "react-icons/lu";
import StudentAvatar from "../Common/StudentAvatar";
import { useCountUp } from "../../hooks/useCountUp";
import { CARD, hasFullProfile } from "../../helpers/students";
import { CardHead, PillLink, STRIPES } from "./parts";

const Row = ({ Icon, label, done, total }) => (
  <li className="flex items-center gap-3">
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/80 text-[#0B6B42] ring-1 ring-white">
      <Icon size={16} aria-hidden="true" />
    </span>
    <span className="min-w-0 flex-1 text-sm font-semibold text-slate-800">
      {label}
    </span>
    <span className="text-sm font-bold tabular-nums text-[#0B1F14]">
      {done}
      <span className="font-medium text-slate-500"> / {total}</span>
    </span>
  </li>
);

// How many students have added their photo and gender in the app.
const ProfileProgress = ({ students }) => {
  const list = students || [];
  const total = list.length;
  const full = list.filter(hasFullProfile).length;
  const photos = list.filter((item) => item?.photoURL?.filename).length;
  const noPhoto = list
    .filter((item) => !item?.photoURL?.filename)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const genders = list.filter((item) => item?.gender).length;
  const percent = total ? Math.round((full / total) * 100) : 0;
  const shown = useCountUp(students ? percent : undefined);

  return (
    <section
      aria-labelledby="h-profiles"
      className={`${CARD} flex h-full flex-col p-5`}
    >
      <CardHead
        id="h-profiles"
        title="Student profiles"
        note="Added in the app"
      >
        <PillLink to="/UI/students">See students</PillLink>
      </CardHead>

      {!students ? (
        <div className="mt-4 h-40 animate-pulse rounded-2xl bg-white/60" />
      ) : (
        <>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-[44px] font-bold leading-none tracking-tight tabular-nums text-[#0B1F14]">
              {shown}
              <span className="text-2xl">%</span>
            </p>
            <p className="pb-1 text-right text-xs font-medium text-slate-600">
              {full} of {total} profiles
              <br />
              are full
            </p>
          </div>
          <div
            role="progressbar"
            aria-label="Full profiles"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className={`mt-3 h-4 overflow-hidden rounded-full ring-1 ring-white ${STRIPES}`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#13A86F] to-[#0A6E46] transition-[width] duration-700"
              style={{ width: `${Math.max(percent, percent ? 4 : 0)}%` }}
            />
          </div>
          {noPhoto.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold text-slate-600">
                Still without a photo
              </p>
              <div className="mt-2 flex items-center">
                <div className="flex -space-x-2.5">
                  {noPhoto.slice(0, 6).map((student) => (
                    <span key={student._id} title={student.name}>
                      <StudentAvatar
                        student={student}
                        className="h-9 w-9 text-sm ring-2 ring-white"
                      />
                    </span>
                  ))}
                </div>
                {noPhoto.length > 6 && (
                  <span className="ms-2 rounded-full bg-white/80 px-2 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-white">
                    +{noPhoto.length - 6}
                  </span>
                )}
              </div>
            </div>
          )}
          <ul className="mt-auto space-y-2.5 pt-5">
            <Row
              Icon={LuCamera}
              label="Photo added"
              done={photos}
              total={total}
            />
            <Row
              Icon={LuUserCheck}
              label="Gender added"
              done={genders}
              total={total}
            />
          </ul>
        </>
      )}
    </section>
  );
};

export default ProfileProgress;
