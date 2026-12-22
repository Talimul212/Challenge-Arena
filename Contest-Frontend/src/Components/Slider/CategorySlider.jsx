/* eslint-disable react/prop-types */
import ScrollRow from "../Common/ScrollRow";

// A row of categories that scrolls sideways, with "All" first.
// A second tap on the same one shows everything again.
// look: { name: [emoji, label] }, counts: { name: number } (both optional)
const CategorySlider = ({ categories, selected, onSelect, look, counts }) => {
  const chip = (isOn) =>
    `shrink-0 h-10 px-4 rounded-full text-[14px] font-semibold border duration-150 flex items-center gap-1.5 ${
      isOn
        ? "bg-[#0F7A47] border-[#0F7A47] text-white"
        : "bg-white border-[#E3E9E6] text-[#13201A]"
    }`;
  return (
    <ScrollRow
      className="gap-2 px-4 py-1"
      rowProps={{ role: "group", "aria-label": "Categories" }}
    >
      <button
        type="button"
        aria-pressed={!selected}
        onClick={() => onSelect("")}
        className={chip(!selected)}
      >
        ✨ All
      </button>
      {categories.map((name) => {
        const [emoji, label] = look?.[name] || ["", name];
        return (
          <button
            key={name}
            type="button"
            aria-pressed={selected === name}
            onClick={() => onSelect(selected === name ? "" : name)}
            className={chip(selected === name)}
          >
            {emoji && <span aria-hidden="true">{emoji}</span>}
            {label}
            {counts?.[name] > 0 && (
              <span
                className={`text-[12px] ${selected === name ? "text-white/80" : "ui-muted"}`}
              >
                {counts[name]}
              </span>
            )}
          </button>
        );
      })}
    </ScrollRow>
  );
};

export default CategorySlider;
