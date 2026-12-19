/**
 * WHITE-LABEL SETTINGS
 * Everything brand-specific lives here: change these values to rebrand the store.
 */
export const store = {
  name: "Dorel.ng",
  shortName: "Dorel",
  tagline: "Clothes & fabrics, made for every occasion.",
  description:
    "Dorel.ng sells ready-to-wear clothing and quality fabrics — Ankara, Adire, lace, Aso-Oke and more — delivered across Nigeria.",
  currency: "NGN",
  locale: "en-NG",
  contact: {
    email: "hello@dorel.ng",
    phone: "+234 800 000 0000",
    whatsapp: "2348000000000", // international format, digits only
    address: "Lagos, Nigeria",
    hours: "Mon – Sat, 9am – 6pm",
  },
  social: {
    instagram: "https://instagram.com/dorel.ng",
    tiktok: "https://tiktok.com/@dorel.ng",
    facebook: "https://facebook.com/dorel.ng",
  },
  shipping: {
    // Flat delivery fee per zone, in Naira
    zones: [
      { id: "lagos", label: "Lagos", fee: 3000, eta: "1–2 working days" },
      { id: "southwest", label: "South-West (outside Lagos)", fee: 5000, eta: "2–4 working days" },
      { id: "other", label: "Other states", fee: 7000, eta: "3–6 working days" },
      { id: "pickup", label: "Pickup in Lagos", fee: 0, eta: "Ready in 24 hours" },
    ],
    freeOver: 150000, // free delivery for orders at or above this subtotal (not pickup-dependent)
  },
  announcement: "Free delivery on orders over ₦150,000 · Nationwide shipping",
  colors: {
    ink: "#1f1a2e",
    accent: "#b5532a",
    accentSoft: "#f3e3d6",
    cream: "#faf6f0",
    gold: "#c99a3b",
  },
} as const;

export type ShippingZoneId = (typeof store.shipping.zones)[number]["id"];
