import { getStore } from "@netlify/blobs";
import { isAuthorized } from "../lib/auth.mjs";

const TYPES = ["image/jpeg", "image/png", "image/webp"];

export default async (req) => {
  if (req.method !== "POST") return new Response("", { status: 405 });
  if (!isAuthorized(req)) return Response.json({ error: "Session expirée, reconnectez-vous." }, { status: 401 });
  const type = req.headers.get("content-type") || "";
  if (!TYPES.includes(type)) return Response.json({ error: "Format d'image non accepté." }, { status: 400 });
  const data = await req.arrayBuffer();
  if (data.byteLength === 0 || data.byteLength > 5 * 1024 * 1024) {
    return Response.json({ error: "Image trop lourde." }, { status: 400 });
  }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  await getStore("images").set(id, data, { metadata: { type } });
  return Response.json({ url: "/api/image/" + id });
};

export const config = { path: "/api/upload" };
