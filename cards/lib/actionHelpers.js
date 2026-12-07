import "server-only";
import { redirect } from "next/navigation";
import { UserError } from "./store.js";

export function withMsg(path, key, msg) {
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}${key}=${encodeURIComponent(msg)}`;
}

/**
 * Runs fn; on a UserError goes back to errPath with the message, otherwise to okPath.
 * okPath may be a function of fn's result.
 */
export async function attempt(fn, { okPath, okMsg, errPath }) {
  let result;
  try {
    result = await fn();
  } catch (e) {
    if (e instanceof UserError) redirect(withMsg(errPath, "err", e.message));
    throw e;
  }
  const path = typeof okPath === "function" ? okPath(result) : okPath;
  const msg = typeof okMsg === "function" ? okMsg(result) : okMsg;
  redirect(msg ? withMsg(path, "ok", msg) : path);
}

export function str(fd, key) {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

export function isUuid(s) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
}
