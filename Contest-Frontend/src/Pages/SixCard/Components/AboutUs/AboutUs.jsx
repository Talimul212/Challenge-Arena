/* eslint-disable react/prop-types */
import Logo from "../../../../assets/logo/BU.png";
import Leader from "../../../../assets/aboutImg/talimul.webp";
import { LuGraduationCap, LuLandmark, LuMail } from "react-icons/lu";

const team = [
  {
    role: "Developer",
    name: "Talimul Islam",
    photo: Leader,
    batch: "5th Batch",
    email: "islamtalimul0@gmail.com",
  },
];

const offers = [
  "Class Routine Management",
  "Classmate Directory",
  "Exam Schedules",
  "Teacher Listings",
  "Course Management",
  "Book Marketplace",
  "CGPA Calculator",
  "Tutor Requests",
  "Blood Bank",
  "Poll Create",
  "Messaging",
  "Additional Tools",
];
const future = ["Group Video Calls", "Cloud Storage", "Blogging", "AI Mind"];

const Chips = ({ items }) => (
  <ul className="flex flex-wrap gap-2">
    {items.map((name) => (
      <li
        key={name}
        className="text-[13px] font-semibold text-[#00703B] bg-[#E7F8EF] rounded-full px-3 py-1.5"
      >
        {name}
      </li>
    ))}
  </ul>
);

const AboutUs = () => (
  <div className="mt-2 flex flex-col gap-3">
    <div className="ui-card flex flex-col items-center text-center">
      <img
        src={Logo}
        className="w-20 h-20 rounded-2xl bg-[#F4F7F5] p-2"
        alt="University Instructor"
      />
      <h2 className="text-[20px] font-bold mt-3">University Instructor</h2>
      <p className="text-[14px] ui-muted">App for Android</p>
      <div className="flex gap-2 mt-3">
        <span className="text-[12px] font-semibold bg-[#F4F7F5] rounded-full px-3 py-1">
          Version 2.0.0
        </span>
        <span className="text-[12px] font-semibold bg-[#F4F7F5] rounded-full px-3 py-1">
          Last update 15 June 2024
        </span>
      </div>
      <p className="text-[15px] leading-[22px] text-[#3D4C44] mt-4 text-left">
        Welcome to University Instructor, the all-in-one platform designed to
        enhance the educational experience for students and educators alike. Our
        mission is to create a seamless and interactive environment where
        students can easily manage their academic life and connect with their
        peers and teachers.
      </p>
    </div>

    <h2 className="text-[18px] font-bold mt-2 px-1">Made by</h2>
    {team.map((person) => (
      <div key={person.name} className="ui-card flex gap-4 items-center">
        <img
          src={person.photo}
          alt={person.name}
          className="w-20 h-20 rounded-2xl object-cover shrink-0"
        />
        <div className="min-w-0 text-[14px] text-[#3D4C44]">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-[#00703B]">
            {person.role}
          </p>
          <p className="text-[17px] font-semibold text-[#13201A] mb-1">
            {person.name}
          </p>
          <p className="flex items-center gap-1.5">
            <LuGraduationCap size={15} aria-hidden="true" /> BS in CSE (
            {person.batch})
          </p>
          <p className="flex items-center gap-1.5">
            <LuLandmark size={15} aria-hidden="true" /> Bandarban University
          </p>
          <p className="flex items-center gap-1.5 min-w-0">
            <LuMail size={15} className="shrink-0" aria-hidden="true" />
            <a
              href={`mailto:${person.email}`}
              className="truncate font-medium text-[#00703B]"
            >
              {person.email}
            </a>
          </p>
        </div>
      </div>
    ))}

    <div className="ui-card">
      <h2 className="text-[16px] font-bold mb-2.5">What we offer</h2>
      <Chips items={offers} />
      <h2 className="text-[16px] font-bold mt-5 mb-2.5">Coming later</h2>
      <Chips items={future} />
    </div>
  </div>
);

export default AboutUs;
