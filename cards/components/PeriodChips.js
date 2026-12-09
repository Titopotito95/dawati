import { HISTORY_PERIODS } from "@/lib/store";
import PeriodSelect from "./PeriodSelect";

/** Period chooser «الكل / اليوم / آخر أسبوع / …» as one drop-down box; href(key) builds each link. */
export default function PeriodChips({ value, href }) {
  const options = [["", "الكل"], ...Object.entries(HISTORY_PERIODS).map(([k, [label]]) => [k, label])]
    .map(([key, label]) => ({ key, label, href: href(key) }));
  return <PeriodSelect value={value} options={options} />;
}
