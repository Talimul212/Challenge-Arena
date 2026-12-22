import { useState } from "react";
import { LuImage } from "react-icons/lu";
import EmptyState from "../../../../Components/Common/EmptyState";
import PhotoViewer from "../../../../Components/Common/PhotoViewer";
import { useList } from "../../../../hooks/useList";
import { imageUrl } from "../../../../helpers/imageUrl";
import { images, look } from "./photos";
import ScrollRow from "../../../../Components/Common/ScrollRow";

// A collage of 3 columns: a big photo, then small ones, again and again.
// Near the end, a photo grows so that no hole is left.
const BIG = "col-span-2 row-span-2";
const shapeOf = (index, total) => {
  const spot = index % 9;
  const after = total - 1 - index; // photos after this one
  if (spot === 0) return after >= 2 ? BIG : after ? "col-span-2" : "col-span-3";
  if (spot === 7) return after >= 1 ? BIG : "col-span-2";
  if (!after && (spot === 3 || spot === 6)) return "col-span-3";
  if (!after && spot === 4) return "col-span-2";
  return "";
};

const Gellary = () => {
  const { items } = useList("gallery");
  const [category, setCategory] = useState("");
  const [open, setOpen] = useState(null); // index of the photo on full screen

  const all = [
    ...(items || []).map((item) => ({
      image: imageUrl(item.photoURL),
      category: item.category,
      text: item.description,
    })),
    ...images,
  ].map((photo) => ({ ...photo, title: look(photo.category)[1] }));
  const photos = all.filter(
    (photo) => !category || photo.category === category,
  );
  const counts = {};
  all.forEach(({ category: name }) => (counts[name] = (counts[name] || 0) + 1));
  const chips = [["", "✨", "All", all.length]].concat(
    Object.keys(counts).map((name) => [name, ...look(name), counts[name]]),
  );
  const pick = (name) => {
    setCategory(name);
    setOpen(null);
  };

  return (
    <div className="mt-2 flex flex-col gap-3">
      <section className="relative overflow-hidden rounded-[22px] bg-white p-4 pr-[148px] min-h-[128px] shadow-[0_1px_2px_rgba(19,32,26,0.06)]">
        <p className="text-[13px] font-semibold text-[#00703B]">
          📸 Campus moments
        </p>
        <h2 className="text-[20px] font-bold leading-6 mt-1">
          {all.length} happy memories
        </h2>
        <p className="text-[13px] leading-[18px] ui-muted mt-1">
          Tours, parties, contests and more from BU life.
        </p>
        <div
          className="absolute right-3 top-1/2 -translate-y-1/2 w-[132px] h-[96px]"
          aria-hidden="true"
        >
          {all.slice(0, 3).map((photo, i) => (
            <img
              key={photo.image}
              src={photo.image}
              alt=""
              className="absolute w-[74px] h-[74px] object-cover rounded-xl border-[3px] border-white shadow-[0_4px_12px_rgba(19,32,26,0.18)]"
              style={{
                left: i * 29,
                top: [14, 2, 18][i],
                transform: `rotate(${[-8, 5, -3][i]}deg)`,
              }}
            />
          ))}
        </div>
      </section>

      {all.length > 0 && (
        <ScrollRow
          className="gap-2 px-4 py-0.5"
          rowProps={{ role: "group", "aria-label": "Filter photos" }}
        >
          {chips.map(([name, emoji, label, count]) => (
            <button
              key={label}
              type="button"
              aria-pressed={category === name}
              onClick={() => pick(category === name ? "" : name)}
              className={`shrink-0 h-10 pl-3 pr-3.5 rounded-full text-[14px] font-semibold border flex items-center gap-1.5 duration-150 ${
                category === name
                  ? "bg-[#0F7A47] border-[#0F7A47] text-white"
                  : "bg-white border-[#E3E9E6] text-[#13201A]"
              }`}
            >
              <span aria-hidden="true">{emoji}</span>
              {label}
              <span
                className={`text-[12px] ${
                  category === name ? "text-white/80" : "text-[#6B7A72]"
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </ScrollRow>
      )}

      {photos.length ? (
        <div
          className="grid grid-cols-3 gap-2 grid-flow-row-dense"
          style={{ gridAutoRows: "calc((min(100vw, 576px) - 48px) / 3)" }}
        >
          {photos.map((photo, index) => {
            const shape = shapeOf(index, photos.length);
            const [emoji, label] = look(photo.category);
            return (
              <button
                key={photo.image}
                type="button"
                data-photo
                onClick={() => setOpen(index)}
                aria-label={`Open photo: ${photo.text || label}`}
                className={`group relative overflow-hidden rounded-2xl bg-[#E3E9E6] ${shape}`}
              >
                <img
                  src={photo.image}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover duration-300 group-active:scale-[1.03]"
                />
                {shape ? (
                  <span className="absolute inset-x-0 bottom-0 text-left px-3 pb-2.5 pt-10 bg-gradient-to-t from-black/70 to-transparent text-white">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[rgba(255,255,255,0.2)] rounded-full px-2 py-0.5">
                      {emoji} {label}
                    </span>
                    {photo.text && (
                      <span className="block text-[13px] font-medium leading-[18px] mt-1 line-clamp-1">
                        {photo.text}
                      </span>
                    )}
                  </span>
                ) : (
                  <span
                    className="absolute left-1.5 bottom-1.5 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center text-[14px] shadow-sm"
                    aria-hidden="true"
                  >
                    {emoji}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={LuImage}
          emoji="📸"
          title="No photos yet"
          text="Photos from campus life and events will show up here."
        />
      )}

      {open !== null && photos[open] && (
        <PhotoViewer
          photos={photos}
          index={open}
          onChange={setOpen}
          onClose={() => setOpen(null)}
          badge={(photo) => look(photo.category).join(" ")}
        />
      )}
    </div>
  );
};

export default Gellary;
