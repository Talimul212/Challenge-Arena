/* eslint-disable react/prop-types */
// The logo at the top of the login and register pages.
const AuthLogo = ({ src, size = 160 }) => (
  <div className="flex justify-center">
    <div
      className="rounded-[40px] bg-[#F4F7F5] flex items-center justify-center"
      style={{ width: size + 8, height: size + 8 }}
    >
      <img
        src={src}
        alt="University Instructor"
        className="rounded-[36px]"
        style={{ width: size, height: size }}
      />
    </div>
  </div>
);

export default AuthLogo;
