/* eslint-disable react/prop-types */
import { useState } from "react";
import { vercel } from "../../helpers/api";

// The student's photo, or the first letter of the name when there is none.
const StudentAvatar = ({ student, className = "h-8 w-8 text-xs" }) => {
  const [broken, setBroken] = useState(false);
  const file = student?.photoURL?.filename;
  if (!file || broken) {
    return (
      <span
        className={`grid shrink-0 place-items-center rounded-full bg-[#E7F8EF] font-bold text-[#0F7A47] ${className}`}
      >
        {student?.name?.charAt(0)?.toUpperCase() || "?"}
      </span>
    );
  }
  return (
    <img
      className={`shrink-0 rounded-full object-cover ${className}`}
      src={`${vercel}/images/${file}`}
      alt=""
      onError={() => setBroken(true)}
    />
  );
};

export default StudentAvatar;
