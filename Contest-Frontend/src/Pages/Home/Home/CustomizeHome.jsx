/* eslint-disable react/prop-types */
import { useRef, useState } from "react";
import { LuGripVertical, LuRotateCcw } from "react-icons/lu";
import Sheet from "../../../Components/Common/Sheet";
import { HOME_PARTS } from "../../../hooks/useHomeLayout";

const partOf = Object.fromEntries(HOME_PARTS.map((part) => [part[0], part]));
const GAP = 8; // the space between rows (gap-2)

// Where a dragged row lands: the number of other rows above its middle.
const placeOf = (drag, dy) => {
  const { from, rects } = drag;
  const middle = rects[from].top + rects[from].height / 2 + dy;
  return rects.filter(
    (rect, i) => i !== from && rect.top + rect.height / 2 < middle,
  ).length;
};

// How far a row moves aside to make room for the dragged one.
const shiftOf = (drag, i) => {
  if (!drag || i === drag.from) return 0;
  const room = drag.rects[drag.from].height + GAP;
  if (drag.from < drag.to && i > drag.from && i <= drag.to) return -room;
  if (drag.from > drag.to && i >= drag.to && i < drag.from) return room;
  return 0;
};

// The settings panel of the home page: turn each part on or off and drag it
// to a new place (or focus the grip and use the arrow keys). Every change
// shows on the home page right away and is saved.
const CustomizeHome = ({ isOpen, handleClose, home }) => {
  const { layout, toggle, move, reset, isDefault } = home;
  const listRef = useRef(null);
  const [drag, setDrag] = useState(null); // { id, from, to, dy, startY, rects }
  const [moved, setMoved] = useState(null);
  const [news, setNews] = useState("");
  const shownCount = layout.order.length - layout.hidden.length;

  const placeAt = (id, to) => {
    if (to < 0 || to >= layout.order.length) return;
    move(id, to);
    setMoved(id);
    setNews(`${partOf[id][2]} moved to place ${to + 1}`);
  };

  const startDrag = (e, id, from) => {
    if (e.button > 0) return; // only the main mouse button, a finger or pen
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const rects = [...listRef.current.children].map((row) =>
      row.getBoundingClientRect(),
    );
    setDrag({ id, from, to: from, dy: 0, startY: e.clientY, rects });
    setMoved(id);
  };

  const keepDragging = (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.startY;
    setDrag({ ...drag, dy, to: placeOf(drag, dy) });
  };

  const endDrag = () => {
    if (!drag) return;
    if (drag.to !== drag.from) placeAt(drag.id, drag.to);
    setDrag(null);
  };

  const onKey = (e, id, i) => {
    const to = { ArrowUp: i - 1, ArrowDown: i + 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    placeAt(id, to);
  };

  return (
    <Sheet isOpen={isOpen} handleClose={handleClose} title="Customize home">
      <p className="text-[14px] ui-muted -mt-1 mb-4">
        Drag <LuGripVertical className="inline -mt-0.5" aria-hidden="true" /> to
        change the order. Turn off what you don&apos;t need. Saved on this
        phone.
      </p>

      <ol
        ref={listRef}
        className="flex flex-col gap-2 select-none"
        aria-label="Home page parts"
      >
        {layout.order.map((id, i) => {
          const [, emoji, name, text] = partOf[id];
          const isShown = !layout.hidden.includes(id);
          const isDragged = drag?.id === id;
          const y = isDragged ? drag.dy : shiftOf(drag, i);
          return (
            <li
              key={id}
              style={
                isDragged
                  ? { transform: `translateY(${y}px) scale(1.02)` }
                  : y
                    ? { transform: `translateY(${y}px)` }
                    : undefined
              }
              className={`relative flex items-center gap-2.5 rounded-2xl p-2 pe-3 ${
                isDragged
                  ? "z-10 bg-white shadow-[0_12px_28px_rgba(19,32,26,0.22),0_0_0_2px_#0F7A47]"
                  : `${drag ? "transition-transform duration-200" : ""} ${
                      moved === id
                        ? "bg-[#E7F8EF] shadow-[0_0_0_1px_#BFE3CF]"
                        : "bg-white shadow-[0_0_0_1px_#E3E9E6]"
                    }`
              }`}
            >
              <button
                type="button"
                aria-label={`Move ${name}. Place ${i + 1} of ${layout.order.length}. Drag, or use the arrow keys.`}
                title="Drag to move"
                onPointerDown={(e) => startDrag(e, id, i)}
                onPointerMove={keepDragging}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onKeyDown={(e) => onKey(e, id, i)}
                className={`w-9 h-12 shrink-0 rounded-xl flex items-center justify-center text-[#6B7A72] touch-none ${
                  isDragged ? "cursor-grabbing text-[#0F7A47]" : "cursor-grab"
                }`}
                data-grip={id}
              >
                <LuGripVertical size={20} aria-hidden="true" />
              </button>
              <span
                className={`w-11 h-11 shrink-0 rounded-full bg-[#F4F7F5] flex items-center justify-center text-[20px] leading-none duration-200 ${
                  isShown ? "" : "opacity-40 grayscale"
                }`}
                aria-hidden="true"
              >
                {emoji}
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block text-[15px] font-semibold leading-5 ${
                    isShown ? "" : "text-[#6B7A72]"
                  }`}
                >
                  {name}
                </span>
                <span className="block text-[12px] leading-4 ui-muted mt-0.5 truncate">
                  {isShown ? text : "Hidden"}
                </span>
              </span>
              <input
                type="checkbox"
                className="toggle toggle-primary shrink-0"
                aria-label={`Show ${name}`}
                checked={isShown}
                onChange={() => {
                  toggle(id);
                  setMoved(null);
                  setNews(`${name} ${isShown ? "hidden" : "shown"}`);
                }}
              />
            </li>
          );
        })}
      </ol>

      <p className="sr-only" aria-live="polite">
        {news}
      </p>

      <p className="text-[13px] ui-muted text-center mt-3">
        {shownCount} of {layout.order.length} parts shown
      </p>

      <div className="flex gap-2.5 mt-4">
        <button
          type="button"
          disabled={isDefault}
          onClick={() => {
            reset();
            setMoved(null);
            setNews("Home is back to the normal layout");
          }}
          className="ui-btn-soft flex-1 disabled:opacity-40"
        >
          <LuRotateCcw size={16} aria-hidden="true" /> Reset
        </button>
        <button
          type="button"
          onClick={handleClose}
          className="ui-btn flex-1 !min-h-[44px] !text-sm"
        >
          Done
        </button>
      </div>
    </Sheet>
  );
};

export default CustomizeHome;
