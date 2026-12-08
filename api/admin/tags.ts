import { HttpError, json, methodNotAllowed, route } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { kv } from "../_lib/store.js";
import { TAGS } from "../../shared/constants.js";
import type { GalleryImage } from "../../shared/types.js";

/** POST { id, tags[] } — sets the categories of one photo (built-in or uploaded). */
export default route(async (req, res) => {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!requireAdmin(req, res)) return;

  const { id, tags } = (req.body ?? {}) as { id?: unknown; tags?: unknown };
  if (typeof id !== "string" || !/^(dish-\d{3}|up-[a-z0-9-]+)$/.test(id)) throw new HttpError(400, "Invalid photo id.");
  if (!Array.isArray(tags) || !tags.every((t) => typeof t === "string" && (TAGS as readonly string[]).includes(t))) throw new HttpError(400, "Invalid categories.");
  const clean = TAGS.filter((t) => tags.includes(t));

  const store = kv();
  const added = (await store.get<GalleryImage[]>("cg:added")) ?? [];
  if (added.some((img) => img.id === id)) {
    await store.set("cg:added", added.map((img) => (img.id === id ? { ...img, tags: [...clean] } : img)));
  } else {
    const map = (await store.get<Record<string, string[]>>("cg:tags")) ?? {};
    await store.set("cg:tags", { ...map, [id]: [...clean] });
  }
  json(res, 200, { ok: true });
});
