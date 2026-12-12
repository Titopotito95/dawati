import { cookies } from "next/headers";
import { pickLang } from "./i18n";

/** The visitor's website language from the «lang» cookie (Arabic by default). */
export async function getLang() {
  return pickLang((await cookies()).get("lang")?.value);
}
