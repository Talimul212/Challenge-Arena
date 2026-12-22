import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { imageUrl } from "../../../helpers/imageUrl";
import { images } from "../../SixCard/Components/gellary/photos";
import ScrollRow from "../../../Components/Common/ScrollRow";

const TILT = [-3, 2, -2, 3, -1];

// A row of photos like little polaroids. Tapping one opens the gallery.
const CampusMoments = () => {
  // New photos from the dashboard, if the gallery was opened before.
  const added = useSelector((state) => state?.campus?.lists?.gallery?.data);
  const photos = [
    ...(added || []).map((item) => ({
      image: imageUrl(item.photoURL),
      text: item.description,
    })),
    ...images,
  ].slice(0, 8);

  return (
    <section className="flex flex-col gap-2" aria-label="Campus moments">
      <div className="flex items-center justify-between mx-1">
        <h2 className="text-base font-bold">📸 Campus moments</h2>
        <Link to="/buI/gellary" className="ui-link text-[13px] py-1">
          See all
        </Link>
      </div>
      <ScrollRow className="gap-3 px-5 pt-2 pb-3">
        {photos.map((photo, index) => (
          <Link
            key={photo.image}
            to="/buI/gellary"
            className="shrink-0 w-[132px] bg-white rounded-xl p-1.5 pb-2 shadow-[0_4px_14px_rgba(19,32,26,0.12)]"
            style={{ transform: `rotate(${TILT[index % TILT.length]}deg)` }}
          >
            <img
              src={photo.image}
              alt={photo.text || "Campus photo"}
              loading="lazy"
              className="w-full h-[104px] object-cover rounded-lg bg-[#E3E9E6]"
            />
            <p className="text-[12px] font-medium leading-4 mt-1.5 px-0.5 truncate">
              {photo.text || "Campus life"}
            </p>
          </Link>
        ))}
      </ScrollRow>
    </section>
  );
};

export default CampusMoments;
