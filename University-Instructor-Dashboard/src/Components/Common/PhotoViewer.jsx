/* eslint-disable react/prop-types */
import { useEffect } from "react";
import { LuChevronLeft, LuChevronRight, LuX } from "react-icons/lu";

const ROUND =
  "grid h-11 w-11 place-items-center rounded-full bg-white/15 text-white ring-1 ring-white/25 backdrop-blur transition hover:bg-white/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40";

// A photo on the whole screen. With more photos it has arrows; the arrow
// keys move too, and Escape closes it.
// photos: [{ src, title, note }], index: the one shown.
const PhotoViewer = ({ photos, index, onMove, onClose }) => {
  const count = photos.length;
  const photo = photos[index];
  const move = (step) => onMove?.((index + step + count) % count);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (count > 1 && e.key === "ArrowRight") onMove?.((index + 1) % count);
      if (count > 1 && e.key === "ArrowLeft")
        onMove?.((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [count, index, onClose, onMove]);

  if (!photo) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={onClose}
      className="fixed inset-0 z-[1000] flex flex-col bg-[#06130C]/90 backdrop-blur-md"
    >
      <div className="flex items-center justify-between gap-3 p-4 text-white">
        <p className="text-sm font-semibold text-white/80">
          {count > 1 && `${index + 1} / ${count}`}
        </p>
        <button
          type="button"
          title="Close"
          aria-label="Close"
          onClick={onClose}
          className={ROUND}
        >
          <LuX size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20">
        <img
          src={photo.src}
          alt={photo.title || "Photo"}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
        />
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={(e) => {
                e.stopPropagation();
                move(-1);
              }}
              className={`${ROUND} absolute left-4 top-1/2 -translate-y-1/2`}
            >
              <LuChevronLeft size={22} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={(e) => {
                e.stopPropagation();
                move(1);
              }}
              className={`${ROUND} absolute right-4 top-1/2 -translate-y-1/2`}
            >
              <LuChevronRight size={22} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      <div
        className="mx-auto max-w-2xl p-5 text-center text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {photo.title && <p className="text-sm font-bold">{photo.title}</p>}
        {photo.note && (
          <p className="mt-1 text-sm text-white/75">{photo.note}</p>
        )}
      </div>
    </div>
  );
};

export default PhotoViewer;
