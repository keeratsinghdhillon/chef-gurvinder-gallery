import { del } from "@vercel/blob";
import { HttpError, json, methodNotAllowed, route } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { kv } from "../_lib/store.js";
import type { GalleryImage } from "../../shared/types.js";

/** DELETE ?id=…  removes a photo (uploaded photos are deleted; built-in photos are hidden).
 *  POST   (no body) restores every hidden built-in photo. */
export default route(async (req, res) => {
  if (req.method !== "DELETE" && req.method !== "POST") return methodNotAllowed(res, ["DELETE", "POST"]);
  if (!requireAdmin(req, res)) return;
  const store = kv();

  if (req.method === "POST") {
    await store.set("cg:hidden", []);
    return json(res, 200, { ok: true });
  }

  const id = typeof req.query.id === "string" ? req.query.id : "";
  if (!id) throw new HttpError(400, "Missing image id.");
  const added = (await store.get<GalleryImage[]>("cg:added")) ?? [];
  const target = added.find((img) => img.id === id);
  if (target) {
    await store.set("cg:added", added.filter((img) => img.id !== id));
    try {
      await del([target.src, target.thumb]);
    } catch (err) {
      console.error("Blob delete failed (image already removed from gallery):", err);
    }
  } else {
    const hidden = (await store.get<string[]>("cg:hidden")) ?? [];
    if (!hidden.includes(id)) await store.set("cg:hidden", [...hidden, id]);
  }
  json(res, 200, { ok: true });
});
