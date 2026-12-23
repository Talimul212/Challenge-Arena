import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { LuAlertTriangle } from "react-icons/lu";
import OverviewHeader from "../../Components/Home/OverviewHeader";
import Segments from "../../Components/Common/Segments";
import KpiTiles from "../../Components/Fresh/KpiTiles";
import JoiningChart from "../../Components/Fresh/JoiningChart";
import StudentsHero from "../../Components/Fresh/StudentsHero";
import Attention from "../../Components/Fresh/Attention";
import NextUp from "../../Components/Fresh/NextUp";
import FacultyTable from "../../Components/Fresh/FacultyTable";
import ProfileRings from "../../Components/Fresh/ProfileRings";
import WeekClasses from "../../Components/Fresh/WeekClasses";
import PiChart from "../../Components/Grahp/PiChart";
import ExamTopper from "../../Components/Table/ExamTopper/ExamTopper";
import NewestStudents from "../../Components/Table/NewestStudents/NewestStudents";
import { getUser } from "../../features/users/serviceApi";
import { getFaculty } from "../../features/Faculty/serviceApi";
import { getTeacherslist } from "../../features/Teachers/serviceApi";
import { getCourses } from "../../features/Courses/serviceApi";
import { useSession } from "../../hooks/useSession";
import { useData } from "../../hooks/useData";
import { useMyFaculty } from "../../hooks/useMyFaculty";
import { can, canOpen } from "../../helpers/access";
import { comingUp, daysLeft } from "../../helpers/home";
import { RANGES } from "../../helpers/periods";
import { hasFullProfile, isSample } from "../../helpers/students";
import { plural } from "../../helpers/ui";

const inWeek = (item) => {
  const days = daysLeft(item.day);
  return days >= 0 && days <= 7;
};

// The overview of the new green design: totals, how students join, what
// waits for someone, what comes next, and each faculty at a glance.
const FreshOverview = () => {
  const dispatch = useDispatch();
  const session = useSession();
  const { role, inbox } = session;
  const [range, setRange] = useState("week");
  const { totalUser } = useSelector((state) => state?.user);
  const { data: teachers } = useSelector((state) => state?.teachersList);
  const { data: courses } = useSelector((state) => state?.coursesList);
  const faculties = useMyFaculty();
  const canBlood = canOpen(session, "/UI/bloodBank");
  const notices = useData("/notices");
  const exams = useData("/examSchedules");
  const classes = useData("/classes");
  const blood = useData(canBlood ? "/blood/overview" : "");
  const coming = comingUp(exams.data, notices.data, 6);
  const isComingLoading =
    (!exams.data && !exams.error) || (!notices.data && !notices.error);
  const samples = totalUser?.filter(isSample).length || 0;
  const departments =
    role === "admin" ? null : faculties?.map((item) => item.facultyName);

  useEffect(() => {
    getUser(dispatch);
    getFaculty(dispatch);
    getTeacherslist(dispatch);
    getCourses(dispatch);
  }, [dispatch]);

  // What waits for someone, for this person's role.
  const openBlood = (blood.data?.requests || []).filter(
    (item) => !item.isClosed && new Date(item.neededAt) >= Date.now()
  );
  const urgent = openBlood.filter(
    (item) => new Date(item.neededAt) - Date.now() < 24 * 36e5
  ).length;
  const noProfile = (totalUser || []).filter((s) => !hasFullProfile(s)).length;
  const events = coming.filter((item) => item.kind !== "exam" && inWeek(item));
  const examDays = coming.filter(
    (item) => item.kind === "exam" && inWeek(item)
  );
  const messages = can(session, "inbox") ? inbox?.data?.length || 0 : 0;
  const attention = [
    {
      key: "mail",
      kind: "mail",
      count: messages,
      title: plural(messages, "new message"),
      note: "From the Contact page and reports",
      to: "/UI/notifications",
    },
    {
      key: "blood",
      kind: "blood",
      count: canBlood ? openBlood.length : 0,
      title: plural(openBlood.length, "open blood request"),
      note: urgent
        ? `${urgent} needed within a day`
        : "A donor is still needed",
      to: "/UI/bloodBank",
    },
    {
      key: "exam",
      kind: "exam",
      count: examDays.length,
      title: `${plural(examDays.length, "exam day")} this week`,
      note: examDays[0]?.title || "",
      to: "/UI/examSchedules",
    },
    {
      key: "event",
      kind: "event",
      count: events.length,
      title: `${plural(events.length, "event")} this week`,
      note: events[0]?.title || "",
      to: "/UI/noticeEvent",
    },
    {
      key: "profile",
      kind: "profile",
      count: canOpen(session, "/UI/students") ? noProfile : 0,
      title: `${plural(noProfile, "student")} without a full profile`,
      note: "No photo or gender in the app yet",
      to: "/UI/students",
    },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-5">
      {role === "admin" && samples > 0 && (
        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200"
        >
          <LuAlertTriangle
            size={18}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-amber-700"
          />
          <p>
            <span className="font-semibold">
              {samples} sample students are still in the app
            </span>{" "}
            (IDs 90001 to 90035). Remove them before the real launch.
          </p>
        </div>
      )}

      <OverviewHeader comingCount={coming.length} />

      {/* One control for the period; the totals and the chart follow it. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">
          Your campus · {RANGES[range].now.toLowerCase()} compared with{" "}
          {RANGES[range].before.toLowerCase()}
        </p>
        <Segments
          label="Period"
          items={Object.entries(RANGES).map(([key, item]) => ({
            key,
            label: item.label,
          }))}
          value={range}
          onChange={setRange}
          className="bg-white ring-slate-200/70"
        />
      </div>

      <KpiTiles
        students={totalUser}
        teachers={teachers}
        courses={courses}
        faculties={faculties}
        range={range}
      />

      <div className="grid items-start gap-5 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-5">
          <JoiningChart students={totalUser} range={range} />
          <PiChart />
        </div>
        <div className="space-y-5 xl:col-span-4">
          <NextUp items={coming} loading={isComingLoading} />
          <StudentsHero students={totalUser} />
          <FacultyTable
            faculties={faculties}
            students={totalUser}
            courses={courses}
          />
        </div>
        <div className="space-y-5 md:grid md:grid-cols-2 md:gap-5 md:space-y-0 xl:col-span-3 xl:block xl:space-y-5">
          <Attention items={attention} />
          <ProfileRings faculties={faculties} students={totalUser} />
          <WeekClasses routines={classes.data} departments={departments} />
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <NewestStudents />
        </div>
        <div className="xl:col-span-5">
          <ExamTopper />
        </div>
      </div>

      <p className="pb-2 text-center text-xs font-medium text-slate-500">
        University Instructor · Developed by Talimul Islam, B.Sc. in Computer
        Science &amp; Engineering (CSE)
      </p>
    </div>
  );
};

export default FreshOverview;
