/* eslint-disable react/prop-types */
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "./FilterSlider.css";

// A row of categories. A second tap on the same one shows everything again.
const CategorySlider = ({ categories, selected, onSelect }) => (
  <Swiper slidesPerView={4} spaceBetween={10} modules={[]} className="mySwiper">
    {categories.map((name) => (
      <SwiperSlide key={name}>
        <kbd
          onClick={() => onSelect(selected === name ? "" : name)}
          className={`cursor-pointer hover:bg-[#00bf63] hover:text-white w-full kbd kbd-sm rounded ${
            selected === name
              ? "bg-[#00bf63] text-white"
              : "bg-white text-[#00bf63]"
          }`}
        >
          {name}
        </kbd>
      </SwiperSlide>
    ))}
  </Swiper>
);

export default CategorySlider;
