// One-off helper: converts source images to WebP (full + thumbnail) and writes src/data/gallery.json.
// Usage: node scripts/build-images.mjs <source-dir> <manifest.json>
// manifest.json = [{ "file": "name.jpeg", "tags": ["Textures"] }, ...] in display order.
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const [srcDir, manifestPath] = process.argv.slice(2);
if (!srcDir || !manifestPath) {
  console.error("Usage: node scripts/build-images.mjs <source-dir> <manifest.json>");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const outFull = "public/gallery";
const outThumb = "public/gallery/thumbs";
fs.mkdirSync(outThumb, { recursive: true });
fs.mkdirSync("src/data", { recursive: true });

const seen = new Map();
const items = [];
let n = 0;
for (const entry of manifest) {
  const file = path.join(srcDir, entry.file);
  const buf = fs.readFileSync(file);
  const hash = crypto.createHash("md5").update(buf).digest("hex");
  if (seen.has(hash)) {
    console.log(`duplicate skipped: ${entry.file} == ${seen.get(hash)}`);
    continue;
  }
  seen.set(hash, entry.file);
  n += 1;
  const id = `dish-${String(n).padStart(3, "0")}`;
  const img = sharp(buf).rotate();
  const full = await img.clone().resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
  fs.writeFileSync(path.join(outFull, `${id}.webp`), full.data);
  await img.clone().resize({ width: 720, withoutEnlargement: true }).webp({ quality: 74 }).toFile(path.join(outThumb, `${id}.webp`));
  items.push({ id, src: `/gallery/${id}.webp`, thumb: `/gallery/thumbs/${id}.webp`, w: full.info.width, h: full.info.height, tags: entry.tags });
}
fs.writeFileSync("src/data/gallery.json", JSON.stringify(items, null, 2));
console.log(`done: ${items.length} images`);
