/* eslint-disable react/prop-types */
import { useCallback, useEffect, useRef, useState } from "react";

const MAX_DOTS = 8;
const smooth = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";

// A row that scrolls sideways and shows it: soft fades where more is hidden
// and dots that tell where you are. A finger, the mouse wheel or a mouse drag
// moves it.
// className: the row's own classes (gap and padding); it bleeds to the screen
// edges (-mx-4), so give it px-4 or more.
const ScrollRow = ({ className = "", rowProps = {}, children }) => {
  const rowRef = useRef(null);
  const drag = useRef(null);
  const [view, setView] = useState({
    pages: 1,
    page: 0,
    atStart: true,
    atEnd: true,
  });

  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const { scrollLeft, scrollWidth, clientWidth } = row;
    const max = scrollWidth - clientWidth;
    const pages =
      max > 4 ? Math.min(MAX_DOTS, Math.ceil(scrollWidth / clientWidth)) : 1;
    const next = {
      pages,
      page: max > 0 ? Math.round((scrollLeft / max) * (pages - 1)) : 0,
      atStart: scrollLeft <= 4,
      atEnd: scrollLeft >= max - 4,
    };
    setView((now) =>
      Object.keys(next).every((key) => now[key] === next[key]) ? now : next,
    );
  }, []);

  // Measure again after every change of the content; it is cheap.
  useEffect(() => measure());

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    // The mouse wheel scrolls the row sideways until its end, then the page.
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const before = row.scrollLeft;
      row.scrollLeft += e.deltaY;
      if (row.scrollLeft !== before) e.preventDefault();
    };
    const sizes = new ResizeObserver(() => measure());
    sizes.observe(row);
    row.addEventListener("scroll", measure, { passive: true });
    row.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      sizes.disconnect();
      row.removeEventListener("scroll", measure);
      row.removeEventListener("wheel", onWheel);
    };
  }, [measure]);

  // Drag with the mouse, like a finger on a phone.
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = {
      x: e.clientX,
      left: rowRef.current.scrollLeft,
      moved: false,
    };
  };
  const onPointerMove = (e) => {
    const now = drag.current;
    if (!now) return;
    const dx = e.clientX - now.x;
    if (!now.moved && Math.abs(dx) < 6) return;
    if (!now.moved) rowRef.current.setPointerCapture?.(e.pointerId);
    now.moved = true;
    rowRef.current.scrollLeft = now.left - dx;
  };
  const onPointerUp = () => {
    const wasDrag = drag.current?.moved;
    drag.current = null;
    if (!wasDrag) return;
    // A drag is not a tap: stop the click that comes right after it.
    const stop = (e) => {
      e.stopPropagation();
      e.preventDefault();
    };
    window.addEventListener("click", stop, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", stop, true), 0);
  };

  const goToPage = (page) => {
    const row = rowRef.current;
    const max = row.scrollWidth - row.clientWidth;
    row.scrollTo({
      left: (max * page) / (view.pages - 1),
      behavior: smooth(),
    });
  };

  const fade =
    "pointer-events-none absolute inset-y-0 z-[1] w-10 from-[#F4F7F5] to-transparent duration-200";

  return (
    <div>
      <div className="relative -mx-4">
        <div
          ref={rowRef}
          {...rowProps}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className={`flex overflow-x-auto no-scrollbar ${className}`}
        >
          {children}
        </div>

        <span
          className={`${fade} left-0 bg-gradient-to-r ${view.atStart ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        />
        <span
          className={`${fade} right-0 bg-gradient-to-l ${view.atEnd ? "opacity-0" : "opacity-100"}`}
          aria-hidden="true"
        />
      </div>

      {view.pages > 1 && (
        <div className="flex justify-center items-center mt-1.5" data-dots>
          {Array.from({ length: view.pages }, (_, page) => (
            <button
              key={page}
              type="button"
              aria-label={`Show part ${page + 1} of ${view.pages}`}
              aria-current={page === view.page ? "true" : undefined}
              onClick={() => goToPage(page)}
              className="h-6 px-[3px] flex items-center"
            >
              <span
                className={`block h-1.5 rounded-full duration-300 ${
                  page === view.page ? "w-5 bg-[#0F7A47]" : "w-1.5 bg-[#C9D6CF]"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ScrollRow;
