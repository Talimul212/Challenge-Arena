import G1 from "../../../../assets/gallery/1st.jpg";
import G2 from "../../../../assets/gallery/2ndAnd3th.jpg";
import G3 from "../../../../assets/gallery/4thand5thT0.jpg";
import G4 from "../../../../assets/gallery/4thand5thT1.jpg";
import G5 from "../../../../assets/gallery/4thand5thT2.jpg";
import G7 from "../../../../assets/gallery/4thand5thT3.jpg";
import G8 from "../../../../assets/gallery/Bu.jpg";
import G9 from "../../../../assets/gallery/Department_Tour.jpg";
import G10 from "../../../../assets/gallery/DepartmentParty.jpg";
import G11 from "../../../../assets/gallery/FootballTeam.jpg";
import G12 from "../../../../assets/gallery/TeamCSE.jpg";
import { useState } from "react";
import GFilterSilder from "../../../../Components/Slider/GFilterSilder";
import { useList } from "../../../../hooks/useList";
import { imageUrl } from "../../../../helpers/imageUrl";

// The photos that come with the app. New ones are added in the dashboard.
const text =
  "Probably last Picnic of University life.❤️ Computer Science and Engineering Department";
const images = [
  { image: G8, category: "BU day" },
  { image: G1, category: "Tours" },
  { image: G2, category: "Tours" },
  { image: G3, category: "Tours" },
  { image: G4, category: "Tours" },
  { image: G5, category: "Tours" },
  { image: G7, category: "Tours" },
  { image: G9, category: "Tours" },
  { image: G10, category: "Partys" },
  { image: G11, category: "Others" },
  { image: G12, category: "Contest" },
];

const Gellary = () => {
  const { items } = useList("gallery");
  const [category, setCategory] = useState("");
  const photos = [
    ...(items || []).map((item) => ({
      image: imageUrl(item.photoURL),
      category: item.category,
      text: item.description,
    })),
    ...images.map((item) => ({ ...item, text })),
  ].filter((item) => !category || item.category === category);
  return (
    <div className="pb-12">
      <GFilterSilder selected={category} onSelect={setCategory} />
      <div className="">
        {photos.map((photo) => (
          <div className="mb-5" key={photo.image}>
            <div className="card w-auto bg-base-100 shadow rounded">
              <figure>
                <img
                  src={photo.image}
                  className="  rounded"
                  alt={photo.category}
                  loading="lazy"
                />
              </figure>
              <div className="card-body p-3">
                <p>{photo.text}</p>
              </div>
            </div>
          </div>
        ))}
        {!photos.length && (
          <p className="text-center text-gray-400 py-10">No photos yet</p>
        )}
      </div>
    </div>
  );
};

export default Gellary;
