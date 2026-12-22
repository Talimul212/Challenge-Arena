/* eslint-disable react/prop-types */
import { useEffect, useRef } from "react";
import { LuChevronLeft, LuChevronRight, LuX } from "react-icons/lu";
import { useNoScroll } from "../../hooks/useOnlyOneMenu";

// One photo over the whole screen. Swipe, the arrows or the arrow keys go to
// the next photo; the X or Escape close it.
// photos: [{ image, title, text }]
const PhotoViewer = ({ photos, index, onChange, onClose, badge }) => {
  const closeRef = useRef(null);
  const currentRef = useRef(null);
  const touchX = useRef(null);
  const photo = photos[index];
  const count = photos.length;
  const step = (by) => onChange((index + by + count) % count);
  useNoScroll(true);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onChange((index - 1 + count) % count);
      if (e.key === "ArrowRight") onChange((index + 1) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onChange, onClose]);
  useEffect(() => {
    currentRef.current?.scrollIntoView({
      block: "nearest",
      inline: "center",
      behavior: "smooth",
    });
  }, [index]);

  if (!photo) return null;
  const arrow =
    "absolute top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/45 text-white flex items-center justify-center active:scale-95 duration-150";
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="fixed inset-0 z-[1000] bg-[#0B110E] text-white flex flex-col ui-fade"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - (touchX.current ?? 0);
        if (count > 1 && Math.abs(moved) > 50) step(moved > 0 ? -1 : 1);
        touchX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 pt-[max(8px,env(safe-area-inset-top))] h-16 shrink-0">
        <span className="text-[14px] font-semibold text-white/85">
          {index + 1} / {count}
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close photo"
          className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center"
        >
          <LuX size={22} aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center px-3">
        <img
          key={photo.image}
          src={photo.image}
          alt={photo.text || photo.title}
          className="max-w-full max-h-full object-contain rounded-xl ui-fade"
        />
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className={`${arrow} left-2`}
            >
              <LuChevronLeft size={24} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className={`${arrow} right-2`}
            >
              <LuChevronRight size={24} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="shrink-0 px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
        {badge && (
          <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold bg-[rgba(255,255,255,0.12)] rounded-full px-3 py-1">
            {badge(photo)}
          </span>
        )}
        {photo.text && (
          <p className="text-[15px] leading-[22px] text-white/90 mt-2 line-clamp-3">
            {photo.text}
          </p>
        )}
        {photo.by && (
          <p className="text-[12px] text-white/60 mt-1">📷 {photo.by}</p>
        )}
        {count > 1 && (
          <div className="flex gap-2 overflow-x-auto no-scrollbar mt-4 -mx-5 px-5">
            {photos.map((item, i) => (
              <button
                key={item.image}
                ref={i === index ? currentRef : null}
                type="button"
                onClick={() => onChange(i)}
                aria-label={`Photo ${i + 1}`}
                aria-current={i === index}
                className={`shrink-0 w-12 h-12 rounded-lg overflow-hidden duration-150 ${
                  i === index
                    ? "ring-2 ring-white"
                    : "opacity-50 active:opacity-80"
                }`}
              >
                <img
                  src={item.image}
                  alt=""
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotoViewer;
