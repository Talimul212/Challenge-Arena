import { Link } from "react-router-dom";

// Links in the top bar on wide screens.
const LINKS = [
  ["/", "Profile"],
  ["/buI/messages", "message"],
  ["/buI/classes", "classes"],
  ["/buI/about", "About"],
];

const DesktopBar = () => (
  <ul className="hidden min-[769px]:flex items-center list-none">
    {LINKS.map(([to, label]) => (
      <li key={to} className="mx-[10px]">
        <Link to={to} className="no-underline text-black">
          {label}
        </Link>
      </li>
    ))}
  </ul>
);

export default DesktopBar;
