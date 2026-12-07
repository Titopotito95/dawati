/** Money helpers. Amounts are stored as integer cents. */

export const CURRENCY = process.env.NEXT_PUBLIC_CURRENCY || "$";

/** 30000 → "300.00 $" (Latin digits so prices read the same everywhere). */
export function formatMoney(cents) {
  const n = Number(cents || 0) / 100;
  const s = n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${s} ${CURRENCY}`;
}

/** "300" / "300.5" / "٣٠٠" / "1,250.75" → cents, or null when it is not a positive amount. */
export function parseMoney(input) {
  if (input == null) return null;
  const s = String(input)
    .trim()
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".")
    .replace(/[,٬\s]/g, "");
  if (!/^\d{1,9}(\.\d{1,2})?$/.test(s)) return null;
  const [whole, frac = ""] = s.split(".");
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2));
  return cents > 0 ? cents : null;
}

/** Cents → plain number string for an input field: 30050 → "300.50". */
export function centsToInput(cents) {
  return (Number(cents || 0) / 100).toFixed(2);
}
