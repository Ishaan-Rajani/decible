"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type Cat = { slug: string; name: string };

function CategoryNav({ categories }: { categories: Cat[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = pathname === "/catalogue" ? params.get("category") : null;
  return (
    <nav className="no-scrollbar flex items-center gap-1 overflow-x-auto whitespace-nowrap py-2">
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/catalogue?category=${c.slug}`}
          className={
            "rounded-full px-3 py-1.5 text-[13px] transition-colors " +
            (active === c.slug ? "bg-ink text-paper" : "text-charcoal hover:bg-paper-2 hover:text-ink")
          }
        >
          {c.name}
        </Link>
      ))}
    </nav>
  );
}

export default function Header({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(q.trim() ? `/catalogue?q=${encodeURIComponent(q.trim())}` : "/catalogue");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ash bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1320px] items-center gap-5 px-4 py-3.5 sm:px-6 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Decibel home">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            {[3, 7, 11, 15, 19].map((x, i) => (
              <rect key={x} x={x} y={[9, 5, 2, 6, 10][i]} width="2" height={24 - 2 * [9, 5, 2, 6, 10][i]} rx="1" fill="currentColor" />
            ))}
          </svg>
          <span className="text-[15px] font-semibold tracking-[0.32em]">DECIBEL</span>
        </Link>

        <form onSubmit={submit} className="hidden flex-1 md:block">
          <label className="mx-auto flex max-w-[520px] items-center gap-3 rounded-full border border-ash bg-surface px-4 py-2 focus-within:border-charcoal">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-smoke" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search model, brand or product — e.g. MAUI, Tribe, HDMI"
              className="w-full bg-transparent text-[14px] placeholder:text-smoke focus:outline-none"
              aria-label="Search the catalogue"
            />
          </label>
        </form>

        <nav className="ml-auto hidden items-center gap-6 text-[14px] sm:flex">
          <Link href="/catalogue" className="text-charcoal hover:text-ink">Catalogue</Link>
          <Link href="/brands" className="text-charcoal hover:text-ink">Brands</Link>
          <Link href="/about" className="text-charcoal hover:text-ink">About</Link>
          <Link href="/enquire" className="rounded-full bg-ink px-4 py-2 text-paper hover:bg-charcoal">
            Enquire
          </Link>
        </nav>

        <button
          className="ml-auto rounded-full border border-ash px-3 py-1.5 text-[13px] sm:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
        >
          Menu
        </button>
      </div>

      {open && (
        <div className="border-t border-ash px-4 py-4 sm:hidden">
          <form onSubmit={submit}>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search the catalogue"
              className="w-full rounded-full border border-ash bg-surface px-4 py-2.5 text-[14px] focus:outline-none"
            />
          </form>
          <div className="mt-4 grid gap-3 text-[15px]">
            <Link href="/catalogue">Catalogue</Link>
            <Link href="/brands">Brands</Link>
            <Link href="/about">About</Link>
            <Link href="/enquire">Enquire</Link>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1320px] px-2 sm:px-4 lg:px-8">
        <Suspense>
          <CategoryNav categories={categories} />
        </Suspense>
      </div>
    </header>
  );
}
