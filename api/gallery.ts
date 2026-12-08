import { json, methodNotAllowed, route } from "./_lib/http.js";
import { kv } from "./_lib/store.js";
import type { GalleryState } from "../shared/types.js";

export default route(async (req, res) => {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  const store = kv();
  const [added, hidden] = await Promise.all([store.get<GalleryState["added"]>("cg:added"), store.get<string[]>("cg:hidden")]);
  const state: GalleryState = { added: added ?? [], hidden: hidden ?? [] };
  json(res, 200, state, "public, s-maxage=10, stale-while-revalidate=60");
});
