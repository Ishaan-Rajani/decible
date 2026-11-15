// Shared types + formatting helpers (safe to import from client components).

export interface Category {
  slug: string;
  name: string;
  tagline: string;
  liveCount: number; // models with stock > 0
  units: number; // total units in stock
}

export interface Brand {
  slug: string;
  name: string;
  liveCount: number;
}

export interface Product {
  slug: string;
  brand: string;
  brandSlug: string;
  category: string; // category slug
  categoryName: string;
  subcategory: string;
  series: string;
  model: string;
  title: string;
  description: string;
  blurb: string;
  finish: string;
  unit: "Piece" | "Pair" | "Set";
  mrp: number | null;
  stock: number;
  imageUrl: string | null;
  featured: boolean;
}

export const formatINR = (n: number) => {
  // Indian digit grouping: 3,50,000
  const s = Math.round(n).toString();
  if (s.length <= 3) return "₹" + s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return "₹" + rest + "," + last3;
};

export const stockLabel = (n: number) =>
  n <= 0 ? "Out of stock" : n === 1 ? "1 unit left" : `${n.toLocaleString("en-IN")} in stock`;

export const priceLabel = (p: Pick<Product, "mrp" | "unit">) =>
  p.mrp ? `${formatINR(p.mrp)}${p.unit === "Pair" ? " / pair" : ""}` : "Price on request";
