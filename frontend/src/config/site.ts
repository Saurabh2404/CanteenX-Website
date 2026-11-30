export const site = {
  name: "ARDH SAINIK CANTEEN",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3001"),
  indexable:
    process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true" &&
    (!process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production"),
  address:
    "Ardh Sainik Canteen, Ground Floor, S.S Complex, Station Road Kanti, Near Kanti Block, Kanti, Muzaffarpur, Bihar",
  phone: "+91 73559 73262",
  mapsUrl: "https://maps.app.goo.gl/cGaMeUKuYxuXZrW26",
  reviewUrl: "https://www.google.com/maps?cid=1937612327649874251",
  hours: "Every day, 10:00 AM–8:30 PM",
  plusCode: "673R+5C Kanti Khurd, Bihar",
  facebookUrl: "https://www.facebook.com/profile.php?id=61593315582446",
  instagramUrl: "https://www.instagram.com/ardhsainikcanteenkanti/",
  youtubeUrl: "https://www.youtube.com/@ardhsainikcanteenkanti",
};
export const categories = [
  {
    slug: "food",
    name: "Food & snacks",
    hindi: "खाद्य पदार्थ और नाश्ता",
    detail: "Biscuits, nuts, cereals and packaged snacks",
    tone: "peach",
  },
  {
    slug: "beverages",
    name: "Beverages",
    hindi: "चाय और पेय पदार्थ",
    detail: "Tea, coffee and everyday drinks",
    tone: "cream",
  },
  {
    slug: "cooking-foods",
    name: "Cooking essentials",
    hindi: "रसोई का राशन",
    detail: "Rice, flour, pulses and oils",
    tone: "sage",
  },
  {
    slug: "cleaning",
    name: "Cleaning items",
    hindi: "सफाई का सामान",
    detail: "Laundry and home care",
    tone: "blue",
  },
  {
    slug: "cooking-items",
    name: "Kitchen & cookware",
    hindi: "रसोई के उपकरण",
    detail: "Kitchen tools, containers and everyday cookware",
    tone: "sand",
  },
  {
    slug: "personal-care",
    name: "Personal care",
    hindi: "व्यक्तिगत देखभाल",
    detail: "Soap, shampoo and skin care",
    tone: "rose",
  },
  {
    slug: "daily-items",
    name: "Daily items",
    hindi: "रोज़मर्रा की ज़रूरतें",
    detail: "Family and household essentials",
    tone: "lavender",
  },
];
