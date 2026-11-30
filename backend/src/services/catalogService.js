import { selectHomeFavourites } from "../utils/homeFavourites.js";
import { getHeroMetadata } from "./heroService.js";
import { createSnapshotCache } from "../utils/snapshotCache.js";
import {
  decodeProductImage,
  publicProduct,
  uniqueCategoryPhotos,
  mongoImageVersion,
} from "../utils/images.js";
import { connectDatabase } from "../config/database.js";
import Product from "../models/Product.js";
import Sale from "../models/Sale.js";
import {
  classifyProduct,
  discount,
  discountedBestSellers,
} from "../utils/catalogRules.js";
let popularity;
const imageKey = {
  $toString: { $toHashedIndexKey: { $ifNull: ["$image", ""] } },
};
async function readCatalog() {
  await connectDatabase();
  // Hash images inside MongoDB; never transfer the entire encoded inventory
  // just to render a page. This aggregation performs no database writes.
  const records = await Product.aggregate([
    {
      $project: {
        _id: 1,
        productId: 1,
        name: 1,
        selling: 1,
        mrp: 1,
        imageKey,
        hasImage: {
          $regexMatch: {
            input: { $ifNull: ["$image", ""] },
            regex: "^data:image/(webp|png|jpeg);base64,",
          },
        },
      },
    },
  ]).option({ maxTimeMS: 8000 });
  let popularityAvailable = true;
  try {
    if (!popularity || popularity.expires < Date.now()) {
      const rows = await Sale.aggregate([
        { $match: { date: { $gte: new Date(Date.now() - 90 * 86400000) } } },
        { $unwind: "$items" },
        {
          $project: {
            product: "$items.product",
            net: {
              $max: [
                0,
                {
                  $subtract: [
                    "$items.quantity",
                    { $ifNull: ["$items.returned", 0] },
                  ],
                },
              ],
            },
          },
        },
        { $match: { net: { $gt: 0 } } },
        {
          $group: {
            _id: "$product",
            units: { $sum: "$net" },
            frequency: { $sum: 1 },
          },
        },
        { $sort: { units: -1, frequency: -1, _id: 1 } },
      ]).option({ maxTimeMS: 5000 });
      popularity = {
        expires: Date.now() + 60000,
        ranks: new Map(rows.map((r, i) => [String(r._id), i + 1])),
      };
    }
  } catch (error) {
    // Keep the last successful ISR page instead of publishing an empty catalogue.
    throw error;
  }
  const products = records
    .filter(
      (p) =>
        typeof p.name === "string" &&
        Number.isFinite(p.selling) &&
        Number.isFinite(p.mrp),
    )
    .map((p) => ({
      slug: String(p.productId ?? p._id),
      name: p.name,
      category: classifyProduct(p.name),
      unit: "",
      price: p.selling,
      mrp: p.mrp,
      discount: discount(p.selling, p.mrp),
      popularityRank: popularityAvailable
        ? (popularity?.ranks.get(String(p._id)) ?? 0)
        : 0,
      image: p.hasImage
        ? `/api/images/products/${p.productId ?? p._id}/${mongoImageVersion(p.imageKey)}`
        : "",
    }));
  products.sort(
    (a, b) =>
      (a.popularityRank || Infinity) - (b.popularityRank || Infinity) ||
      a.name.localeCompare(b.name),
  );
  return { products, popularityAvailable };
}
// Shared even when Next bundles this service into multiple server modules.
const snapshot = (globalThis.__canteenWebsiteCatalog ??=
  createSnapshotCache(readCatalog));
export async function getCatalog() {
  return snapshot.get();
}
export async function getPublicCatalog() {
  const data = await getCatalog();
  return {
    products: data.popularityAvailable
      ? discountedBestSellers(data.products).map(publicProduct)
      : [],
    popularityAvailable: data.popularityAvailable,
  };
}
export async function getHomeData() {
  const data = await getCatalog();
  const heroImage = await getHeroMetadata();
  return {
    heroImage,
    categoryProducts: uniqueCategoryPhotos(data.products),
    bestSellers: data.popularityAvailable
      ? selectHomeFavourites(discountedBestSellers(data.products)).map(
          publicProduct,
        )
      : [],
  };
}
const imageSnapshots = (globalThis.__canteenWebsiteImages ??= new Map());
export async function getProductImage(slug, version) {
  if (!/^(\d+|[a-f\d]{24})$/i.test(slug)) return null;
  let cache = imageSnapshots.get(slug);
  if (!cache) {
    cache = createSnapshotCache(async () => {
      const connection = await connectDatabase();
      const match = /^\d+$/.test(slug)
        ? { productId: Number(slug) }
        : { _id: new connection.base.Types.ObjectId(slug) };
      const [record] = await Product.aggregate([
        { $match: match },
        { $limit: 1 },
        { $project: { image: 1, imageKey } },
      ]).option({ maxTimeMS: 5000 });
      const image = decodeProductImage(record?.image);
      return image
        ? {
            ...image,
            legacyVersion: image.version,
            version: mongoImageVersion(record.imageKey),
          }
        : null;
    });
    if (imageSnapshots.size >= 200)
      imageSnapshots.delete(imageSnapshots.keys().next().value);
    imageSnapshots.set(slug, cache);
  }
  const current = await cache.get({ allowStale: true });
  for (const image of [current, cache.previous()]) {
    if (!image) continue;
    if (!version || version === image.version) return image;
    if (version === image.legacyVersion) return { ...image, version };
  }
  return null;
}
