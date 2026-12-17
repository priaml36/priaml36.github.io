import { getPassword, makeToken, samePassword } from "../lib/auth.mjs";

export default async (req) => {
  if (req.method !== "POST") return new Response("", { status: 405 });
  if (!getPassword()) {
    return Response.json({ error: "Le mot de passe n'est pas encore configuré sur Netlify." }, { status: 503 });
  }
  let body = {};
  try { body = await req.json(); } catch {}
  if (!samePassword(body.password)) {
    await new Promise((r) => setTimeout(r, 1000));
    return Response.json({ error: "Mot de passe incorrect." }, { status: 401 });
  }
  return Response.json({ token: makeToken() });
};

export const config = { path: "/api/login" };
