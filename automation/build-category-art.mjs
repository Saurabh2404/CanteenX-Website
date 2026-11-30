// Local, deterministic finishing: imagegen supplies sets; original photos supply labels.
// No database access, no network calls, no generated packaging or typography.
import fs from "node:fs/promises";
import sharp from "sharp";
import { createHash } from "node:crypto";

const manifestPath = "design-review/source-manifest.json";
const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
const layouts = {
  food: [
    [1475, 270, 485, 300, 400],
    [1174, 700, 480, 325, 390],
    [532, 1170, 480, 300, 395],
    [63, 230, 970, 280, 300],
    [76, 600, 930, 370, 205],
    [1127, 1040, 1000, 370, 205],
    [1036, 690, 1100, 330, 150],
    [49, 1370, 1000, 220, 255],
  ],
  beverages: [
    [200, 190, 650, 200, 350],
    [195, 490, 650, 210, 330],
    [196, 790, 650, 220, 345],
    [206, 1090, 650, 215, 350],
    [199, 1390, 650, 210, 345],
    [274, 170, 1040, 210, 290],
    [153, 470, 1035, 235, 335],
    [1301, 790, 1035, 190, 360],
    [985, 1090, 1040, 230, 330],
    [1114, 1390, 1040, 230, 330],
  ],
  cleaning: [
    [239, 210, 490, 205, 355],
    [244, 505, 490, 210, 315],
    [242, 800, 490, 210, 330],
    [1337, 1095, 490, 210, 330],
    [219, 1390, 490, 210, 325],
    [240, 310, 1020, 260, 390],
    [1503, 650, 1030, 220, 430],
    [1552, 1000, 1035, 210, 400],
    [1488, 1350, 1030, 240, 345],
  ],
  "daily-items": [
    [1295, 360, 490, 450, 365],
    [339, 650, 490, 160, 210],
    [345, 1330, 1040, 230, 410],
    [348, 280, 1060, 240, 380],
    [356, 660, 1055, 230, 350],
    [142, 1020, 1050, 250, 350],
  ],
  "cooking-foods": [
    [928, 260, 605, 285, 400],
    [22, 625, 605, 270, 455],
    [1414, 990, 605, 280, 455],
    [600, 1350, 605, 260, 420],
    [926, 210, 1040, 260, 375],
    [521, 1390, 1045, 250, 345],
    [5, 540, 1055, 310, 230],
    [3, 900, 1055, 310, 230],
    [1, 1160, 1050, 230, 255],
  ],
  "personal-care": [
    [495, 610, 665, 205, 355],
    [1289, 860, 665, 210, 370],
    [690, 1110, 665, 210, 340],
    [1403, 270, 920, 245, 460],
    [1375, 1390, 930, 245, 445],
    [314, 560, 1040, 260, 250],
    [310, 900, 1070, 280, 210],
    [1260, 1240, 1130, 410, 165],
  ],
  "cooking-items": [
    [1340, 490, 555, 760, 320],
    [1339, 1150, 600, 475, 440],
    [782, 1430, 1060, 160, 400],
    [1486, 390, 1050, 540, 390],
    [862, 980, 1070, 400, 420],
  ],
};

async function cutout(source) {
  let input = sharp(source.file);
  const meta = await input.metadata();
  if (source.crop) {
    const [x, y, w, h] = source.crop;
    input = input.extract({
      left: Math.round(x * meta.width),
      top: Math.round(y * meta.height),
      width: Math.floor(w * meta.width),
      height: Math.floor(h * meta.height),
    });
  }
  const { data, info } = await input
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map((i) =>
    Array.from(data.subarray(i * 4, i * 4 + 3)),
  );
  const visited = new Uint8Array(w * h),
    queue = new Int32Array(w * h);
  let head = 0,
    tail = 0;
  const background = (i) =>
    corners.some(
      (c) => Math.max(...c.map((v, k) => Math.abs(v - data[i * 4 + k]))) < 31,
    );
  const add = (i) => {
    if (!visited[i] && background(i)) {
      visited[i] = 1;
      queue[tail++] = i;
    }
  };
  for (let x = 0; x < w; x++) {
    add(x);
    add((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    add(y * w);
    add(y * w + w - 1);
  }
  while (head < tail) {
    const i = queue[head++],
      x = i % w,
      y = Math.floor(i / w);
    if (x) add(i - 1);
    if (x < w - 1) add(i + 1);
    if (y) add(i - w);
    if (y < h - 1) add(i + w);
  }
  let left = w,
    top = h,
    right = 0,
    bottom = 0;
  for (let i = 0; i < w * h; i++) {
    if (visited[i] && !source.silhouette) data[i * 4 + 3] = 0;
    else {
      left = Math.min(left, i % w);
      right = Math.max(right, i % w);
      top = Math.min(top, Math.floor(i / w));
      bottom = Math.max(bottom, Math.floor(i / w));
    }
  }
  if (right <= left || bottom <= top)
    throw Error(`Empty product mask: ${source.productId}`);
  let isolated = sharp(data, { raw: { width: w, height: h, channels: 4 } });
  if (source.silhouette) {
    const polygons = (source.silhouetteParts || [source.silhouette])
      .map(
        (shape) =>
          `<polygon points="${shape.map(([x, y]) => `${x * w},${y * h}`).join(" ")}" fill="white"/>`,
      )
      .join("");
    isolated = isolated.composite([
      {
        input: Buffer.from(`<svg width="${w}" height="${h}">${polygons}</svg>`),
        blend: "dest-in",
      },
    ]);
    left = Math.floor(Math.min(...source.silhouette.map((p) => p[0])) * w);
    top = Math.floor(Math.min(...source.silhouette.map((p) => p[1])) * h);
    right = Math.min(
      w - 1,
      Math.ceil(Math.max(...source.silhouette.map((p) => p[0])) * w),
    );
    bottom = Math.min(
      h - 1,
      Math.ceil(Math.max(...source.silhouette.map((p) => p[1])) * h),
    );
  }
  if (source.alphaPolygon) {
    const points = source.alphaPolygon
      .map(([x, y]) => `${x * w},${y * h}`)
      .join(" ");
    isolated = isolated.composite([
      {
        input: Buffer.from(
          `<svg width="${w}" height="${h}"><polygon points="${points}" fill="white"/></svg>`,
        ),
        blend: "dest-in",
      },
    ]);
  }
  if (source.holePolygon) {
    const points = source.holePolygon
      .map(([x, y], i) => `${i ? "L" : "M"}${x * w} ${y * h}`)
      .join(" ");
    isolated = sharp(await isolated.png().toBuffer()).composite([
      {
        input: Buffer.from(
          `<svg width="${w}" height="${h}"><path d="M0 0H${w}V${h}H0Z ${points} Z" fill="white" fill-rule="evenodd"/></svg>`,
        ),
        blend: "dest-in",
      },
    ]);
  }
  const buffer = await isolated
    .png()
    .toBuffer()
    .then((b) =>
      sharp(b)
        .extract({
          left,
          top,
          width: right - left + 1,
          height: bottom - top + 1,
        })
        .png()
        .toBuffer(),
    );
  await fs.writeFile(`design-review/cutouts/${source.productId}.png`, buffer);
  source.cutoutBounds = {
    left,
    top,
    width: right - left + 1,
    height: bottom - top + 1,
  };
  source.sha256 = createHash("sha256")
    .update(await fs.readFile(source.file))
    .digest("hex");
  source.finishing =
    "Original RGB product pixels, exterior-background mask, proportional resize only; no label regeneration";
  return buffer;
}

for (const [slug, placements] of Object.entries(layouts)) {
  const category = manifest.categories[slug],
    layers = [];
  for (const [id, cx, base, maxWidth, maxHeight] of placements) {
    const source = category.sources.find((s) => s.productId === id);
    if (!source) throw Error(`Missing ${slug}/${id}`);
    const product = await sharp(await cutout(source))
      .resize(maxWidth, maxHeight, { fit: "inside" })
      .png()
      .toBuffer();
    const m = await sharp(product).metadata(),
      left = Math.round(cx - m.width / 2),
      top = base - m.height;
    if (left < 0 || top < 0 || left + m.width > 1600 || base > 1200)
      throw Error(`Out of bounds: ${id}`);
    const shadow = Buffer.from(
      `<svg width="1600" height="1200"><defs><filter id="b"><feGaussianBlur stdDeviation="9"/></filter></defs><ellipse cx="${cx + 8}" cy="${base + 5}" rx="${m.width * 0.43}" ry="12" fill="#43250f" opacity=".23" filter="url(#b)"/></svg>`,
    );
    layers.push(
      { input: shadow, left: 0, top: 0 },
      { input: product, left, top },
    );
    source.placement = { left, top, width: m.width, height: m.height };
  }
  const master = `design-review/masters/${slug}-label-preserved.png`;
  await sharp(`design-review/sets/${slug}.png`)
    .resize(1600, 1200)
    .composite(layers)
    .png()
    .toFile(master);
  const variants = [];
  for (const width of [480, 800, 1200, 1600]) {
    const file = `${slug}-${width}.webp`;
    await sharp(master)
      .resize(width)
      .webp({ quality: 88, effort: 6 })
      .toFile(`frontend/public/artwork/${file}`);
    variants.push({ width, url: `/artwork/${file}` });
  }
  Object.assign(category, {
    master: master.replace("design-review/", ""),
    set: `sets/${slug}.png`,
    variants,
    width: 1600,
    height: 1200,
    status: "local-original-label-composite",
    packagingQA:
      "Product faces are original source pixels; source resolution and source labelling limitations remain. No AI-generated packaging used.",
  });
  console.log(
    `${slug}: ${placements.length} original products, one cohesive image`,
  );
}
manifest.stage = "local-redesign-awaiting-deployment-approval";
await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
