import {
  isRouteErrorResponse,
  useLocation,
  useRouteError,
} from "react-router-dom";
import LostCard from "../../Components/Common/LostCard";

// A file of the old version is gone after an update.
const OLD_FILE =
  /dynamically imported module|Importing a module script failed|Loading chunk/i;

// Shown when no page has this address, or when a page broke.
const ErrorPage = () => {
  const error = useRouteError();
  const { pathname } = useLocation();
  const message = error?.message || error?.statusText || String(error ?? "");
  const kind =
    isRouteErrorResponse(error) && error.status === 404
      ? "missing"
      : OLD_FILE.test(message)
        ? "update"
        : "crash";

  return (
    <main className="relative isolate grid min-h-screen place-items-center p-5 text-slate-900">
      {/* The same green frame with soft dots as the dashboard. */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-br from-[#5FC074] via-[#3EA567] to-[#1F7A55]"
      >
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.22)_1px,transparent_1.2px)] bg-[length:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      </div>
      <LostCard
        kind={kind}
        path={pathname}
        details={kind === "crash" ? message : ""}
      />
    </main>
  );
};

export default ErrorPage;
