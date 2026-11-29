import { createHash } from "node:crypto";
export function decodeProductImage(value) {
  const match =
    typeof value === "string" &&
    value.match(/^data:image\/(webp|png|jpeg);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return null;
  const body = Buffer.from(match[2], "base64");
  if (!body.length) return null;
  return {
    body,
    type: `image/${match[1]}`,
    version: createHash("sha256").update(body).digest("hex").slice(0, 16),
  };
}
export function productImageUrl(product) {
  if (
    /^\/api\/images\/products\/(\d+|[a-f\d]{24})\/[a-f\d]{16}$/.test(
      product.image || "",
    )
  )
    return product.image;
  const image = decodeProductImage(product.image);
  return image ? `/api/images/products/${product.slug}/${image.version}` : "";
}
export function mongoImageVersion(key) {
  return /^-?\d+$/.test(String(key))
    ? BigInt.asUintN(64, BigInt(key)).toString(16).padStart(16, "0")
    : "";
}
export function publicProduct(product) {
  return { ...product, image: productImageUrl(product) };
}
// A SKU or URL may differ while the underlying product photo is identical.
export function uniqueCategoryPhotos(products) {
  const seen = new Set();
  const counts = new Map();
  const photos = [];
  for (const product of products) {
    const count = counts.get(product.category) ?? 0;
    if (count >= 6) continue;
    const photo = publicProduct(product);
    if (!photo.image) continue;
    const version = photo.image.split("/").at(-1);
    if (seen.has(version)) continue;
    seen.add(version);
    counts.set(product.category, count + 1);
    photos.push(photo);
  }
  return photos;
}
export function sendImage(req, res, image, version) {
  res.setHeader("Cache-Control", "no-store");
  if (!image || (version && version !== image.version))
    return res.status(404).json({ error: "Image unavailable." });
  res.setHeader("Content-Type", image.type);
  res.setHeader("ETag", `"${image.version}"`);
  res.setHeader(
    "Cache-Control",
    version
      ? "public, max-age=31536000, immutable"
      : "public, max-age=0, s-maxage=60",
  );
  res.setHeader(
    "Vercel-CDN-Cache-Control",
    version ? "public, s-maxage=86400" : "public, s-maxage=60",
  );
  if (req.headers?.["if-none-match"] === `"${image.version}"`)
    return res.status(304).end();
  if (req.method === "HEAD") return res.status(200).end();
  return res.status(200).send(image.body);
}
