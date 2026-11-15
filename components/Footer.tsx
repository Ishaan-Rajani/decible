import Link from "next/link";

export default function Footer({ categories }: { categories: { slug: string; name: string }[] }) {
  return (
    <footer className="grain mt-24 bg-night text-[#cfc9bf]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-16 sm:px-6 md:grid-cols-[2fr_1fr_1fr_1fr] lg:px-10">
        <div>
          <p className="text-[15px] font-semibold tracking-[0.32em] text-paper">DECIBEL</p>
          <p className="font-display mt-5 max-w-[22ch] text-[30px] leading-[1.15] text-paper">
            Sound, cinema and install gear — <em className="text-brass-soft">on the shelf, not on order.</em>
          </p>
        </div>
        <div>
          <p className="eyebrow text-smoke">Shop</p>
          <ul className="mt-4 space-y-2 text-[14px]">
            {categories.slice(0, 5).map((c) => (
              <li key={c.slug}>
                <Link href={`/catalogue?category=${c.slug}`} className="hover:text-paper">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-smoke">More</p>
          <ul className="mt-4 space-y-2 text-[14px]">
            {categories.slice(5).map((c) => (
              <li key={c.slug}>
                <Link href={`/catalogue?category=${c.slug}`} className="hover:text-paper">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow text-smoke">Company</p>
          <ul className="mt-4 space-y-2 text-[14px]">
            <li><Link href="/about" className="hover:text-paper">About us</Link></li>
            <li><Link href="/brands" className="hover:text-paper">Brands</Link></li>
            <li><Link href="/enquire" className="hover:text-paper">Trade &amp; project enquiries</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-3 px-4 py-5 text-[12px] text-smoke sm:px-6 lg:px-10">
          <p>© 2026 Decibel. Prices shown are MRP; taxes as applicable.</p>
          <p>Stock levels updated from warehouse sheets.</p>
        </div>
      </div>
    </footer>
  );
}
