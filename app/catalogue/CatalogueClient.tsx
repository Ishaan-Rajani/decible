"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import type { Brand, Category, Product } from "@/lib/types";

const PAGE = 48;
type Sort = "featured" | "price-desc" | "price-asc" | "stock";

export default function CatalogueClient({
  products,
  categories,
  brands,
}: {
  products: Product[];
  categories: Category[];
  brands: Brand[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const category = params.get("category") ?? "";
  const brand = params.get("brand") ?? "";
  const sub = params.get("sub") ?? "";
  const q = params.get("q") ?? "";
  const sort = (params.get("sort") as Sort) ?? "featured";

  const [query, setQuery] = useState(q);
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setQuery(q), [q]);
  useEffect(() => setShown(PAGE), [category, brand, sub, q, sort]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k));
    const s = next.toString();
    router.push(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };

  // Debounced search-as-you-type
  useEffect(() => {
    if (query === q) return;
    const t = setTimeout(() => update({ q: query.trim() || null }), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const inCategory = useMemo(
    () => (category ? products.filter((p) => p.category === category) : products),
    [products, category]
  );

  const subcategories = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of inCategory) if (!brand || p.brandSlug === brand) m.set(p.subcategory, (m.get(p.subcategory) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [inCategory, brand]);

  const brandCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of inCategory) if (!sub || p.subcategory === sub) m.set(p.brandSlug, (m.get(p.brandSlug) ?? 0) + 1);
    return m;
  }, [inCategory, sub]);

  const items = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    let list = inCategory.filter(
      (p) =>
        (!brand || p.brandSlug === brand) &&
        (!sub || p.subcategory === sub) &&
        terms.every((t) =>
          `${p.brand} ${p.title} ${p.model} ${p.subcategory} ${p.series} ${p.description} ${p.finish}`.toLowerCase().includes(t)
        )
    );
    if (sort === "price-desc") list = [...list].sort((a, b) => (b.mrp ?? 0) - (a.mrp ?? 0));
    if (sort === "price-asc") list = [...list].sort((a, b) => (a.mrp ?? Infinity) - (b.mrp ?? Infinity));
    if (sort === "stock") list = [...list].sort((a, b) => b.stock - a.stock);
    return list;
  }, [inCategory, brand, sub, q, sort]);

  const activeCat = categories.find((c) => c.slug === category);
  const activeBrand = brands.find((b) => b.slug === brand);

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-10 sm:px-6 lg:px-10">
      {/* Heading */}
      <div className="border-b border-ash pb-8">
        <p className="eyebrow text-smoke">Catalogue{activeCat ? ` / ${activeCat.name}` : ""}</p>
        <h1 className="font-display mt-3 text-[44px] leading-[1.02] sm:text-[56px]">
          {activeCat?.name ?? (activeBrand ? activeBrand.name : "Everything in stock")}
        </h1>
        <p className="mt-3 max-w-[60ch] text-[15px] text-charcoal">
          {activeCat?.tagline ??
            (activeBrand
              ? `All ${activeBrand.name} models currently in our warehouse.`
              : "Every model below is physically in our warehouse. Filter by department, brand or type — or just search.")}
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        {/* Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-[130px] max-h-[calc(100vh-150px)] space-y-8 overflow-y-auto pb-10 pr-2">
            <FilterGroup title="Department">
              <FilterItem active={!category} onClick={() => update({ category: null, sub: null })} label="All departments" count={products.length} />
              {categories.map((c) => (
                <FilterItem
                  key={c.slug}
                  active={category === c.slug}
                  onClick={() => update({ category: c.slug, sub: null })}
                  label={c.name}
                  count={c.liveCount}
                />
              ))}
            </FilterGroup>

            {category && subcategories.length > 1 && (
              <FilterGroup title="Type">
                <FilterItem active={!sub} onClick={() => update({ sub: null })} label="All types" />
                {subcategories.map(([s, n]) => (
                  <FilterItem key={s} active={sub === s} onClick={() => update({ sub: sub === s ? null : s })} label={s} count={n} />
                ))}
              </FilterGroup>
            )}

            <FilterGroup title="Brand">
              <FilterItem active={!brand} onClick={() => update({ brand: null })} label="All brands" />
              {brands
                .filter((b) => brandCounts.has(b.slug) || b.slug === brand)
                .map((b) => (
                  <FilterItem
                    key={b.slug}
                    active={brand === b.slug}
                    onClick={() => update({ brand: brand === b.slug ? null : b.slug })}
                    label={b.name}
                    count={brandCounts.get(b.slug) ?? 0}
                  />
                ))}
            </FilterGroup>
          </div>
        </aside>

        <div>
          {/* Mobile department pills */}
          <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 lg:hidden">
            <Pill active={!category} onClick={() => update({ category: null, sub: null })}>All</Pill>
            {categories.map((c) => (
              <Pill key={c.slug} active={category === c.slug} onClick={() => update({ category: c.slug, sub: null })}>
                {c.name}
              </Pill>
            ))}
          </div>
          {category && subcategories.length > 1 && (
            <div className="no-scrollbar -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 lg:hidden">
              {subcategories.map(([s]) => (
                <Pill key={s} active={sub === s} onClick={() => update({ sub: sub === s ? null : s })} subtle>
                  {s}
                </Pill>
              ))}
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-full border border-ash bg-surface px-4 py-2 focus-within:border-charcoal">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-smoke" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.3-4.3" />
              </svg>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by model, series, finish…"
                className="w-full bg-transparent text-[14px] placeholder:text-smoke focus:outline-none"
                aria-label="Filter products"
              />
            </label>
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
              className="rounded-full border border-ash bg-surface px-4 py-2 text-[14px] focus:outline-none"
              aria-label="Sort"
            >
              <option value="featured">Sort: Recommended</option>
              <option value="price-desc">MRP: high to low</option>
              <option value="price-asc">MRP: low to high</option>
              <option value="stock">Most units in stock</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-[13px] text-smoke">
            <span>
              {items.length} {items.length === 1 ? "model" : "models"}
            </span>
            {(
              [
                activeBrand ? { label: activeBrand.name, clear: { brand: null } } : null,
                sub ? { label: sub, clear: { sub: null } } : null,
                q ? { label: `“${q}”`, clear: { q: null } } : null,
              ] as ({ label: string; clear: Record<string, null> } | null)[]
            )
              .filter((c) => c !== null)
              .map((chip) => {
                return (
                  <button
                    key={chip.label}
                    onClick={() => update(chip.clear)}
                    className="rounded-full bg-paper-2 px-3 py-1 text-charcoal hover:bg-ash"
                  >
                    {chip.label} ×
                  </button>
                );
              })}
          </div>

          {items.length > 0 ? (
            <>
              <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
                {items.slice(0, shown).map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
              {shown < items.length && (
                <div className="mt-12 text-center">
                  <button
                    onClick={() => setShown((s) => s + PAGE)}
                    className="rounded-full border border-charcoal px-6 py-3 text-[14px] hover:bg-ink hover:text-paper"
                  >
                    Show more ({items.length - shown} left)
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mt-8 rounded-card border border-ash bg-surface p-10 text-center">
              <p className="font-display text-[26px]">Nothing matches that.</p>
              <p className="mt-2 text-[14px] text-charcoal">
                Try a broader search — or{" "}
                <a href="/enquire" className="underline underline-offset-2">
                  ask us
                </a>
                ; we can often source it.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="eyebrow mb-3 text-smoke">{title}</p>
      <ul className="space-y-0.5">{children}</ul>
    </div>
  );
}

function FilterItem({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count?: number }) {
  return (
    <li>
      <button
        onClick={onClick}
        className={
          "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[14px] transition-colors " +
          (active ? "bg-ink text-paper" : "text-charcoal hover:bg-paper-2")
        }
      >
        <span className="truncate">{label}</span>
        {count != null && <span className={"ml-2 text-[12px] " + (active ? "text-paper/70" : "text-smoke")}>{count}</span>}
      </button>
    </li>
  );
}

function Pill({ active, onClick, children, subtle }: { active: boolean; onClick: () => void; children: React.ReactNode; subtle?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={
        "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[13px] " +
        (active ? "border-ink bg-ink text-paper" : subtle ? "border-ash bg-transparent text-charcoal" : "border-ash bg-surface text-ink")
      }
    >
      {children}
    </button>
  );
}
