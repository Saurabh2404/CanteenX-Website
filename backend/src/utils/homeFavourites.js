// Match merchandising choices against live inventory; never store SKU data here.
export function selectHomeFavourites(products) {
  const choices = [
    /pansari.*mustard.*pouch/i,
    /nature.*fresh.*refin.*pouch/i,
    /real\s*gold\s*500\s*g/i,
    /horlicks\s*800\s*g.*pouch/i,
    /dabur.*chyawanprash/i,
  ];
  return choices.flatMap((pattern) => {
    const matches = products.filter((p) => pattern.test(p.name));
    const product = matches.find((p) => p.image) || matches[0];
    return product ? [product] : [];
  });
}
