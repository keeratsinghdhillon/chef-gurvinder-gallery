import { HttpError, json, methodNotAllowed, route } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { kv } from "../_lib/store.js";
import type { Enquiry } from "../../shared/types.js";

export default route(async (req, res) => {
  if (req.method !== "GET" && req.method !== "DELETE") return methodNotAllowed(res, ["GET", "DELETE"]);
  if (!requireAdmin(req, res)) return;
  const store = kv();
  const all = (await store.get<Enquiry[]>("cg:enquiries")) ?? [];

  if (req.method === "GET") return json(res, 200, { enquiries: all });

  const id = typeof req.query.id === "string" ? req.query.id : "";
  if (!id) throw new HttpError(400, "Missing enquiry id.");
  await store.set("cg:enquiries", all.filter((e) => e.id !== id));
  json(res, 200, { ok: true });
});
