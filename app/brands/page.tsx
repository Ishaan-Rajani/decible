import Link from "next/link";
import { getBrands, getLiveProducts } from "@/lib/catalog";

export const metadata = { title: "Brands — DECIBEL" };

export default function BrandsPage() {
  const brands = getBrands();
  const products = getLiveProducts();
  const departments = (slug: string) => [...new Set(products.filter((p) => p.brandSlug === slug).map((p) => p.categoryName))];
  const units = (slug: string) => products.filter((p) => p.brandSlug === slug).reduce((n, p) => n + p.stock, 0);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-10">
      <p className="eyebrow text-smoke">Brands</p>
      <h1 className="font-display mt-3 text-[48px] leading-[1.02] sm:text-[60px]">{brands.length} brands, all in stock</h1>
      <div className="mt-12 grid gap-px overflow-hidden rounded-[10px] border border-ash bg-ash sm:grid-cols-2 lg:grid-cols-3">
        {brands.map((b) => (
          <Link key={b.slug} href={`/catalogue?brand=${b.slug}`} className="group flex flex-col bg-paper p-7 hover:bg-surface">
            <span className="text-[20px] font-semibold uppercase tracking-[0.16em]">{b.name}</span>
            <span className="mt-3 text-[13px] text-charcoal">{departments(b.slug).join(" · ")}</span>
            <span className="mt-6 flex items-baseline justify-between text-[13px] text-smoke">
              <span>
                {b.liveCount} models · {units(b.slug).toLocaleString("en-IN")} units
              </span>
              <span className="text-ink transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
