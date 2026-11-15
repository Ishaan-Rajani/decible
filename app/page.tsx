import Image from "next/image";
import Link from "next/link";
import Glyph, { CATEGORY_TONE, categoryGlyph } from "@/components/Glyph";
import ProductCard from "@/components/ProductCard";
import { getBrands, getCategories, getFeatured, getLiveProducts, getStats } from "@/lib/catalog";
import { priceLabel } from "@/lib/types";

export default function Home() {
  const stats = getStats();
  const categories = getCategories();
  const brands = getBrands();
  const featured = getFeatured(8);
  const deepStock = getLiveProducts()
    .filter((p) => ["installation-audio", "cables-connectors", "lighting"].includes(p.category) && p.mrp)
    .sort((a, b) => b.stock - a.stock)
    .filter((p, i, all) => all.findIndex((x) => x.subcategory === p.subcategory) === i) // one per type
    .slice(0, 6);

  return (
    <div>
      {/* ---------- Hero — full-bleed photo, bottom-left serif headline ---------- */}
      <section className="relative h-[560px] w-full overflow-hidden lg:h-[640px]">
        <Image
          src="/hero/hero.jpg"
          alt="Headphones on a bright, uncluttered desk"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-paper/90 via-paper/75 to-paper/40 lg:from-paper/85 lg:via-paper/40 lg:to-transparent" />
        <div className="relative mx-auto flex h-full max-w-[1320px] items-end px-4 pb-14 sm:px-6 lg:px-10">
          <div>
            <p className="eyebrow text-charcoal">Warehouse catalogue · {stats.brands} brands</p>
            <h1 className="font-display mt-4 max-w-[17ch] text-[40px] leading-[1.08] text-ink sm:text-[52px] lg:text-[60px]">
              Serious sound, <em className="text-brass">already on the shelf.</em>
            </h1>
            <span className="rule mt-5" />
            <p className="mt-5 max-w-[50ch] text-[17px] text-charcoal">
              Pro audio, hi-fi, home cinema and installation gear — {stats.models} models and{" "}
              {stats.units.toLocaleString("en-IN")} units in stock, ready to quote and dispatch.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/catalogue" className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-paper hover:bg-charcoal">
                Browse the catalogue
              </Link>
              <Link href="/enquire" className="rounded-full border border-ink px-6 py-3 text-[15px] text-ink hover:bg-ink hover:text-paper">
                Trade &amp; project enquiry
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Brand marquee ---------- */}
      <section className="overflow-hidden border-b border-ash bg-surface py-5" aria-label="Brands in stock">
        <div className="marquee flex w-max gap-14 whitespace-nowrap">
          {[...brands, ...brands].map((b, i) => (
            <Link
              key={b.slug + i}
              href={`/catalogue?brand=${b.slug}`}
              className="text-[15px] font-semibold uppercase tracking-[0.22em] text-smoke hover:text-ink"
              tabIndex={i >= brands.length ? -1 : 0}
            >
              {b.name}
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      <section className="mx-auto max-w-[1320px] px-4 pt-20 sm:px-6 lg:px-10">
        <SectionHead eyebrow="Shop by category" title="Ten departments, one warehouse" />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => {
            const tone = CATEGORY_TONE[c.slug];
            const img = CATEGORY_IMAGE[c.slug];
            return (
              <Link
                key={c.slug}
                href={`/catalogue?category=${c.slug}`}
                className="group flex flex-col overflow-hidden rounded-card border border-ash bg-surface"
              >
                <div className="relative aspect-square overflow-hidden" style={{ backgroundColor: "#fff", color: tone?.ink }}>
                  {img ? (
                    <Image src={img} alt={c.name} fill sizes="(min-width: 1024px) 20vw, 50vw" className="object-contain p-5 transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <Glyph kind={categoryGlyph(c.slug)} className="h-[45%] w-[45%] transition-transform duration-500 group-hover:scale-110" />
                    </div>
                  )}
                  <span className="eyebrow absolute left-3 top-3 rounded-full bg-paper/90 px-2 py-0.5 text-[10px] text-charcoal">{c.liveCount} models</span>
                </div>
                <div className="border-t border-ash p-4">
                  <p className="font-display text-[21px] leading-[1.05] text-ink">{c.name}</p>
                  <p className="mt-1 text-[12px] text-smoke">{c.units.toLocaleString("en-IN")} units in stock</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ---------- Flagships ---------- */}
      <section className="mx-auto max-w-[1320px] px-4 pt-24 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Flagships" title="The pieces worth the visit" />
          <Link href="/catalogue" className="text-[14px] underline underline-offset-4">See everything</Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* ---------- Trade band ---------- */}
      <section className="grain mt-24 bg-forest text-paper">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-10">
          <div>
            <p className="eyebrow text-brass-soft">For installers &amp; integrators</p>
            <h2 className="font-display mt-4 text-[40px] leading-[1.05] lg:text-[52px]">
              Fitting out a hotel, office or auditorium? <em className="text-brass-soft">We have the depth.</em>
            </h2>
            <p className="mt-5 max-w-[46ch] text-[16px] text-[#c9d1cc]">
              Ceiling speakers by the hundred, cable by the reel, lighting by the pallet. Send your BOQ and
              we&apos;ll quote against live stock — no back-orders, no surprises.
            </p>
            <Link href="/enquire?type=project" className="mt-8 inline-block rounded-full bg-paper px-6 py-3 text-[15px] font-medium text-ink hover:bg-brass-soft">
              Send a project enquiry
            </Link>
          </div>
          <div className="rounded-[10px] border border-white/10 bg-white/[0.03]">
            <p className="eyebrow border-b border-white/10 px-5 py-3 text-[10px] text-smoke">Deepest stock right now</p>
            <ul>
              {deepStock.map((p) => (
                <li key={p.slug} className="border-b border-white/10 last:border-0">
                  <Link href={`/product/${p.slug}`} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.04]">
                    <span className="font-display w-16 shrink-0 text-[30px] leading-none text-brass-soft">{p.stock}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px]">{p.brand} {p.title}</span>
                      <span className="block text-[12px] text-smoke">{p.subcategory}</span>
                    </span>
                    <span className="hidden shrink-0 text-[13px] text-[#c9d1cc] sm:block">{priceLabel(p)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="mx-auto max-w-[1320px] px-4 pt-24 sm:px-6 lg:px-10">
        <SectionHead eyebrow="How buying works" title="Three steps, no guesswork" />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            ["01", "Find it", "Every listing shows the real units on hand, MRP and finish — straight from our warehouse sheets."],
            ["02", "Enquire", "Tell us what you need and how many. Single pieces or a full BOQ, we answer with your best price."],
            ["03", "Collect or ship", "Stock is already here, so orders move quickly — pick up, or we dispatch across India."],
          ].map(([n, t, d]) => (
            <div key={n} className="rounded-card border border-ash bg-surface p-7">
              <p className="eyebrow text-brass">{n}</p>
              <p className="font-display mt-6 text-[28px] leading-none">{t}</p>
              <p className="mt-3 text-[14px] text-charcoal">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Brands ---------- */}
      <section className="mx-auto max-w-[1320px] px-4 pt-24 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHead eyebrow="Brands" title="Who's on the shelves" />
          <Link href="/brands" className="text-[14px] underline underline-offset-4">All brands</Link>
        </div>
        <div className="mt-10 grid grid-cols-2 border-l border-t border-ash sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => (
            <Link
              key={b.slug}
              href={`/catalogue?brand=${b.slug}`}
              className="group flex aspect-[1.6/1] flex-col justify-between border-b border-r border-ash p-4 hover:bg-surface"
            >
              <span className="text-[15px] font-semibold uppercase tracking-[0.14em] text-ink">{b.name}</span>
              <span className="text-[12px] text-smoke group-hover:text-ink">{b.liveCount} models →</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

// One verified product photo per department (files in /public/products).
const CATEGORY_IMAGE: Record<string, string | undefined> = {
  "pa-live-sound": "/products/ld-maui-28-g2.jpg",
  "installation-audio": "/products/audac-cali660.png",
  "amplifiers-processing": "/products/audac-sma750.jpg",
  "microphones-wireless": "/products/ld-u505-bph.jpg",
  "hi-fi": "/products/elac-debut-f62.jpg",
  "home-cinema": "/products/jvc-dla-np5.jpg",
  headphones: "/products/pioneer-se-c7bt.jpg",
  "cables-connectors": "/products/inakustik-exzellenz-hdmi.webp",
  "stands-accessories": "/products/gravity-gsp4722b.jpg",
};

function SectionHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="eyebrow text-smoke">{eyebrow}</p>
      <h2 className="font-display mt-3 text-[36px] leading-[1.05] sm:text-[44px]">{title}</h2>
    </div>
  );
}
