import crypto from "node:crypto";
import { HttpError, clientIp, json, methodNotAllowed, route, sameOrigin } from "./_lib/http.js";
import { kv } from "./_lib/store.js";
import { sendEnquiryEmail } from "./_lib/mail.js";
import { MAX_ENQUIRIES } from "../shared/constants.js";
import type { Enquiry } from "../shared/types.js";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export default route(async (req, res) => {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!sameOrigin(req)) throw new HttpError(403, "Forbidden");

  const body = (req.body ?? {}) as Record<string, unknown>;
  // Honeypot: real visitors never see/fill this field. Pretend success so bots move on.
  if (clean(body.company, 100)) return json(res, 200, { ok: true });

  const store = kv();
  const hits = await store.hit(`cg:rl:enquiry:${clientIp(req)}`, 60 * 60);
  if (hits > 5) throw new HttpError(429, "Too many enquiries. Please try again later.");

  const name = clean(body.name, 100);
  const email = clean(body.email, 200);
  const phone = clean(body.phone, 30);
  const occasion = clean(body.occasion, 200);
  const message = clean(body.message, 3000);
  if (name.length < 2) throw new HttpError(400, "Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, "Please enter a valid email address.");
  if (phone.replace(/\D/g, "").length < 8) throw new HttpError(400, "Please enter a valid contact number.");
  if (message.length < 10) throw new HttpError(400, "Please tell us a little more in your message.");

  const enquiry: Enquiry = { id: crypto.randomUUID(), name, email, phone, ...(occasion ? { occasion } : {}), message, submittedAt: Date.now() };
  const existing = (await store.get<Enquiry[]>("cg:enquiries")) ?? [];
  await store.set("cg:enquiries", [enquiry, ...existing].slice(0, MAX_ENQUIRIES));
  await sendEnquiryEmail(enquiry);
  json(res, 200, { ok: true });
});
