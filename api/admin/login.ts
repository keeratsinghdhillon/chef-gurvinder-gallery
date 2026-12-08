import { HttpError, clientIp, json, methodNotAllowed, route, sameOrigin } from "../_lib/http.js";
import { adminConfigured, credentialsValid, startSession } from "../_lib/auth.js";
import { kv } from "../_lib/store.js";

export default route(async (req, res) => {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!sameOrigin(req)) throw new HttpError(403, "Forbidden");
  if (!adminConfigured()) throw new HttpError(503, "Admin is not configured on the server yet.");

  const hits = await kv().hit(`cg:rl:login:${clientIp(req)}`, 15 * 60);
  if (hits > 8) throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");

  const { email, password } = (req.body ?? {}) as { email?: unknown; password?: unknown };
  if (typeof email !== "string" || typeof password !== "string" || !credentialsValid(email, password)) {
    throw new HttpError(401, "Incorrect email or password.");
  }
  startSession(res);
  json(res, 200, { ok: true });
});
