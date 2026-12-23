/* eslint-disable react/prop-types */
import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { LuCheck, LuChevronDown } from "react-icons/lu";

// The words of an <option>, even when they are built from parts.
const textOf = (node) =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(textOf).join("")
      : isValidElement(node)
        ? textOf(node.props.children)
        : "";

const readOptions = (children) => {
  const found = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    if (child.type === "option") {
      const label = textOf(child.props.children);
      found.push({
        value: String(child.props.value ?? label),
        label,
        disabled: !!child.props.disabled,
      });
    } else if (child.props?.children) {
      found.push(...readOptions(child.props.children));
    }
  });
  return found;
};

// The list shows above everything, even pop-up windows, where it can.
const CAN_FLOAT =
  typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;
const LIST_MAX = 264;
const ROW = 38;

// A drop-down list in the look of the dashboard. It takes the same props and
// <option>s as <select>. A hidden real <select> stays underneath, so forms,
// saving and the tests work as before.
const Dropdown = ({
  className = "",
  children,
  value,
  defaultValue,
  onChange,
  disabled,
  id,
  placeholder,
  "aria-label": ariaLabel,
  ...rest
}) => {
  const options = readOptions(children);
  // A first empty option that can't be picked is the "Select" hint.
  const hint = options.find((item) => item.value === "" && item.disabled);
  const items = options.filter((item) => !item.disabled);
  const isControlled = value !== undefined;
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = isControlled ? String(value ?? "") : inner;
  const chosen = options.find(
    (item) => item.value === current && item !== hint
  );

  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [place, setPlace] = useState(null);
  const [host, setHost] = useState(null);
  const [isInvalid, setIsInvalid] = useState(false);
  const native = useRef(null);
  const button = useRef(null);
  const list = useRef(null);
  const typed = useRef({ text: "", time: 0 });
  const listId = useId();

  // Without a value the browser shows the first option: show the same.
  useLayoutEffect(() => {
    if (!isControlled && native.current && native.current.value !== inner) {
      setInner(native.current.value);
    }
  });

  const close = useCallback(() => {
    setIsOpen(false);
    setActive(-1);
  }, []);

  const measure = useCallback(() => {
    const box = button.current?.getBoundingClientRect();
    if (!box) return;
    const height = Math.min(LIST_MAX, items.length * ROW + 12);
    const below = window.innerHeight - box.bottom - 8;
    const isUp = below < height && box.top > below;
    const width = Math.max(box.width, 180);
    setPlace({
      position: "fixed",
      margin: 0,
      zIndex: 1000,
      width,
      left: Math.min(Math.max(8, box.left), window.innerWidth - width - 8),
      right: "auto",
      top: isUp ? "auto" : box.bottom + 6,
      bottom: isUp ? window.innerHeight - box.top + 6 : "auto",
      maxHeight: Math.max(
        120,
        Math.min(LIST_MAX, (isUp ? box.top : below) - 8)
      ),
    });
  }, [items.length]);

  const open = (start) => {
    if (disabled || !items.length) return;
    // Inside a pop-up window the list must live in it, or it can't be used.
    setHost(button.current.closest("dialog") || document.body);
    measure();
    const selected = items.findIndex((item) => item.value === current);
    setActive(start ?? (selected >= 0 ? selected : 0));
    setIsOpen(true);
  };

  const pick = (item) => {
    const el = native.current;
    Object.getOwnPropertyDescriptor(
      HTMLSelectElement.prototype,
      "value"
    ).set.call(el, item.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    if (!isControlled) setInner(item.value);
    setIsInvalid(false);
    close();
    button.current?.focus();
  };

  // Show it in the top layer, follow the page when it scrolls, and close it
  // with a click outside.
  useLayoutEffect(() => {
    if (!isOpen) return undefined;
    if (CAN_FLOAT) list.current?.showPopover?.();
    const onScroll = (e) => {
      if (!list.current?.contains(e.target)) measure();
    };
    const onPointer = (e) => {
      if (
        !list.current?.contains(e.target) &&
        !button.current?.contains(e.target)
      ) {
        close();
      }
    };
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", measure);
    document.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", measure);
      document.removeEventListener("pointerdown", onPointer, true);
    };
  }, [isOpen, measure, close]);

  useEffect(() => {
    if (isOpen && active >= 0) {
      document
        .getElementById(`${listId}-${active}`)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [isOpen, active, listId]);

  // A required list with nothing picked: a red ring instead of the
  // browser's bubble, and the focus comes here.
  useEffect(() => {
    const el = native.current;
    if (!el) return undefined;
    const onInvalid = (e) => {
      e.preventDefault();
      setIsInvalid(true);
      if (!el.form || el.form.querySelector(":invalid") === el) {
        button.current?.focus();
      }
    };
    const onReset = () =>
      setTimeout(() => native.current && setInner(native.current.value));
    const form = el.form;
    el.addEventListener("invalid", onInvalid);
    form?.addEventListener("reset", onReset);
    return () => {
      el.removeEventListener("invalid", onInvalid);
      form?.removeEventListener("reset", onReset);
    };
  }, []);

  // Typing letters jumps to the first name that starts with them.
  const jumpTo = (key) => {
    const now = Date.now();
    const text =
      (now - typed.current.time < 700 ? typed.current.text : "") +
      key.toLowerCase();
    typed.current = { text, time: now };
    const index = items.findIndex((item) =>
      item.label.toLowerCase().startsWith(text)
    );
    if (index < 0) return;
    if (isOpen) setActive(index);
    else open(index);
  };

  const handleKey = (e) => {
    const last = items.length - 1;
    if (!isOpen) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        open();
      } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
        jumpTo(e.key);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((index) => Math.min(last, index + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      setActive(e.key === "Home" ? 0 : last);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (items[active]) pick(items[active]);
    } else if (e.key === "Escape") {
      // Only the list closes, not the pop-up window around it.
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "Tab") {
      close();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      jumpTo(e.key);
    }
  };

  const shown = chosen?.label ?? hint?.label ?? placeholder ?? "Select";

  return (
    <>
      {/* The name is said through this, so only the real list carries
          aria-label, as before. */}
      {ariaLabel && (
        <span id={`${listId}-name`} hidden>
          {ariaLabel}
        </span>
      )}
      <button
        ref={button}
        type="button"
        id={id}
        role="combobox"
        aria-labelledby={ariaLabel ? `${listId}-name` : undefined}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        aria-activedescendant={
          isOpen && active >= 0 ? `${listId}-${active}` : undefined
        }
        aria-invalid={isInvalid || undefined}
        disabled={disabled}
        onClick={() => (isOpen ? close() : open())}
        onKeyDown={handleKey}
        className={`${className} flex items-center gap-2 text-left disabled:cursor-not-allowed ${
          isInvalid ? "!border-red-400 ring-4 ring-red-100" : ""
        } ${isOpen ? "border-[#2E9E5B] ring-4 ring-[#2E9E5B]/15" : ""}`}
      >
        {/* Every name is measured, so the box keeps the width of the longest
            one, like a normal list. */}
        <span className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)]">
          {options.map((item) => (
            <span
              key={`w-${item.value}-${item.label}`}
              aria-hidden="true"
              className="invisible col-start-1 row-start-1 h-0 overflow-hidden whitespace-nowrap"
            >
              {item.label}
            </span>
          ))}
          <span
            className={`col-start-1 row-start-1 truncate ${
              chosen ? "" : "text-slate-400"
            }`}
          >
            {shown}
          </span>
        </span>
        <LuChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-slate-500 transition ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <select
        ref={native}
        {...rest}
        value={isControlled ? (value ?? "") : undefined}
        defaultValue={isControlled ? undefined : defaultValue}
        onChange={(e) => {
          if (!isControlled) setInner(e.target.value);
          setIsInvalid(false);
          onChange?.(e);
        }}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        aria-label={ariaLabel}
        className="sr-only"
      >
        {children}
      </select>
      {isOpen &&
        host &&
        createPortal(
          <ul
            ref={list}
            id={listId}
            role="listbox"
            aria-label={ariaLabel || shown}
            popover={CAN_FLOAT ? "manual" : undefined}
            style={place || undefined}
            className="overflow-y-auto rounded-2xl border-0 bg-white p-1.5 text-sm text-slate-800 shadow-[0_18px_40px_-16px_rgba(16,40,28,0.4)] ring-1 ring-slate-200/70"
          >
            {items.map((item, index) => {
              const isChosen = item.value === current;
              return (
                <li
                  key={`${item.value}-${item.label}`}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isChosen}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => pick(item)}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 ${
                    index === active ? "bg-[#F3F6F4]" : ""
                  } ${isChosen ? "font-semibold text-[#17603D]" : ""}`}
                >
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {isChosen && (
                    <LuCheck
                      size={15}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                  )}
                </li>
              );
            })}
          </ul>,
          host
        )}
    </>
  );
};

export default Dropdown;
