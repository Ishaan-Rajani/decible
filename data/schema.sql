-- Decibel catalogue schema (SQLite). Rebuilt by `npm run import-stock`.

CREATE TABLE categories (
  slug     TEXT PRIMARY KEY,
  name     TEXT NOT NULL,
  tagline  TEXT NOT NULL,
  sort     INTEGER NOT NULL
);

CREATE TABLE brands (
  slug  TEXT PRIMARY KEY,
  name  TEXT NOT NULL
);

CREATE TABLE products (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  slug           TEXT NOT NULL UNIQUE,
  brand_slug     TEXT NOT NULL REFERENCES brands(slug),
  category_slug  TEXT NOT NULL REFERENCES categories(slug),
  subcategory    TEXT NOT NULL,
  series         TEXT NOT NULL DEFAULT '',
  model          TEXT NOT NULL,          -- model code exactly as in the stock sheet
  title          TEXT NOT NULL,          -- display name
  description    TEXT NOT NULL DEFAULT '',  -- description text from the sheet
  blurb          TEXT NOT NULL DEFAULT '',  -- curated one-liner (scripts/overrides.mjs)
  finish         TEXT NOT NULL DEFAULT '',
  unit           TEXT NOT NULL DEFAULT 'Piece',  -- Piece | Pair | Set
  mrp            INTEGER,                -- INR, NULL = price on request
  stock_qty      INTEGER NOT NULL DEFAULT 0,
  source         TEXT NOT NULL,          -- BHI | KEI (which sheet it came from)
  image_url      TEXT,                   -- fill in later with real product photos
  featured       INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX idx_products_category ON products(category_slug);
CREATE INDEX idx_products_brand ON products(brand_slug);
