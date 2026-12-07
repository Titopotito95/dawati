"use client";
import { useState } from "react";

export default function CopyButton({ text, label = "نسخ" }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-small btn-ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        } catch {}
      }}
    >
      {done ? "تم النسخ ✓" : label}
    </button>
  );
}
