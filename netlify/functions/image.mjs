import { getStore } from "@netlify/blobs";

export default async (req, context) => {
  const id = context.params.id;
  if (!/^[a-z0-9]+$/.test(id || "")) return new Response("", { status: 404 });
  const entry = await getStore("images").getWithMetadata(id, { type: "arrayBuffer" });
  if (!entry) return new Response("", { status: 404 });
  return new Response(entry.data, {
    headers: {
      "content-type": entry.metadata?.type || "image/jpeg",
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
};

export const config = { path: "/api/image/:id" };
