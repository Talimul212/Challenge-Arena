/* eslint-disable react/prop-types */
// The happy card at the top of a page: a small label, a title, one line of
// help, a floating emoji, and room for counts or buttons under it.
// The same card on every page makes the app feel like one app.
const THEMES = {
  green: ["from-[#E7F8EF] via-[#F1FBF5] to-[#FFF6E5]", "text-[#00703B]"],
  blue: ["from-[#E8F5FF] via-[#F1FBF5] to-[#FFF6E5]", "text-[#0A6AA8]"],
  violet: ["from-[#F1ECFF] via-[#F6F2FF] to-[#E7F8EF]", "text-[#5B3FB0]"],
  amber: ["from-[#FFF1DB] via-[#FFF8EC] to-[#E7F8EF]", "text-[#9A5B00]"],
  pink: ["from-[#FDECF4] via-[#FFF5F9] to-[#F1ECFF]", "text-[#B4236C]"],
};

const PageHero = ({
  name,
  label,
  title,
  text,
  emoji,
  theme = "green",
  children,
}) => {
  const [background, ink] = THEMES[theme] || THEMES.green;
  return (
    <section
      aria-label={name || label}
      className={`relative overflow-hidden rounded-[24px] p-4 bg-gradient-to-br ${background}`}
    >
      {emoji && (
        <span
          className="absolute right-3 top-3 text-[42px] leading-none -rotate-6 ui-float"
          aria-hidden="true"
        >
          {emoji}
        </span>
      )}
      {label && <p className={`text-[13px] font-semibold ${ink}`}>{label}</p>}
      <h2 className="text-[20px] font-bold leading-7 text-[#13201A] pe-14">
        {title}
      </h2>
      {text && (
        <p className="text-[13px] leading-[19px] text-[#4F5F57] mt-1 pe-4">
          {text}
        </p>
      )}
      {children}
    </section>
  );
};

// A small white count inside the card, like "📘 Theory 4".
export const HeroStat = ({ children }) => (
  <span className="inline-flex items-center gap-1 h-8 px-3 rounded-full bg-white/85 text-[13px] font-semibold text-[#2B3A33] shadow-[0_0_0_1px_rgba(19,32,26,0.05)]">
    {children}
  </span>
);

export default PageHero;
