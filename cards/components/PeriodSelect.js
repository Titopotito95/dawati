"use client";
import { useRouter } from "next/navigation";

/** One box to choose the period; choosing goes straight to that period's page. */
export default function PeriodSelect({ value, options }) {
  const router = useRouter();
  return (
    <label className="period-select">
      <span className="muted small">الفترة</span>
      <select
        value={value}
        aria-label="الفترة"
        onChange={(e) => {
          const o = options.find((x) => x.key === e.target.value);
          if (o) router.push(o.href, { scroll: false });
        }}
      >
        {options.map((o) => <option key={o.key || "all"} value={o.key}>{o.label}</option>)}
      </select>
    </label>
  );
}
