import test from "node:test";
import assert from "node:assert/strict";
import { selectHomeFavourites } from "../src/utils/homeFavourites.js";
test("homepage selects requested packs without substituting jars or other weights", () => {
  const names = [
    "Pansari Mustard Oil 5Ltr Jar",
    "Pansari Mustard Oil 500ml Pouch",
    "Nature Fresh Soya Refine Pouch 910gm",
    "Real Gold 750g",
    "Real Gold 500gm",
    "Horlicks 500gm Refill",
    "Horlicks 800gm Pouch",
    "Dabur Chyawanprash 1Kg",
  ];
  const products = names.map((name) => ({ name, image: "/image" }));
  assert.deepEqual(
    selectHomeFavourites(products).map((p) => p.name),
    [names[1], names[2], names[4], names[6], names[7]],
  );
  assert.deepEqual(selectHomeFavourites([]), []);
});
