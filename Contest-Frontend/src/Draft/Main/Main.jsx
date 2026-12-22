import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import NavBar from "../../Components/NavBar/Navbar/NavBar";
import Footer from "../../Components/Footer/Footer";
import BottomBar from "../../Components/BottomBar/BottomBar";
import styled from "styled-components";
import { useRealtime } from "../../hooks/useRealtime";

const Main = () => {
  useRealtime();
  const location = useLocation();
  const path = location.pathname.split("/")[1];
  const excludeRoute = [
    "login",
    "register",
    "adsForm",
    "booksDetalis",
    "profile",
    "chatBox",
  ];
  return (
    <div>
      {!excludeRoute.includes(path) && <NavBar />}
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>

      {/* room for the floating bottom bar */}
      {!excludeRoute.includes(path) && (
        <div className="h-6" aria-hidden="true" />
      )}
      {!excludeRoute.includes(path) && (
        <MobileBar>
          <BottomBar />
        </MobileBar>
      )}
      {!excludeRoute.includes(path) && <Footer />}
    </div>
  );
};

export default Main;
const MobileBar = styled.div`
  display: none;
  @media (max-width: 768px) {
    display: block;
    cursor: pointer;
  }
`;
