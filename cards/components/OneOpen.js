"use client";
import { useEffect, useRef } from "react";

/** A list where only one order is open at a time: opening one closes the others. */
export default function OneOpen({ children, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const box = ref.current;
    if (!box) return undefined;
    const onToggle = (e) => {
      const d = e.target;
      if (!(d instanceof HTMLDetailsElement) || !d.classList.contains("order-acc") || !d.open) return;
      box.querySelectorAll("details.order-acc[open]").forEach((x) => {
        if (x !== d) x.open = false;
      });
      requestAnimationFrame(() => d.scrollIntoView({ block: "nearest", behavior: "smooth" }));
    };
    box.addEventListener("toggle", onToggle, true);
    return () => box.removeEventListener("toggle", onToggle, true);
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
