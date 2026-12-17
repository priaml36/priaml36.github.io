import { createHmac, timingSafeEqual } from "node:crypto";

export function getPassword() {
  return (globalThis.Netlify && Netlify.env.get("ADMIN_PASSWORD")) || process.env.ADMIN_PASSWORD || "";
}

function sign(text) {
  return createHmac("sha256", "atelier-pm:" + getPassword()).update(text).digest("hex");
}

export function makeToken() {
  const exp = String(Date.now() + 7 * 24 * 3600 * 1000);
  return exp + "." + sign(exp);
}

export function isAuthorized(req) {
  if (!getPassword()) return false;
  const header = req.headers.get("authorization") || "";
  const token = header.replace(/^Bearer\s+/i, "");
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = Buffer.from(sign(exp));
  const given = Buffer.from(sig);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function samePassword(given) {
  const a = Buffer.from(String(given || ""));
  const b = Buffer.from(getPassword());
  return b.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}
