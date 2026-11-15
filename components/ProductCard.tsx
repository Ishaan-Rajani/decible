import Image from "next/image";
import Link from "next/link";
import Glyph, { CATEGORY_TONE, glyphFor } from "@/components/Glyph";
import { type Product, priceLabel, stockLabel } from "@/lib/types";

export function ProductVisual({ product, size = "card" }: { product: Product; size?: "card" | "hero" }) {
  const tone = CATEGORY_TONE[product.category] ?? { bg: "#e9e4dc", ink: "#4a4540" };
  return (
    <div
      className="relative flex h-full w-full items-center justify-center overflow-hidden"
      style={product.imageUrl ? { backgroundColor: "#ffffff" } : { backgroundColor: tone.bg, color: tone.ink }}
    >
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={`${product.brand} ${product.title}`}
          fill
          sizes={size === "hero" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
          className={"object-contain transition-transform duration-500 group-hover:scale-[1.04] " + (size === "hero" ? "p-10" : "p-6")}
          priority={size === "hero"}
        />
      ) : (
        <>
          <span
            className={
              "pointer-events-none absolute select-none font-semibold uppercase leading-none opacity-[0.07] " +
              (size === "hero" ? "text-[120px] tracking-[-0.04em]" : "text-[64px] tracking-[-0.03em]")
            }
          >
            {product.brand.split(" ")[0]}
          </span>
          <Glyph
            kind={glyphFor(product.subcategory, product.category)}
            className={
              "relative transition-transform duration-500 group-hover:scale-[1.06] " +
              (size === "hero" ? "h-[46%] w-[46%]" : "h-[44%] w-[44%]")
            }
          />
        </>
      )}
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const low = product.stock > 0 && product.stock <= 2;
  return (
    <Link href={`/product/${product.slug}`} className="group flex flex-col">
      <div className="relative aspect-[4/3.4] overflow-hidden rounded-card ring-1 ring-black/5">
        <ProductVisual product={product} />
        <span className="eyebrow absolute left-3 top-3 text-[10px] opacity-80">{product.brand}</span>
        <span
          className={
            "absolute right-3 top-3 rounded-full px-2 py-0.5 text-[11px] " +
            (low ? "bg-ink text-paper" : "bg-surface/80 text-charcoal")
          }
        >
          {stockLabel(product.stock)}
        </span>
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[12px] text-smoke">
          {product.subcategory}
          {product.finish ? ` · ${product.finish}` : ""}
        </p>
        <p className="mt-0.5 text-[15px] font-medium leading-snug text-ink group-hover:underline group-hover:underline-offset-4">
          {product.title}
        </p>
        <p className="mt-auto pt-2 text-[14px] text-charcoal">
          {product.mrp ? <span className="text-smoke">MRP </span> : null}
          {priceLabel(product)}
        </p>
      </div>
    </Link>
  );
}
