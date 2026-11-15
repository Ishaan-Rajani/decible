import { Suspense } from "react";
import CatalogueClient from "./CatalogueClient";
import { getBrands, getCategories, getLiveProducts } from "@/lib/catalog";

export const metadata = { title: "Catalogue — DECIBEL" };

export default function CataloguePage() {
  return (
    <Suspense>
      <CatalogueClient products={getLiveProducts()} categories={getCategories()} brands={getBrands()} />
    </Suspense>
  );
}
