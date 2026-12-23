/* eslint-disable react/prop-types */
// The look of the login and register pages: the campus photo with a green
// veil on top, and a white sheet with the form below. The page fits the
// screen; on a very small screen it can still move, but shows no bar.
// isLong: a longer form, so the greeting and chips hide sooner.
import logo from "../../assets/logo/BU.png";
import campus from "../../assets/bu-hills-bg.webp";

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "☀️ Good morning";
  if (hour < 18) return "🌤️ Good afternoon";
  return "🌙 Good evening";
};

const CHIPS = ["📚 Classes", "📝 Exams", "💬 Chat", "🩸 Blood bank"];

const AuthFrame = ({ title, note, children, footer, isLong = false }) => (
  <main className="relative isolate flex h-[100dvh] flex-col overflow-y-auto overflow-x-hidden bg-[#0F5534] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
    <div
      aria-hidden="true"
      className="absolute inset-x-0 top-0 -z-10 h-[62%] overflow-hidden"
    >
      <img
        src={campus}
        alt=""
        className="h-full w-full scale-105 object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B3B24]/75 via-[#0F5534]/65 to-[#0F5534]" />
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.18)_1px,transparent_1.2px)] bg-[length:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />
    </div>

    <header className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 pb-7 pt-[calc(env(safe-area-inset-top)+24px)] text-white">
      <div className="flex items-center gap-3">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-[20px] bg-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.45)] [@media(max-height:680px)]:h-12 [@media(max-height:680px)]:w-12">
          <img
            src={logo}
            alt=""
            className="h-10 w-10 rounded-xl object-contain [@media(max-height:680px)]:h-9 [@media(max-height:680px)]:w-9"
          />
        </span>
        <div className="min-w-0">
          <p className="text-[17px] font-bold leading-6">
            University Instructor
          </p>
          <p className="text-[13px] text-white/75">
            Your campus in your pocket 🎒
          </p>
        </div>
      </div>
      <p
        className={`mt-6 text-[15px] font-semibold text-[#BFF0CF] ${
          isLong ? "[@media(max-height:900px)]:hidden" : ""
        } [@media(max-height:680px)]:hidden`}
      >
        {greeting()}
      </p>
      <ul
        aria-label="In the app"
        className={`mt-3 flex flex-wrap gap-2 ${
          isLong ? "hidden" : "[@media(max-height:740px)]:hidden"
        }`}
      >
        {CHIPS.map((chip) => (
          <li
            key={chip}
            className="rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-semibold ring-1 ring-white/20 backdrop-blur-sm"
          >
            {chip}
          </li>
        ))}
      </ul>
    </header>

    <section className="mx-auto w-full max-w-md rounded-t-[32px] bg-white px-6 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-3 shadow-[0_-20px_50px_-20px_rgba(0,0,0,0.35)] md:mb-8 md:rounded-[32px] md:pb-7">
      <span
        aria-hidden="true"
        className="mx-auto mb-4 block h-1.5 w-10 rounded-full bg-[#D5DED9] md:invisible"
      />
      <h1 className="text-[26px] font-bold leading-tight tracking-tight text-[#13201A]">
        {title}
      </h1>
      {note && <p className="mt-1 text-[15px] ui-muted">{note}</p>}
      <div className="mt-5">{children}</div>
      {footer && (
        <p className="mt-5 text-center text-[15px] ui-muted">{footer}</p>
      )}
    </section>
  </main>
);

export default AuthFrame;
