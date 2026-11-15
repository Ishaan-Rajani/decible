import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard, { ProductVisual } from "@/components/ProductCard";
import { getLiveProducts, getProduct, getRelated } from "@/lib/catalog";
import { priceLabel, stockLabel } from "@/lib/types";

export const dynamicParams = false;

export function generateStaticParams() {
  return getLiveProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProduct(slug);
  return { title: p ? `${p.brand} ${p.title} — DECIBEL` : "Product — DECIBEL" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const related = getRelated(product);

  const specs: [string, string][] = [
    ["Brand", product.brand],
    ["Model code", product.model],
    ["Department", product.categoryName],
    ["Type", product.subcategory],
    ...(product.series ? ([["Series", product.series]] as [string, string][]) : []),
    ...(product.finish ? ([["Finish", product.finish]] as [string, string][]) : []),
    ["Sold per", product.unit],
    ["MRP", priceLabel(product)],
    ["Units in stock", product.stock.toLocaleString("en-IN")],
  ];

  const description =
    product.blurb ||
    (product.description && product.description.toLowerCase() !== product.title.toLowerCase() ? product.description : "");

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 sm:px-6 lg:px-10">
      <p className="text-[13px] text-smoke">
        <Link href="/catalogue" className="hover:text-ink">Catalogue</Link>
        <span className="mx-2">/</span>
        <Link href={`/catalogue?category=${product.category}`} className="hover:text-ink">{product.categoryName}</Link>
        <span className="mx-2">/</span>
        <Link href={`/catalogue?category=${product.category}&sub=${encodeURIComponent(product.subcategory)}`} className="hover:text-ink">
          {product.subcategory}
        </Link>
      </p>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="group">
          <div className="aspect-square overflow-hidden rounded-[10px] ring-1 ring-black/5 lg:sticky lg:top-[130px]">
            <ProductVisual product={product} size="hero" />
          </div>
        </div>

        <div>
          <Link href={`/catalogue?brand=${product.brandSlug}`} className="eyebrow text-smoke hover:text-ink">
            {product.brand}
          </Link>
          <h1 className="font-display mt-3 text-[40px] leading-[1.05] sm:text-[52px]">{product.title}</h1>
          <p className="mt-2 font-mono text-[13px] text-smoke">{product.model}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <span className={"rounded-full px-3 py-1 text-[13px] " + (product.stock > 0 ? "bg-forest text-paper" : "bg-ash text-charcoal")}>
              ● {stockLabel(product.stock)}
            </span>
            <span className="rounded-full border border-ash px-3 py-1 text-[13px] text-charcoal">{product.subcategory}</span>
            {product.finish && <span className="rounded-full border border-ash px-3 py-1 text-[13px] text-charcoal">{product.finish}</span>}
          </div>

          <div className="mt-8 rounded-card border border-ash bg-surface p-6">
            <p className="text-[13px] text-smoke">{product.mrp ? "Maximum retail price" : "Pricing"}</p>
            <p className="font-display mt-1 text-[44px] leading-none">{priceLabel(product)}</p>
            <p className="mt-3 text-[13px] text-charcoal">
              Trade, project and volume pricing available — enquire for your best price. Taxes as applicable.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={`/enquire?product=${encodeURIComponent(product.slug)}`}
                className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-paper hover:bg-charcoal"
              >
                Enquire about this
              </Link>
              <Link href={`/catalogue?category=${product.category}`} className="rounded-full border border-ash px-6 py-3 text-[15px] hover:border-charcoal">
                More {product.categoryName}
              </Link>
            </div>
          </div>

          {description && <p className="mt-8 max-w-[60ch] text-[16px] leading-relaxed text-charcoal">{description}</p>}

          <div className="mt-10">
            <p className="eyebrow text-smoke">Details</p>
            <dl className="mt-4 divide-y divide-ash border-y border-ash">
              {specs.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3 text-[14px]">
                  <dt className="text-smoke">{k}</dt>
                  <dd className={"text-right " + (k === "Model code" ? "font-mono text-[13px]" : "")}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="pt-24">
          <p className="eyebrow text-smoke">Also in stock</p>
          <h2 className="font-display mt-3 text-[36px]">More {product.subcategory.toLowerCase()}</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
