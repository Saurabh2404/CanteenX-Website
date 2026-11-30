import assert from "node:assert/strict";
import fs from "node:fs/promises";
import sharp from "sharp";
import { createHash } from "node:crypto";
const manifest = JSON.parse(
  await fs.readFile("design-review/source-manifest.json", "utf8"),
);
assert.equal(Object.keys(manifest.categories).length, 7);
let products = 0,
  checkedPixels = 0;
for (const [slug, category] of Object.entries(manifest.categories)) {
  assert.equal(
    new Set(category.sources.map((s) => s.productId)).size,
    category.sources.length,
  );
  for (const source of category.sources) {
    const original = await fs.readFile(source.file);
    assert.equal(
      createHash("sha256").update(original).digest("hex"),
      source.sha256,
    );
    let image = sharp(original);
    const meta = await image.metadata();
    if (source.crop) {
      const [x, y, w, h] = source.crop;
      image = image.extract({
        left: Math.round(x * meta.width),
        top: Math.round(y * meta.height),
        width: Math.floor(w * meta.width),
        height: Math.floor(h * meta.height),
      });
    }
    const { data: raw, info } = await image
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { data: cut, info: ci } = await sharp(
      `design-review/cutouts/${source.productId}.png`,
    )
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const b = source.cutoutBounds;
    let opaque = 0;
    for (let y = 0; y < ci.height; y++)
      for (let x = 0; x < ci.width; x++) {
        const i = (y * ci.width + x) * 4;
        if (cut[i + 3] !== 255) continue;
        const j = ((y + b.top) * info.width + x + b.left) * 4;
        for (let c = 0; c < 3; c++)
          assert.ok(
            Math.abs(cut[i + c] - raw[j + c]) <= 1,
            `Product ${source.productId}: original opaque RGB changed`,
          );
        opaque++;
      }
    assert.ok(opaque > 100);
    checkedPixels += opaque;
    products++;
    const p = source.placement;
    assert.ok(
      p.left >= 0 &&
        p.top >= 0 &&
        p.left + p.width <= 1600 &&
        p.top + p.height <= 1200,
    );
  }
  for (const width of [480, 800, 1200, 1600]) {
    const meta = await sharp(
      `frontend/public/artwork/${slug}-${width}.webp`,
    ).metadata();
    assert.equal(meta.width, width);
    assert.equal(meta.height, (width * 3) / 4);
    assert.equal(meta.format, "webp");
  }
}
console.log(
  `PASSED: 7 distinct scenes, ${products} original products, ${checkedPixels.toLocaleString()} opaque source pixels verified, 28 responsive WebP variants.`,
);
