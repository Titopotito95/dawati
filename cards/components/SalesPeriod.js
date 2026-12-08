"use client";
import { useRouter, useSearchParams } from "next/navigation";

/** Small menu inside the sales card: changes ?sp= and reloads the figure. */
export default function SalesPeriod({ value, options }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <select
      className="stat-select"
      aria-label="فترة المبيعات"
      value={value}
      onChange={(e) => {
        const q = new URLSearchParams(params.toString());
        q.delete("ok"); q.delete("err");
        q.set("sp", e.target.value);
        router.push(`/owner?${q.toString()}`, { scroll: false });
      }}
    >
      {options.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
    </select>
  );
}
