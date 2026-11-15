import Link from "next/link";
import { getCategories, getStats } from "@/lib/catalog";

export const metadata = { title: "About — DECIBEL" };

export default function AboutPage() {
  const stats = getStats();
  const categories = getCategories();
  return (
    <div>
      <div className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-10">
        <p className="eyebrow text-smoke">About</p>
        <h1 className="font-display mt-3 max-w-[18ch] text-[48px] leading-[1.02] sm:text-[64px]">
          A catalogue built from <em className="text-brass">what&apos;s actually here.</em>
        </h1>
        <div className="mt-10 grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div className="max-w-[62ch] space-y-5 text-[17px] leading-relaxed text-charcoal">
            <p>
              Decibel supplies professional audio, hi-fi, home cinema, installation sound, cabling and architectural
              lighting. We work with homeowners and hobbyists, and just as often with installers, integrators and
              dealers kitting out entire buildings.
            </p>
            <p>
              The catalogue you&apos;re browsing is generated directly from our warehouse stock sheets. If a model is
              listed, it&apos;s on the shelf — with the unit count right there on the page. When it sells out, it comes
              down.
            </p>
            <p>
              Prices are shown at MRP. Ask us for trade, project or volume pricing; we&apos;ll quote against live stock.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-[10px] border border-ash bg-ash">
            {[
              [stats.models.toLocaleString("en-IN"), "models in stock"],
              [stats.units.toLocaleString("en-IN"), "units on hand"],
              [String(stats.brands), "brands"],
              [String(categories.length), "departments"],
            ].map(([n, l]) => (
              <div key={l} className="bg-surface p-6">
                <dt className="font-display text-[44px] leading-none">{n}</dt>
                <dd className="mt-2 text-[13px] text-smoke">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <section className="grain mt-24 bg-forest text-paper">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-4 py-16 sm:px-6 lg:px-10">
          <h2 className="font-display max-w-[24ch] text-[36px] leading-[1.1]">
            Have a list? Send it over and we&apos;ll check it against the shelves.
          </h2>
          <Link href="/enquire" className="rounded-full bg-paper px-6 py-3 text-[15px] font-medium text-ink hover:bg-brass-soft">
            Start an enquiry
          </Link>
        </div>
      </section>
    </div>
  );
}
