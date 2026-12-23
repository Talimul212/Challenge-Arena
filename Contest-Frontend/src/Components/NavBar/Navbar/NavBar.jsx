import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LuBell, LuMenu, LuPlus } from "react-icons/lu";
import logo from "../../../assets/logo/BU.png";
import Drawer from "../Drawer/Drawer";
import DesktopBar from "../DesktopBar";
import TitlePath from "../TitlePath/TitlePath";
import OptionsMenu from "../OptionsMenu";
import { logOut } from "../../../features/auth/service";
import { useOnlyOneMenu } from "../../../hooks/useOnlyOneMenu";
import { useUnread } from "../../../hooks/useNotifications";
import TutorsModal from "../../Modal/TutorsModal";
// The forms are downloaded the first time "+" is used, so the app starts faster.
const TuitonForm = lazy(() => import("../../Form/TuitonForm"));
const PostForm = lazy(() => import("../../Form/PostForm"));

const iconButton =
  "w-11 h-11 rounded-[14px] flex items-center justify-center text-[#13201A] shrink-0";

const Navbar = () => {
  const { currentUser } = useSelector((state) => state?.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname: path } = useLocation();
  const menuRef = useRef(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // the side menu
  const [isFormOpen, setIsFormOpen] = useState(false); // new post or tuition
  // Once a form was opened it stays loaded (and keeps its closing animation).
  const wasOpenedRef = useRef(false);
  if (isFormOpen) wasOpenedRef.current = true;
  const [startKind, setStartKind] = useState("tutor"); // tuition type to start with
  const canAdd = path === "/buI/tuition" || path === "/buI/newsfeed";
  useEffect(() => {
    if (!canAdd) return undefined;
    const open = (e) => {
      setStartKind(e.detail?.kind || "tutor");
      setIsFormOpen(true);
    };
    window.addEventListener("ui:new-post", open);
    return () => window.removeEventListener("ui:new-post", open);
  }, [canAdd]);
  const closeDrawer = useCallback(() => setMobileMenuOpen(false), []);
  useOnlyOneMenu("drawer", mobileMenuOpen, closeDrawer);
  const unread = useUnread();

  const logOutNow = () => logOut(dispatch, () => navigate("/login"));

  return (
    <nav>
      <div className="max-w-[1200px] mx-auto h-16 px-3 flex items-center gap-1">
        <Link to="/" className="hidden md:flex items-center shrink-0">
          <img src={logo} alt="University Instructor" className="w-14 h-14" />
        </Link>
        <DesktopBar />
        <button
          type="button"
          aria-label="Open menu"
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`${iconButton} md:hidden`}
        >
          <LuMenu size={24} aria-hidden="true" />
        </button>
        <Drawer
          CloseMobileMenu={closeDrawer}
          menuRef={menuRef}
          mobileMenuOpen={mobileMenuOpen}
          currentUser={currentUser}
          onLogout={logOutNow}
        />
        <div className="flex-1 min-w-0 px-1">
          <TitlePath />
        </div>

        {canAdd && (
          <button
            type="button"
            aria-label={
              path === "/buI/newsfeed" ? "New post" : "New tuition post"
            }
            onClick={() => {
              setStartKind("tutor");
              setIsFormOpen(true);
            }}
            className={`${iconButton} bg-[#E7F8EF] !text-[#00703B]`}
          >
            <LuPlus size={24} aria-hidden="true" />
          </button>
        )}
        {currentUser && path !== "/buI/notifications" && (
          <Link
            to="/buI/notifications"
            aria-label={
              unread ? `Notifications, ${unread} new` : "Notifications"
            }
            className={`${iconButton} relative ${path === "/" ? "bg-white" : ""}`}
          >
            <LuBell
              key={unread}
              size={22}
              aria-hidden="true"
              className={unread ? "ui-ring" : ""}
            />
            {!!unread && (
              <span
                className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D92D20] text-white text-[11px] font-bold leading-[18px] text-center ring-2 ring-[#F4F7F5] ui-pop"
                aria-hidden="true"
              >
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </Link>
        )}
        <OptionsMenu
          currentUser={currentUser}
          onLogout={logOutNow}
          buttonClass={iconButton}
        />
      </div>
      <TutorsModal
        handleClose={() => setIsFormOpen(false)}
        isOpen={isFormOpen}
        title={path === "/buI/newsfeed" ? "New post" : "New tuition post"}
      >
        {wasOpenedRef.current && (
          <Suspense
            fallback={
              <p role="status" className="py-10 text-center ui-muted">
                Loading...
              </p>
            }
          >
            {path === "/buI/newsfeed" ? (
              <PostForm onDone={() => setIsFormOpen(false)} />
            ) : (
              <TuitonForm
                key={startKind}
                startKind={startKind}
                onDone={() => setIsFormOpen(false)}
              />
            )}
          </Suspense>
        )}
      </TutorsModal>
    </nav>
  );
};

export default Navbar;
