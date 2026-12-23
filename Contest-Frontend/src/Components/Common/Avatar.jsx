/* eslint-disable react/prop-types */
import boy from "../../assets/avater/boy.webp";
import girl from "../../assets/avater/girl.svg";
import { vercel } from "../../helpers/api";

// The photo of a student, or a drawn face when there is no photo.
const Avatar = ({ person, className }) => {
  const face = /^female$/i.test(person?.gender || "") ? girl : boy;
  const filename = person?.photoURL?.filename;
  return (
    <div className="avatar">
      <div className={className}>
        <img
          src={filename ? `${vercel}/images/${filename}` : face}
          onError={(e) => {
            if (!e.currentTarget.src.endsWith(face)) e.currentTarget.src = face;
          }}
          alt="Avatar"
        />
      </div>
    </div>
  );
};

export default Avatar;
