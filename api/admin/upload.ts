import crypto from "node:crypto";
import sharp, { type OutputInfo } from "sharp";
import { put } from "@vercel/blob";
import { HttpError, json, methodNotAllowed, readBuffer, route } from "../_lib/http.js";
import { requireAdmin } from "../_lib/auth.js";
import { kv } from "../_lib/store.js";
import { TAGS } from "../../shared/constants.js";
import type { GalleryImage } from "../../shared/types.js";

const MAX_BYTES = 4.4 * 1024 * 1024; // Vercel's request body cap is 4.5 MB

export default route(async (req, res) => {
  if (req.method !== "POST") return methodNotAllowed(res, ["POST"]);
  if (!requireAdmin(req, res)) return;
  if (!process.env.BLOB_READ_WRITE_TOKEN && process.env.VERCEL_ENV) {
    throw new HttpError(503, "Image storage is not connected: add a Vercel Blob store to this project.");
  }

  const input = await readBuffer(req, MAX_BYTES);
  if (input.length < 100) throw new HttpError(400, "No image received.");

  let full: { data: Buffer; info: OutputInfo };
  let thumb: Buffer;
  try {
    const base = sharp(input, { limitInputPixels: 80_000_000 }).rotate(); // rotate() also strips EXIF (incl. GPS)
    full = await base.clone().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
    thumb = await base.clone().resize({ width: 720, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
  } catch {
    throw new HttpError(400, "That file isn't a supported image.");
  }

  const rawTags = typeof req.query.tags === "string" ? req.query.tags.split(",") : [];
  const tags = TAGS.filter((t) => rawTags.includes(t));

  const id = `up-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const opts = { access: "public" as const, contentType: "image/webp", addRandomSuffix: true };
  const [fullBlob, thumbBlob] = await Promise.all([put(`gallery/${id}.webp`, full.data, opts), put(`gallery/thumbs/${id}.webp`, thumb, opts)]);

  const image: GalleryImage = { id, src: fullBlob.url, thumb: thumbBlob.url, w: full.info.width, h: full.info.height, tags: [...tags], addedAt: Date.now() };
  const store = kv();
  const added = (await store.get<GalleryImage[]>("cg:added")) ?? [];
  await store.set("cg:added", [image, ...added]);
  json(res, 200, { image });
});
