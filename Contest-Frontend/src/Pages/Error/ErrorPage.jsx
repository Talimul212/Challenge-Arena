import { Link } from "react-router-dom";
import { LuCompass } from "react-icons/lu";

const ErrorPage = () => (
  <main className="min-h-screen bg-[#F4F7F5] flex items-center justify-center px-6">
    <div className="ui-card w-full max-w-sm flex flex-col items-center text-center !p-8">
      <span className="w-16 h-16 rounded-2xl bg-[#E7F8EF] text-[#00703B] flex items-center justify-center">
        <LuCompass size={32} aria-hidden="true" />
      </span>
      <p className="text-[40px] font-bold mt-4 leading-none">404</p>
      <h1 className="text-[18px] font-semibold mt-2">Page not found</h1>
      <p className="text-[15px] ui-muted mt-1">
        This page does not exist or was moved.
      </p>
      <Link to="/" className="ui-btn w-full mt-6">
        Go to Home
      </Link>
    </div>
  </main>
);

export default ErrorPage;
