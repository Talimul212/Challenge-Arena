/* eslint-disable react/prop-types */
/* eslint-disable react-refresh/only-export-components */
import CategorySlider from "./CategorySlider";

export const AD_CATEGORIES = [
  "Books",
  "Phones",
  "Education",
  "Electiones",
  "Apartment",
  "Others",
];

const FilterSlider = ({ selected, onSelect }) => {
  return (
    <div className=" mx-auto  w-[94%] mt-1">
      <CategorySlider
        categories={AD_CATEGORIES}
        selected={selected}
        onSelect={onSelect}
      />
    </div>
  );
};

export default FilterSlider;
