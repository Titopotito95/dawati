"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { pickLang } from "@/lib/i18n";

/** EN / ع switch: remembers the language for a year and goes back to the page. */
export async function setLang(formData) {
  const lang = pickLang(String(formData.get("lang") || ""));
  (await cookies()).set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" && process.env.INSECURE_COOKIES !== "1" });
  const back = String(formData.get("back") || "/");
  redirect(back.startsWith("/") && !back.startsWith("//") ? back : "/");
}
