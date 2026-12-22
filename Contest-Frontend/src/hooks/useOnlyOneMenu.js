import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const EVENT = "ui:menu-open";

// Only one menu is open at a time: the side menu, the ⋮ menu or the More
// sheet. Opening one closes the others. A new page or Escape closes it too.
// `close` must not change between renders (a state setter is fine).
export const useOnlyOneMenu = (name, isOpen, close) => {
  const { pathname } = useLocation();

  useEffect(() => {
    if (isOpen) window.dispatchEvent(new CustomEvent(EVENT, { detail: name }));
  }, [isOpen, name]);

  useEffect(() => {
    const onOtherOpen = (e) => e.detail !== name && close();
    window.addEventListener(EVENT, onOtherOpen);
    return () => window.removeEventListener(EVENT, onOtherOpen);
  }, [name, close]);

  useEffect(() => {
    close();
  }, [pathname, close]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, close]);
};

// Stops the page behind a full-screen menu from scrolling. It counts the open
// menus, so the page scrolls again only when the last one is closed.
let openMenus = 0;
export const useNoScroll = (isOn) => {
  useEffect(() => {
    if (!isOn) return undefined;
    openMenus += 1;
    document.body.style.overflow = "hidden";
    return () => {
      openMenus -= 1;
      if (!openMenus) document.body.style.overflow = "";
    };
  }, [isOn]);
};
