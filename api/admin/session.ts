import { json, methodNotAllowed, route } from "../_lib/http.js";
import { isAdmin } from "../_lib/auth.js";

export default route(async (req, res) => {
  if (req.method !== "GET") return methodNotAllowed(res, ["GET"]);
  json(res, 200, { admin: isAdmin(req) });
});
