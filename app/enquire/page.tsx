import { Suspense } from "react";
import EnquireClient from "./EnquireClient";
import { getLiveProducts } from "@/lib/catalog";

export const metadata = { title: "Enquire — DECIBEL" };

export default function EnquirePage() {
  const products = getLiveProducts().map((p) => ({
    slug: p.slug,
    label: `${p.brand} ${p.title}`,
    model: p.model,
    stock: p.stock,
  }));
  return (
    <Suspense>
      <EnquireClient products={products} />
    </Suspense>
  );
}
