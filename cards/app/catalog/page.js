import { redirect } from "next/navigation";

/** Old link: the cards are on the home page now. */
export default async function Catalog({ searchParams }) {
  const sp = await searchParams;
  redirect(typeof sp?.c === "string" ? `/?c=${encodeURIComponent(sp.c)}#cards` : "/");
}
