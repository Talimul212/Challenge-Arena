/* eslint-disable react/prop-types */
import CategorySlider from "./CategorySlider";

const GALLERY_CATEGORIES = [
  "Tours",
  "Partys",
  "Contest",
  "BU day",
  "Seminer",
  "Exhibition",
  "Others",
];

const GFilterSilder = ({ selected, onSelect }) => {
  return (
    <div className="mt-1 mb-4">
      <CategorySlider
        categories={GALLERY_CATEGORIES}
        selected={selected}
        onSelect={onSelect}
      />
    </div>
  );
};

export default GFilterSilder;
