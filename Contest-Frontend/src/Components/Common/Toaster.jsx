/* eslint-disable react/prop-types */
import { ToastContainer, cssTransition } from "react-toastify";
import { LuAlertTriangle, LuCheck, LuInfo, LuX } from "react-icons/lu";

// The pop-ups of the student app: white cards with a round coloured icon, a
// coloured edge and a thin bar that shows how long they stay. The look is in
// index.css (".ui-toaster").
const ICONS = {
  success: LuCheck,
  error: LuX,
  info: LuInfo,
  warning: LuAlertTriangle,
};

// Plain pop-ups (toast("...")) have no icon: their text starts with an emoji.
const ToastIcon = ({ type }) => {
  const Shape = ICONS[type];
  return Shape ? (
    <Shape size={17} strokeWidth={2.6} aria-hidden="true" />
  ) : null;
};

const Glide = cssTransition({
  enter: "ui-toast-in",
  exit: "ui-toast-out",
  collapseDuration: 220,
});

const Toaster = () => (
  <ToastContainer
    className="ui-toaster"
    position="top-center"
    autoClose={2600}
    newestOnTop
    limit={3}
    transition={Glide}
    icon={ToastIcon}
  />
);

export default Toaster;
