import { getStore } from "@netlify/blobs";
import { isAuthorized } from "../lib/auth.mjs";

export default async (req) => {
  const store = getStore("site");
  if (req.method === "GET") {
    const data = await store.get("content", { type: "json" });
    return Response.json(data || null, { headers: { "cache-control": "no-store" } });
  }
  if (req.method === "POST") {
    if (!isAuthorized(req)) return Response.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });
    let data;
    try { data = await req.json(); } catch { return Response.json({ error: "Données invalides." }, { status: 400 }); }
    if (!data || typeof data !== "object") return Response.json({ error: "Données invalides." }, { status: 400 });
    await store.setJSON("content", data);
    return Response.json({ ok: true });
  }
  return new Response("", { status: 405 });
};

export const config = { path: "/api/content" };
