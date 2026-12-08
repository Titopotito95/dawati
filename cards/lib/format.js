/** Date + time in Libya's time zone, Latin digits: "07/12/2026 21:40". */
export function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleString("en-GB", {
    timeZone: "Africa/Tripoli",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).replace(",", "");
}

export const STATUS_LABEL = { pending: "⏳ انتظر الكود", delivered: "تم التسليم", cancelled: "ملغي (تم الاسترجاع)" };

export const TX_LABEL = { topup: "شحن من الإدارة", deduct: "خصم من الإدارة", purchase: "شراء", refund: "استرجاع" };

/** Read ?ok= / ?err= messages shown after an action. */
export function flash(sp) {
  const ok = typeof sp?.ok === "string" ? sp.ok.slice(0, 200) : null;
  const err = typeof sp?.err === "string" ? sp.err.slice(0, 200) : null;
  return { ok, err };
}
