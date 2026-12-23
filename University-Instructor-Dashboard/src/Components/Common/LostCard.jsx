/* eslint-disable react/prop-types */
import { Link, useNavigate } from "react-router-dom";
import {
  LuAlertTriangle,
  LuArrowLeft,
  LuCompass,
  LuLayoutDashboard,
  LuRefreshCw,
  LuRotateCcw,
} from "react-icons/lu";
import campus from "../../assets/bu-hills-bg.webp";
import { CARD } from "../../helpers/students";
import { BTN_DARK, BTN_LIGHT } from "../../helpers/ui";

const KINDS = {
  missing: {
    title: "Page not found",
    note: "This page isn't here. It may have moved, or the link has a typo.",
    Icon: LuCompass,
  },
  crash: {
    title: "Something went wrong",
    note: "This page hit a problem. Try again. If it keeps happening, tell the admin what you clicked.",
    Icon: LuAlertTriangle,
  },
  update: {
    title: "A new version is ready",
    note: "The dashboard was updated while it was open. Reload to get the new version.",
    Icon: LuRefreshCw,
  },
};

// What a person sees when a page is missing or broke.
// kind: missing, crash or update. links: [{ route, title, Icon }]
const LostCard = ({ kind = "missing", path, details, links = [] }) => {
  const navigate = useNavigate();
  const { title, note, Icon } = KINDS[kind] || KINDS.crash;
  const isMissing = kind === "missing";
  // A link opened in a new tab has no page to go back to.
  const goBack = () =>
    window.history.length > 1 ? navigate(-1) : navigate("/");

  return (
    <section
      aria-labelledby="h-lost"
      className={`${CARD} relative w-full max-w-xl overflow-hidden px-6 py-10 text-center sm:px-10`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#9BE15D]/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#00bf63]/15 blur-3xl"
      />

      <div className="relative">
        {isMissing ? (
          <p
            aria-hidden="true"
            style={{ backgroundImage: `url(${campus})` }}
            className="select-none bg-[#0F7A47] bg-[length:260%] bg-[position:50%_75%] bg-clip-text text-[112px] font-extrabold leading-none tracking-tighter text-transparent drop-shadow-[0_10px_18px_rgba(11,31,20,0.25)] sm:text-[150px]"
          >
            404
          </p>
        ) : (
          <span
            aria-hidden="true"
            className={`mx-auto grid h-20 w-20 place-items-center rounded-[26px] ring-8 ${
              kind === "update"
                ? "bg-[#E3F6EB] text-[#0F7A47] ring-[#E3F6EB]/50"
                : "bg-amber-50 text-amber-700 ring-amber-50/60"
            }`}
          >
            <Icon size={34} />
          </span>
        )}

        <h1
          id="h-lost"
          className="mt-4 flex items-center justify-center gap-2 text-2xl font-bold tracking-tight text-[#0B1F14]"
        >
          {isMissing && (
            <LuCompass
              size={22}
              aria-hidden="true"
              className="text-[#0F7A47]"
            />
          )}
          {title}
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-slate-600">{note}</p>
        {isMissing && path && (
          <p className="mx-auto mt-4 w-fit max-w-full break-all rounded-full bg-slate-50 px-3 py-1 font-mono text-xs text-slate-600 ring-1 ring-slate-200">
            {path}
          </p>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {isMissing ? (
            <>
              <button type="button" onClick={goBack} className={BTN_LIGHT}>
                <LuArrowLeft size={16} aria-hidden="true" />
                Go back
              </button>
              <Link to="/" className={BTN_DARK}>
                <LuLayoutDashboard size={16} aria-hidden="true" />
                Go to the start page
              </Link>
            </>
          ) : (
            <>
              {/* A full load, so a broken page can't break the next one. */}
              <a href="/" className={BTN_LIGHT}>
                <LuLayoutDashboard size={16} aria-hidden="true" />
                Go to the start page
              </a>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className={BTN_DARK}
              >
                <LuRotateCcw size={16} aria-hidden="true" />
                {kind === "update" ? "Reload" : "Try again"}
              </button>
            </>
          )}
        </div>

        {links.length > 0 && (
          <nav aria-label="Pages you can open" className="mt-8">
            <p className="text-xs font-semibold text-slate-500">
              Or open one of these
            </p>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">
              {links.map(({ route, title: name, Icon: PageIcon }) => (
                <li key={route}>
                  <Link
                    to={route}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F6F4] px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200/70 transition hover:bg-white hover:text-[#17603D] hover:ring-[#2E9E5B]/40"
                  >
                    {PageIcon && (
                      <PageIcon
                        size={13}
                        aria-hidden="true"
                        className="text-[#0F7A47]"
                      />
                    )}
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {details && (
          <details className="mt-8 text-left">
            <summary className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-700">
              Error details
            </summary>
            <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-2xl bg-slate-900/90 p-3 text-[11px] text-slate-100">
              {details}
            </pre>
          </details>
        )}
      </div>
    </section>
  );
};

export default LostCard;
