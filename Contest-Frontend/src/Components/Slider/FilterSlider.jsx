/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import CategorySlider from "./CategorySlider";

// The saved names. "Electiones" is an old spelling kept in the database.
export const AD_CATEGORIES = [
  "Books",
  "Phones",
  "Education",
  "Electiones",
  "Apartment",
  "Others",
];
// What people see for each category.
export const AD_LOOK = {
  Books: ["📚", "Books"],
  Phones: ["📱", "Phones"],
  Education: ["🎓", "Education"],
  Electiones: ["🔌", "Electronics"],
  Apartment: ["🏠", "Apartment"],
  Others: ["🧺", "Others"],
};
export const categoryName = (category) => AD_LOOK[category]?.[1] || category;

const FilterSlider = ({ selected, onSelect, counts }) => (
  <CategorySlider
    categories={AD_CATEGORIES}
    selected={selected}
    onSelect={onSelect}
    look={AD_LOOK}
    counts={counts}
  />
);

export default FilterSlider;
