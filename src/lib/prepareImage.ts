/** Shrinks a photo to a JPEG that fits Vercel's 4.5 MB request limit. The server converts it to WebP. */
export async function prepareImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`"${file.name}" couldn't be read as an image.`);
  }
  const attempts: Array<[number, number]> = [[2400, 0.88], [2400, 0.76], [1800, 0.72], [1400, 0.7]];
  for (const [maxEdge, quality] of attempts) {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
    if (blob && blob.size <= 4.2 * 1024 * 1024) {
      bitmap.close();
      return blob;
    }
  }
  bitmap.close();
  throw new Error(`"${file.name}" is too large to upload.`);
}
