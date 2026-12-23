export const PATTERNS = ["waves", "dots", "diamonds", "stripes", "lace", "plain"] as const;

export type Category = "women" | "men" | "fabrics" | "accessories";

export type Product = {
  id?: number;
  slug: string;
  name: string;
  category: Category;
  price: number; // Naira; for fabrics this is per unit
  compareAt?: number;
  unit?: string; // e.g. "per 6 yards" for fabrics
  sizes?: string[];
  colors: string[]; // hex values used for the product art and swatches
  pattern: "waves" | "dots" | "diamonds" | "stripes" | "lace" | "plain";
  images?: string[]; // photo URLs; the first one replaces the generated art
  inStock?: boolean; // false = sold out
  description: string;
  details: string[];
  isNew?: boolean;
  featured?: boolean;
};

export const categories: { id: Category; label: string; blurb: string }[] = [
  { id: "women", label: "Women", blurb: "Dresses, kaftans, two-pieces and wrap skirts." },
  { id: "men", label: "Men", blurb: "Kaftans, agbada sets and tailored shirts." },
  { id: "fabrics", label: "Fabrics", blurb: "Ankara, Adire, lace, Aso-Oke and George — by the yard." },
  { id: "accessories", label: "Accessories", blurb: "Gele, caps, bags and finishing touches." },
];

const DRESS = ["XS", "S", "M", "L", "XL", "XXL"];
const MEN = ["S", "M", "L", "XL", "XXL", "3XL"];

/** Sample catalogue, loaded into the database the first time the store starts. */
export const seedProducts: Product[] = [
  {
    slug: "amaka-wrap-dress",
    name: "Amaka Ankara Wrap Dress",
    category: "women",
    price: 38500,
    sizes: DRESS,
    colors: ["#b5532a", "#1f1a2e", "#c99a3b"],
    pattern: "waves",
    description: "A flattering midi wrap dress in bold Ankara print, with flutter sleeves and a self-tie waist.",
    details: ["100% cotton wax print", "Midi length", "Self-tie waist", "Hand wash cold"],
    featured: true,
    isNew: true,
  },
  {
    slug: "zara-adire-kaftan",
    name: "Zara Adire Kaftan",
    category: "women",
    price: 32000,
    sizes: ["S/M", "L/XL", "XXL"],
    colors: ["#1e3a5f", "#e8eef5"],
    pattern: "diamonds",
    description: "Free-flowing kaftan in hand-dyed indigo Adire. Easy, breathable and made for warm days.",
    details: ["Hand-dyed cotton", "Relaxed fit", "Side slits", "Each piece is unique"],
    featured: true,
  },
  {
    slug: "tola-two-piece-set",
    name: "Tola Two-Piece Set",
    category: "women",
    price: 45000,
    compareAt: 52000,
    sizes: DRESS,
    colors: ["#2f6b4f", "#f2c14e"],
    pattern: "dots",
    description: "Cropped peplum top with matching wide-leg trousers in a vibrant print.",
    details: ["Cotton print", "Back zip top", "Elastic-back trousers", "Dry clean recommended"],
  },
  {
    slug: "ife-lace-gown",
    name: "Ifẹ Lace Evening Gown",
    category: "women",
    price: 95000,
    sizes: DRESS,
    colors: ["#7a2848", "#f3d9e1"],
    pattern: "lace",
    description: "Fitted mermaid gown in corded lace, fully lined, for weddings and owambe.",
    details: ["Corded lace with lining", "Mermaid silhouette", "Concealed back zip", "Dry clean only"],
    featured: true,
  },
  {
    slug: "chidi-embroidered-kaftan",
    name: "Chidi Embroidered Kaftan",
    category: "men",
    price: 42000,
    sizes: MEN,
    colors: ["#1f1a2e", "#c99a3b"],
    pattern: "plain",
    description: "Classic men's kaftan with gold neckline embroidery and matching trousers.",
    details: ["Cashmere-feel cotton blend", "Includes trousers", "Embroidered neckline", "Machine wash gentle"],
    featured: true,
    isNew: true,
  },
  {
    slug: "obi-agbada-set",
    name: "Obi Three-Piece Agbada",
    category: "men",
    price: 120000,
    sizes: MEN,
    colors: ["#e9e2d0", "#8a6a2f"],
    pattern: "stripes",
    description: "Full agbada set — flowing outer robe, inner kaftan and trousers — for big occasions.",
    details: ["Three pieces", "Hand-finished embroidery", "Made to order in 7 working days", "Dry clean only"],
  },
  {
    slug: "tunde-ankara-shirt",
    name: "Tunde Ankara Shirt",
    category: "men",
    price: 18500,
    sizes: MEN,
    colors: ["#c44536", "#1f1a2e", "#f2c14e"],
    pattern: "waves",
    description: "Short-sleeve camp-collar shirt in Ankara print. Smart enough for Fridays, easy for weekends.",
    details: ["100% cotton", "Camp collar", "Relaxed fit", "Machine wash cold"],
  },
  {
    slug: "ankara-wax-print-6-yards",
    name: "Premium Ankara Wax Print",
    category: "fabrics",
    price: 16000,
    unit: "per 6 yards",
    colors: ["#e07a1f", "#1f1a2e", "#2f6b4f"],
    pattern: "waves",
    description: "Bright, colourfast wax print cotton. Sold in 6-yard pieces.",
    details: ["100% cotton", "Width approx. 46 inches", "Colourfast", "Sold in 6-yard pieces"],
    featured: true,
  },
  {
    slug: "indigo-adire-2-yards",
    name: "Indigo Adire",
    category: "fabrics",
    price: 9500,
    unit: "per 2 yards",
    colors: ["#1e3a5f", "#dfe7f0"],
    pattern: "diamonds",
    description: "Hand-dyed Adire from Abeokuta in deep indigo. Sold in 2-yard pieces.",
    details: ["Hand-dyed cotton", "Natural variation in pattern", "Wash separately", "Sold in 2-yard pieces"],
    isNew: true,
  },
  {
    slug: "swiss-voile-lace-5-yards",
    name: "Swiss Voile Lace",
    category: "fabrics",
    price: 65000,
    unit: "per 5 yards",
    colors: ["#f5f0e6", "#c99a3b"],
    pattern: "lace",
    description: "Soft, breathable Swiss voile with embroidered and stoned detailing.",
    details: ["Cotton voile base", "Embroidered + stoned", "Sold in 5-yard pieces", "Dry clean recommended"],
    featured: true,
  },
  {
    slug: "aso-oke-set",
    name: "Aso-Oke Set (Gele & Ipele)",
    category: "fabrics",
    price: 48000,
    unit: "per set",
    colors: ["#7a2848", "#c99a3b"],
    pattern: "stripes",
    description: "Hand-woven Aso-Oke set — head tie and shoulder sash — for traditional ceremonies.",
    details: ["Hand-woven", "Set includes gele and ipele", "Custom colours on request", "Dry clean only"],
  },
  {
    slug: "george-wrapper",
    name: "George Wrapper",
    category: "fabrics",
    price: 55000,
    unit: "per 2 pieces",
    colors: ["#6b1d2a", "#e0b54a"],
    pattern: "dots",
    description: "Rich silk George with sequin detailing, sold as a two-piece wrapper set.",
    details: ["Silk blend", "Sequin detailing", "Two pieces", "Dry clean only"],
  },
  {
    slug: "auto-gele",
    name: "Ready-to-Wear Auto Gele",
    category: "accessories",
    price: 12000,
    colors: ["#c99a3b", "#1f1a2e"],
    pattern: "stripes",
    description: "Pre-tied gele that sits perfectly every time. Just put on and go.",
    details: ["Pre-tied and stitched", "Adjustable back", "One size"],
  },
  {
    slug: "ankara-tote",
    name: "Ankara Tote Bag",
    category: "accessories",
    price: 8500,
    colors: ["#b5532a", "#2f6b4f", "#f2c14e"],
    pattern: "dots",
    description: "Roomy, lined tote in leftover-cut Ankara — every bag is a little different.",
    details: ["Lined interior", "Inner pocket", "Approx. 40 × 35 cm"],
    isNew: true,
  },
];

