import crypto from "node:crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { HttpError, json, sameOrigin } from "./http.js";

const COOKIE = "cg_admin";
const TTL_SECONDS = 60 * 60 * 24; // 24h

export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
}

function secret(): string {
  const explicit = process.env.SESSION_SECRET;
  if (explicit && explicit.length >= 16) return explicit;
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) throw new HttpError(503, "Admin is not configured on the server.");
  return crypto.createHash("sha256").update(`cg-session:${pw}`).digest("hex");
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sign = (payload: string) => crypto.createHmac("sha256", secret()).update(payload).digest("base64url");

/** Constant-time string comparison (hashes first so lengths never leak). */
export function safeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash("sha256").update(a).digest();
  const hb = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function credentialsValid(email: string, password: string): boolean {
  const okEmail = safeEqual(email.trim().toLowerCase(), (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase());
  const okPass = safeEqual(password, process.env.ADMIN_PASSWORD ?? "");
  return okEmail && okPass;
}

function secureFlag(): string {
  const env = process.env.VERCEL_ENV;
  return env && env !== "development" ? "; Secure" : "";
}

export function startSession(res: VercelResponse) {
  const payload = b64(JSON.stringify({ exp: Date.now() + TTL_SECONDS * 1000 }));
  const token = `${payload}.${sign(payload)}`;
  res.setHeader("Set-Cookie", `${COOKIE}=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${TTL_SECONDS}${secureFlag()}`);
}

export function endSession(res: VercelResponse) {
  res.setHeader("Set-Cookie", `${COOKIE}=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secureFlag()}`);
}

export function isAdmin(req: VercelRequest): boolean {
  if (!adminConfigured()) return false;
  const raw = req.headers.cookie?.split(";").map((c) => c.trim()).find((c) => c.startsWith(`${COOKIE}=`));
  const token = raw?.slice(COOKIE.length + 1);
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

/** Use at the top of admin-only handlers. Returns false (and responds) if the request is not allowed. */
export function requireAdmin(req: VercelRequest, res: VercelResponse): boolean {
  if (req.method !== "GET" && !sameOrigin(req)) {
    json(res, 403, { error: "Forbidden" });
    return false;
  }
  if (!isAdmin(req)) {
    json(res, 401, { error: "Please sign in as admin." });
    return false;
  }
  return true;
}
