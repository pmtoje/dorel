import type { Product } from "@/lib/products";

/** Generated fabric-style artwork used until real product photos are added (upload photos in the admin). */
export default function ProductArt({ product, className }: { product: Product; className?: string }) {
  const photo = product.images?.[0];
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={product.name} className={className} style={{ objectFit: "cover" }} />;
  }
  const [a, b, c = b] = product.colors;
  const id = `p-${product.slug}`;
  let pattern;
  switch (product.pattern) {
    case "waves":
      pattern = (
        <pattern id={id} width="40" height="40" patternUnits="userSpaceOnUse">
          <rect width="40" height="40" fill={a} />
          <path d="M0 20 Q10 5 20 20 T40 20" stroke={b} strokeWidth="6" fill="none" />
          <circle cx="20" cy="34" r="4" fill={c} />
        </pattern>
      );
      break;
    case "dots":
      pattern = (
        <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill={a} />
          <circle cx="7" cy="7" r="5" fill={b} />
          <circle cx="21" cy="21" r="5" fill={c} />
        </pattern>
      );
      break;
    case "diamonds":
      pattern = (
        <pattern id={id} width="32" height="32" patternUnits="userSpaceOnUse">
          <rect width="32" height="32" fill={a} />
          <path d="M16 3 L29 16 L16 29 L3 16 Z" fill="none" stroke={b} strokeWidth="2.5" />
          <circle cx="16" cy="16" r="3" fill={b} />
        </pattern>
      );
      break;
    case "stripes":
      pattern = (
        <pattern id={id} width="24" height="24" patternUnits="userSpaceOnUse">
          <rect width="24" height="24" fill={a} />
          <rect width="24" height="5" fill={b} />
          <rect y="12" width="24" height="2" fill={b} opacity="0.6" />
        </pattern>
      );
      break;
    case "lace":
      pattern = (
        <pattern id={id} width="36" height="36" patternUnits="userSpaceOnUse">
          <rect width="36" height="36" fill={b} />
          <circle cx="18" cy="18" r="10" fill="none" stroke={a} strokeWidth="2" />
          <circle cx="18" cy="18" r="4" fill="none" stroke={a} strokeWidth="1.5" />
          <circle cx="0" cy="0" r="6" fill="none" stroke={a} strokeWidth="1.5" />
          <circle cx="36" cy="36" r="6" fill="none" stroke={a} strokeWidth="1.5" />
        </pattern>
      );
      break;
    default:
      pattern = (
        <pattern id={id} width="60" height="60" patternUnits="userSpaceOnUse">
          <rect width="60" height="60" fill={a} />
          <path d="M30 10 L34 26 L50 30 L34 34 L30 50 L26 34 L10 30 L26 26 Z" fill={b} opacity="0.35" />
        </pattern>
      );
  }
  return (
    <svg viewBox="0 0 300 375" className={className} role="img" aria-label={product.name} preserveAspectRatio="xMidYMid slice">
      <defs>{pattern}</defs>
      <rect width="300" height="375" fill={`url(#${id})`} />
    </svg>
  );
}
