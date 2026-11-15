import "server-only";
import path from "node:path";
import Database from "better-sqlite3";
import type { Brand, Category, Product } from "./types";

// SQLite file produced by `npm run import-stock`. Opened read-only; all pages are
// pre-rendered at build time, so production never writes to it.
const DB_FILE = path.join(process.cwd(), "data", "decibel.db");

let _db: Database.Database | null = null;
const db = () => (_db ??= new Database(DB_FILE, { readonly: true, fileMustExist: true }));

interface Row {
  slug: string;
  brand: string;
  brand_slug: string;
  category_slug: string;
  category_name: string;
  subcategory: string;
  series: string;
  model: string;
  title: string;
  description: string;
  blurb: string;
  finish: string;
  unit: Product["unit"];
  mrp: number | null;
  stock_qty: number;
  image_url: string | null;
  featured: number;
}

const SELECT = `
  SELECT p.*, b.name AS brand, c.name AS category_name
  FROM products p
  JOIN brands b ON b.slug = p.brand_slug
  JOIN categories c ON c.slug = p.category_slug`;

const toProduct = (r: Row): Product => ({
  slug: r.slug,
  brand: r.brand,
  brandSlug: r.brand_slug,
  category: r.category_slug,
  categoryName: r.category_name,
  subcategory: r.subcategory,
  series: r.series,
  model: r.model,
  title: r.title,
  description: r.description,
  blurb: r.blurb,
  finish: r.finish,
  unit: r.unit,
  mrp: r.mrp,
  stock: r.stock_qty,
  imageUrl: r.image_url,
  featured: r.featured > 0,
});

/** Every product that currently has stock, featured first. */
export function getLiveProducts(): Product[] {
  return (
    db()
      .prepare(
        `${SELECT} WHERE p.stock_qty > 0
         ORDER BY p.featured DESC, (p.image_url IS NOT NULL) DESC, c.sort, p.subcategory, b.name, p.title`
      )
      .all() as Row[]
  ).map(toProduct);
}

export function getProduct(slug: string): Product | null {
  const r = db().prepare(`${SELECT} WHERE p.slug = ?`).get(slug) as Row | undefined;
  return r ? toProduct(r) : null;
}

export function getFeatured(limit = 8): Product[] {
  return (
    db()
      .prepare(`${SELECT} WHERE p.featured >= 1 AND p.stock_qty > 0 ORDER BY p.featured DESC, (p.image_url IS NOT NULL) DESC, p.mrp DESC LIMIT ?`)
      .all(limit) as Row[]
  ).map(toProduct);
}

export function getRelated(p: Product, limit = 4): Product[] {
  return (
    db()
      .prepare(
        `${SELECT} WHERE p.stock_qty > 0 AND p.slug != ? AND p.category_slug = ?
         ORDER BY (p.subcategory = ?) DESC, (p.brand_slug = ?) DESC, p.mrp DESC LIMIT ?`
      )
      .all(p.slug, p.category, p.subcategory, p.brandSlug, limit) as Row[]
  ).map(toProduct);
}

export function getCategories(): Category[] {
  return (
    db()
      .prepare(
        `SELECT c.slug, c.name, c.tagline,
           COALESCE(SUM(p.stock_qty > 0), 0) AS liveCount,
           COALESCE(SUM(p.stock_qty), 0) AS units
         FROM categories c LEFT JOIN products p ON p.category_slug = c.slug
         GROUP BY c.slug ORDER BY c.sort`
      )
      .all() as Category[]
  );
}

export function getBrands(): Brand[] {
  return db()
    .prepare(
      `SELECT b.slug, b.name, SUM(p.stock_qty > 0) AS liveCount
       FROM brands b JOIN products p ON p.brand_slug = b.slug
       GROUP BY b.slug HAVING liveCount > 0 ORDER BY liveCount DESC`
    )
    .all() as Brand[];
}

export function getStats() {
  return db()
    .prepare(
      `SELECT SUM(stock_qty > 0) AS models, SUM(stock_qty) AS units,
         (SELECT COUNT(DISTINCT brand_slug) FROM products WHERE stock_qty > 0) AS brands
       FROM products`
    )
    .get() as { models: number; units: number; brands: number };
}
