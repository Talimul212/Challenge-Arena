/* eslint-disable react/prop-types */
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

// Open without login: the app stores need a privacy policy link for everybody.
const PUBLIC_PAGES = ["/buI/privacyPolicy", "/buI/termsConditions"];

const PrivateRoute = ({ children }) => {
  const location = useLocation();
  const { currentUser, isLoading } = useSelector((state) => state?.auth);

  if (PUBLIC_PAGES.includes(location.pathname)) {
    return children;
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center mt-6">
        waiting.........
      </div>
    );
  }

  // Every student has an ID; the email is optional.
  if (currentUser?.studentId || currentUser?.accessToken) {
    return children;
  }

  return <Navigate to="/login" state={{ from: location }} replace></Navigate>;
};

export default PrivateRoute;
