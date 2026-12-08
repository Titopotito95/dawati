"use client";
import { useEffect } from "react";

/**
 * Website menus (☰ and 👤): only one open at a time; a tap outside or the Escape key closes them.
 */
export default function MenuCloser() {
  useEffect(() => {
    const menus = () => [...document.querySelectorAll("details.menu")];
    const onToggle = (e) => {
      const d = e.target;
      if (!(d instanceof HTMLDetailsElement) || !d.classList.contains("menu") || !d.open) return;
      menus().forEach((m) => { if (m !== d) m.open = false; });
    };
    const onClick = (e) => {
      if (e.target.closest("details.menu")) return;
      menus().forEach((m) => { m.open = false; });
    };
    const onKey = (e) => {
      if (e.key === "Escape") menus().forEach((m) => { m.open = false; });
    };
    document.addEventListener("toggle", onToggle, true);
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  return null;
}
