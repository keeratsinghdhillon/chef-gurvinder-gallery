import { json, methodNotAllowed, route } from "../_lib/http.js";
import { endSession } from "../_lib/auth.js";

export default route(async (req, res) => {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  endSession(res);
  json(res, 200, { ok: true });
});
