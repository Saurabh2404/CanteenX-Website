const descriptions: Record<string, string> = {
  food: "Haldiram Bhujiawala, Bikano, Unibic, Parle-G, Britannia and cashews in a festive snack display",
  beverages:
    "Pansari tea varieties, Tata Tea Gold, Real Gold, Bru and Horlicks varieties on a champagne display",
  "cooking-foods":
    "Pansari atta, three Zeeba rice varieties, mustard and refined oils, lentils and sugar in a pantry display",
  cleaning:
    "Surf Excel, Wheel, More Light, Tide, Ariel, Henko, Harpic, Exo and Pitambari household cleaners",
  "cooking-items":
    "Crystal induction, Junto two-burner cooktop and mixer, Milton copper bottle and electric kettle",
  "personal-care":
    "Garnier, Pond’s and Mamaearth face washes, Dettol and Cinthol soap, Sensodyne and body lotions",
  "daily-items":
    "Pampers, Johnson’s and Himalaya baby care with everyday incense in a family-care display",
};
export function CategoryArtwork({
  slug,
  name,
}: {
  slug: string;
  name: string;
}) {
  return (
    <img
      className="category-artwork"
      src={`/artwork/${slug}-800.webp`}
      srcSet={[480, 800, 1200, 1600]
        .map((width) => `/artwork/${slug}-${width}.webp ${width}w`)
        .join(", ")}
      sizes="(max-width: 640px) 90vw, (max-width: 1000px) 44vw, 29vw"
      alt={descriptions[slug] || name}
      width={1600}
      height={1200}
      loading="lazy"
      decoding="async"
    />
  );
}
