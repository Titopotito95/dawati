import Link from "next/link";
import { HISTORY_PERIODS } from "@/lib/store";

/** «الكل / آخر أسبوع / آخر شهر / 3 شهور / 6 شهور / سنة» — href(key) builds each link. */
export default function PeriodChips({ value, href }) {
  const items = [["", "الكل"], ...Object.entries(HISTORY_PERIODS).map(([k, [label]]) => [k, label])];
  return (
    <div className="chips period-chips" role="group" aria-label="الفترة">
      <span className="muted small">الفترة:</span>
      {items.map(([k, label]) => (
        <Link key={k || "all"} href={href(k)} className={value === k ? "chip chip-on" : "chip"}>{label}</Link>
      ))}
    </div>
  );
}
