import { useSelector } from "react-redux";
import { Link, Navigate, useLocation } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import ProfileForm from "../../Components/Form/ProfileForm";

const UserProfile = () => {
  const { state } = useLocation();
  const { currentUser } = useSelector((state) => state?.auth);

  // New students fill in the register page first.
  if (!currentUser && !state?.formData) {
    return <Navigate to="/register" replace />;
  }

  return (
    <div className="max-w-xl mx-auto px-4">
      <header className="h-16 -mx-2 flex items-center gap-1.5">
        <Link
          to={currentUser ? "/" : "/register"}
          aria-label="Back"
          className="w-11 h-11 rounded-[14px] flex items-center justify-center text-[#13201A]"
        >
          <LuArrowLeft size={24} aria-hidden="true" />
        </Link>
        <h1 className="text-lg font-bold">
          {currentUser ? "Edit profile" : "Your study details"}
        </h1>
      </header>
      <ProfileForm state={state?.formData} />
    </div>
  );
};

export default UserProfile;
