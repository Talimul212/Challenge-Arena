/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import {
  LuChevronRight,
  LuGraduationCap,
  LuLandmark,
  LuMail,
} from "react-icons/lu";
import Logo from "../../../../assets/logo/BU.png";
import Leader from "../../../../assets/aboutImg/talimul.webp";

// About the app: what it is, what is new, every feature (a tap opens it),
// who made it and what comes later.
const VERSION = "3.0";
const UPDATED = "December 2026";

const NEWS = [
  [
    "📞",
    "Audio and video calls",
    "Call a classmate from any private chat: tap 📞 or 🎥 at the top.",
  ],
  [
    "🎮",
    "Online games",
    "Play with other students, invite a classmate, and climb the leaderboard.",
  ],
  [
    "💬",
    "Better chat",
    "React with 👍 ❤️ 😂 😮 😢, and edit or delete your own messages.",
  ],
  [
    "🔔",
    "Live notifications",
    "News, messages and notices arrive without a refresh.",
  ],
  [
    "📰",
    "News for your field",
    "Fresh news for your department and from Bangladesh.",
  ],
  [
    "🚨",
    "Home slider",
    "Notices, events, programs and emergency news from the university.",
  ],
];

const FEATURES = [
  {
    group: "Study",
    color: "from-[#E7F8EF] to-[#F6FBF8]",
    items: [
      ["📅", "Class routine", "Today's classes and rooms", "/buI/classes"],
      ["📝", "Exam schedules", "Dates, times and rooms", "/buI/examSchedules"],
      ["📚", "Courses", "Every course of your batch", "/buI/course"],
      ["👩‍🏫", "Faculty", "Departments and teachers", "/buI/faculty"],
      ["🧮", "CGPA calculator", "Plan your grades", "/buI/cgpa"],
      ["📈", "CGPA analyzer", "See how you are doing", "/buI/cgpaAnalyzer"],
    ],
  },
  {
    group: "Connect",
    color: "from-[#E8F5FF] to-[#F7FBFF]",
    items: [
      ["💬", "Messages", "Private and class chats", "/buI/messages"],
      ["📞", "Calls", "Audio and video, from a chat", "/buI/messages"],
      ["👥", "Classmates", "Find and message them", "/buI/classmate"],
      ["📰", "Newsfeed", "Posts, polls and reactions", "/buI/newsfeed"],
      ["🔔", "Notifications", "Everything new for you", "/buI/notifications"],
    ],
  },
  {
    group: "Campus life",
    color: "from-[#FFF1DB] to-[#FFF9EF]",
    items: [
      ["📢", "Notices & events", "From the university", "/buI/noticeEvent"],
      ["🩸", "Blood bank", "Find or give blood", "/buI/bloodBank"],
      ["🎓", "Tuition", "Ask for or offer a tutor", "/buI/tuition"],
      ["🛒", "Buy & sell", "Books and more", "/buySell"],
      ["🖼️", "Gallery", "Campus moments", "/buI/gellary"],
      ["🗞️", "News", "For your field and BD", "/buI/news"],
    ],
  },
  {
    group: "Fun",
    color: "from-[#F1ECFF] to-[#FBF9FF]",
    items: [
      ["🎮", "Games", "4 games, alone or with a friend", "/buI/games"],
      ["🌐", "Play online", "Random player or an invite", "/buI/games"],
      ["🏆", "Leaderboard", "The top players", "/buI/games?view=board"],
    ],
  },
];

// Audio and video calls between two students are here; group calls next.
const CALLS = [
  [
    "👥",
    "Group calls",
    "Talk with your whole class or your project group at the same time, for study sessions and quick meetings.",
    "Coming next",
  ],
  [
    "🏫",
    "Calls with teachers and staff",
    "Call your teacher or the university office right from their chat.",
  ],
];
const LATER = ["☁️ Cloud storage", "✍️ Blogging", "🤖 AI study helper"];

const Justified = ({ children }) => (
  <p
    lang="en"
    className="text-[15px] leading-[23px] text-[#3D4C44] text-justify hyphens-auto"
  >
    {children}
  </p>
);

const AboutUs = () => (
  <div className="mt-2 flex flex-col gap-4">
    {/* The app card */}
    <section
      aria-label="University Instructor"
      className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0F7A47] via-[#13985A] to-[#0A6AA8] p-5 text-white shadow-[0_18px_40px_-20px_rgba(15,122,71,0.7)]"
    >
      <span
        className="absolute -right-10 -top-12 w-44 h-44 rounded-full bg-white/10"
        aria-hidden="true"
      />
      <span
        className="absolute -left-12 bottom-[-70px] w-48 h-48 rounded-full bg-white/10"
        aria-hidden="true"
      />
      {["🎓", "📚", "💬", "🎮"].map((emoji, i) => (
        <span
          key={emoji}
          aria-hidden="true"
          className="absolute text-[22px] ui-float opacity-90"
          style={{
            right: [18, 66, 112, 40][i],
            top: [16, 26, 14, 62][i],
            animationDelay: `${i * 0.6}s`,
          }}
        >
          {emoji}
        </span>
      ))}
      <div className="relative">
        <span className="inline-flex w-[72px] h-[72px] rounded-[22px] bg-white p-2 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.4)]">
          <img src={Logo} className="w-full h-full object-contain" alt="" />
        </span>
        <h2 className="text-[24px] font-bold leading-8 mt-3">
          University Instructor
        </h2>
        <p className="text-[14px] leading-5 text-white/85 pe-20">
          One app for your whole campus life at Bandarban University.
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="text-[12px] font-semibold rounded-full bg-white/15 ring-1 ring-white/25 px-3 py-1">
            Version {VERSION}
          </span>
          <span className="text-[12px] font-semibold rounded-full bg-white/15 ring-1 ring-white/25 px-3 py-1">
            Updated {UPDATED}
          </span>
          <span className="text-[12px] font-semibold rounded-full bg-white/15 ring-1 ring-white/25 px-3 py-1">
            📱 Android app
          </span>
        </div>
      </div>
    </section>

    {/* The story */}
    <section className="ui-card flex flex-col gap-3" aria-label="Our story">
      <h2 className="text-[17px] font-bold flex items-center gap-2">
        <span aria-hidden="true">🌱</span> Our story
      </h2>
      <Justified>
        University Instructor is the all-in-one app for students and teachers.
        Class times, exams, courses, results and teachers are in one place, so
        nobody has to search through many groups and pages to find them.
      </Justified>
      <Justified>
        It is also a friendly place: you can talk with your classmates and your
        class, help each other with blood and tuition, buy and sell books, read
        news for your field, and take a short break with a game. Everything is
        live, so new messages and notices arrive the moment they are sent.
      </Justified>
    </section>

    {/* What is new */}
    <section className="ui-card" aria-label="What's new">
      <h2 className="text-[17px] font-bold flex items-center gap-2">
        <span aria-hidden="true">✨</span> What&apos;s new in {VERSION}
      </h2>
      <ol className="mt-3 flex flex-col">
        {NEWS.map(([emoji, title, text], i) => (
          <li key={title} className="flex gap-3">
            <span className="flex flex-col items-center" aria-hidden="true">
              <span className="w-9 h-9 rounded-full bg-[#F4F7F5] flex items-center justify-center text-[18px]">
                {emoji}
              </span>
              {i < NEWS.length - 1 && (
                <span className="w-0.5 flex-1 bg-[#E3E9E6] my-1" />
              )}
            </span>
            <span className="pb-4 min-w-0">
              <span className="block text-[15px] font-semibold leading-5 mt-1.5">
                {title}
              </span>
              <span
                className="block text-[13px] leading-[19px] ui-muted text-justify hyphens-auto"
                lang="en"
              >
                {text}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>

    {/* Every feature */}
    <h2 className="text-[18px] font-bold px-1 mt-1">Everything in the app</h2>
    {FEATURES.map(({ group, color, items }) => (
      <section
        key={group}
        aria-label={group}
        className={`rounded-[24px] bg-gradient-to-br ${color} p-3`}
      >
        <h3 className="text-[13px] font-bold uppercase tracking-wide text-[#2B3A33] px-1.5 mb-2">
          {group}
        </h3>
        <ul className="grid grid-cols-2 gap-2">
          {items.map(([emoji, name, text, to]) => (
            <li key={name}>
              <Link
                to={to}
                className="h-full bg-white rounded-2xl p-3 flex flex-col gap-1 shadow-[0_1px_2px_rgba(19,32,26,0.06)] active:scale-[0.97] duration-150"
              >
                <span className="flex items-center justify-between">
                  <span className="text-[22px] leading-none" aria-hidden="true">
                    {emoji}
                  </span>
                  <LuChevronRight
                    size={16}
                    className="text-[#9DB0A6]"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-[14px] font-semibold leading-5 text-[#13201A] mt-1">
                  {name}
                </span>
                <span className="text-[12px] leading-4 text-[#5B6B63]">
                  {text}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ))}

    {/* Who made it */}
    <h2 className="text-[18px] font-bold px-1 mt-1">Made by</h2>
    <div className="ui-card flex gap-4 items-center">
      <img
        src={Leader}
        alt="Talimul Islam"
        className="w-20 h-20 rounded-2xl object-cover shrink-0 ring-4 ring-[#E7F8EF]"
      />
      <div className="min-w-0 text-[14px] text-[#3D4C44] flex flex-col gap-0.5">
        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#00703B]">
          Developer
        </p>
        <p className="text-[17px] font-semibold text-[#13201A]">
          Talimul Islam
        </p>
        <p className="flex items-center gap-1.5">
          <LuGraduationCap size={15} aria-hidden="true" /> BS in CSE (5th Batch)
        </p>
        <p className="flex items-center gap-1.5">
          <LuLandmark size={15} aria-hidden="true" /> Bandarban University
        </p>
        <p className="flex items-center gap-1.5 min-w-0">
          <LuMail size={15} className="shrink-0" aria-hidden="true" />
          <a
            href="mailto:islamtalimul0@gmail.com"
            className="truncate font-medium text-[#00703B]"
          >
            islamtalimul0@gmail.com
          </a>
        </p>
      </div>
    </div>

    {/* Later */}
    <section className="ui-card" aria-label="Coming later">
      <h2 className="text-[17px] font-bold flex items-center gap-2">
        <span aria-hidden="true">🚀</span> Coming later
      </h2>
      <ul className="mt-3 flex flex-col gap-2.5">
        {CALLS.map(([emoji, title, text, badge]) => (
          <li
            key={title}
            className={`flex gap-3 rounded-2xl p-3 ${
              badge
                ? "bg-gradient-to-br from-[#E7F8EF] to-[#F6FBF8] shadow-[inset_0_0_0_2px_#BFE3CF]"
                : "bg-[#F4F7F5]"
            }`}
          >
            <span
              className="w-11 h-11 shrink-0 rounded-2xl bg-white flex items-center justify-center text-[22px] leading-none"
              aria-hidden="true"
            >
              {emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-semibold leading-5">
                  {title}
                </span>
                {badge && (
                  <span className="text-[11px] font-bold text-white bg-[#0F7A47] rounded-full px-2 py-0.5">
                    {badge}
                  </span>
                )}
              </span>
              <span
                lang="en"
                className="block text-[13px] leading-[19px] text-[#4F5F57] mt-0.5 text-justify hyphens-auto"
              >
                {text}
              </span>
            </span>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2 mt-3">
        {LATER.map((name) => (
          <li
            key={name}
            className="text-[13px] font-semibold text-[#5B3FB0] bg-[#F1ECFF] rounded-full px-3 py-1.5"
          >
            {name}
          </li>
        ))}
      </ul>
      <p className="text-[13px] ui-muted mt-4">
        Have an idea?{" "}
        <Link to="/buI/contact" className="font-semibold text-[#00703B]">
          Tell us
        </Link>
        .
      </p>
    </section>

    <p className="text-center text-[12px] ui-muted pb-2">
      Made with 💚 in Bandarban
    </p>
  </div>
);

export default AboutUs;
