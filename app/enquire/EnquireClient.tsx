"use client";

import Link from "next/link";
import { useState } from "react";
import { useSearchParams } from "next/navigation";

type Item = { slug: string; label: string; model: string; stock: number };

export interface Lead {
  name: string;
  phone: string;
  company: string;
  city: string;
  type: "single" | "project" | "dealer";
  products: string;
  notes: string;
}

/**
 * Single integration point for lead delivery.
 * TODO: point this at email / WhatsApp / a CRM before going live.
 */
async function submitLead(lead: Lead): Promise<void> {
  console.log("[decibel] enquiry:", lead);
}

const input =
  "mt-2 w-full rounded-md border border-ash bg-surface px-4 py-3 text-[15px] placeholder:text-smoke focus:border-charcoal focus:outline-none";

export default function EnquireClient({ products }: { products: Item[] }) {
  const params = useSearchParams();
  const pre = products.find((p) => p.slug === params.get("product"));
  const [sent, setSent] = useState(false);
  const [lead, setLead] = useState<Lead>({
    name: "",
    phone: "",
    company: "",
    city: "",
    type: params.get("type") === "project" ? "project" : "single",
    products: pre ? `${pre.label} (${pre.model}) — qty: ` : "",
    notes: "",
  });

  const set = (k: keyof Lead) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setLead({ ...lead, [k]: e.target.value });

  if (sent) {
    return (
      <div className="mx-auto max-w-[640px] px-4 pt-20 text-center">
        <p className="eyebrow text-brass">Enquiry received</p>
        <h1 className="font-display mt-4 text-[48px] leading-none">Thank you, {lead.name.split(" ")[0] || "there"}.</h1>
        <p className="mt-5 text-[16px] text-charcoal">
          We&apos;ll check the shelves against your list and come back on {lead.phone} with availability and your best price.
        </p>
        <Link href="/catalogue" className="mt-8 inline-block rounded-full bg-ink px-6 py-3 text-[15px] text-paper">
          Back to the catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6 lg:px-10">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        <div>
          <p className="eyebrow text-smoke">Enquire</p>
          <h1 className="font-display mt-3 text-[48px] leading-[1.02] sm:text-[60px]">
            Tell us what you need. <em className="text-brass">We&apos;ll price it.</em>
          </h1>
          <p className="mt-5 max-w-[46ch] text-[16px] text-charcoal">
            One pair of speakers or a full bill of quantities — send it over and we&apos;ll confirm stock and quote. Dealers,
            installers and integrators welcome.
          </p>
          <ul className="mt-8 space-y-4 text-[15px] text-charcoal">
            {[
              ["Live stock", "Every quote is checked against what's physically in the warehouse."],
              ["Volume pricing", "Better rates for project quantities and repeat trade buyers."],
              ["Pan-India dispatch", "Collect from us, or we ship to site."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4 border-t border-ash pt-4">
                <span className="w-36 shrink-0 font-medium text-ink">{t}</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await submitLead(lead);
            setSent(true);
          }}
          className="rounded-[10px] border border-ash bg-surface p-6 sm:p-8"
        >
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["single", "Buying for myself"],
                ["project", "Project / installation"],
                ["dealer", "Dealer / reseller"],
              ] as const
            ).map(([v, l]) => (
              <button
                type="button"
                key={v}
                onClick={() => setLead({ ...lead, type: v })}
                className={
                  "rounded-full border px-4 py-2 text-[13px] " +
                  (lead.type === v ? "border-ink bg-ink text-paper" : "border-ash text-charcoal hover:border-charcoal")
                }
              >
                {l}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className="text-[13px] text-charcoal">
              Full name
              <input required value={lead.name} onChange={set("name")} className={input} placeholder="Your name" />
            </label>
            <label className="text-[13px] text-charcoal">
              Phone (WhatsApp preferred)
              <input required type="tel" value={lead.phone} onChange={set("phone")} className={input} placeholder="+91" />
            </label>
            <label className="text-[13px] text-charcoal">
              Company <span className="text-smoke">(optional)</span>
              <input value={lead.company} onChange={set("company")} className={input} placeholder="Business name" />
            </label>
            <label className="text-[13px] text-charcoal">
              City
              <input required value={lead.city} onChange={set("city")} className={input} placeholder="Delivery city" />
            </label>
            <label className="text-[13px] text-charcoal sm:col-span-2">
              Products &amp; quantities
              <textarea
                required
                rows={4}
                value={lead.products}
                onChange={set("products")}
                className={input}
                placeholder={"e.g. Kasper KCS-N608T ceiling speaker × 40\nAudac COM24MK2 × 2"}
              />
            </label>
            <label className="text-[13px] text-charcoal sm:col-span-2">
              Anything else? <span className="text-smoke">(optional)</span>
              <textarea rows={3} value={lead.notes} onChange={set("notes")} className={input} placeholder="Venue size, timeline, budget…" />
            </label>
          </div>
          <button type="submit" className="mt-6 w-full rounded-full bg-ink px-6 py-3.5 text-[15px] font-medium text-paper hover:bg-charcoal sm:w-auto">
            Send enquiry
          </button>
          <p className="mt-3 text-[12px] text-smoke">We reply personally. No spam, no automated calls.</p>
        </form>
      </div>
    </div>
  );
}
