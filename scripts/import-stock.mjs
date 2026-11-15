// Import stock sheets into SQLite.
//   node scripts/import-stock.mjs
// Reads data/source/bhi-stock.xlsx (newest, preferred) and
// data/source/kei-old-stock.xls (adds anything BHI doesn't have),
// classifies every row into the site's categories and writes data/decibel.db.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import Database from "better-sqlite3";
import { CATEGORIES, classify } from "./categories.mjs";
import { OVERRIDES } from "./overrides.mjs";

const require = createRequire(import.meta.url);
const XLSX = require("xlsx");

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const SRC = path.join(ROOT, "data", "source");
const DB_PATH = path.join(ROOT, "data", "decibel.db");

const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const num = (v) => {
  if (v === "" || v == null) return null;
  if (typeof v === "number") return v;
  if (!/^\s*₹?\s*[\d,]+(\.\d+)?\s*$/.test(String(v))) return null;
  const n = Number(String(v).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : null;
};
const key = (brand, model) =>
  (brand + "|" + model).toUpperCase().replace(/[^A-Z0-9|]/g, "");

const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

const rowsOf = (wb, name) =>
  XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, defval: "" });

const isTotal = (r) => r.some((c) => /\btotal\b/i.test(String(c)));

// ---------- BHI workbook: Model | MRP | Opn.Stk | Cl Stk (PSB adds a Pack col) ----------
const BHI_BRAND = {
  Pioneer: "Pioneer",
  "Adam Hall": "LD Systems",
  Inakustik: "in-akustik",
  Audac: "Audac",
  PSB: "PSB",
  NAD: "NAD",
  "Blue Sound": "Bluesound",
  Thorens: "Thorens",
  Tannoy: "Tannoy",
};

function readBHI(file) {
  const wb = XLSX.readFile(file);
  const out = [];
  for (const sheet of wb.SheetNames) {
    const rows = rowsOf(wb, sheet);
    let brand = BHI_BRAND[sheet] ?? null;
    let section = "";
    let cols = { model: 0, mrp: 1, close: 3 };
    for (const raw of rows) {
      const r = raw.map(clean);
      const first = r[0];
      if (!r.some(Boolean)) continue;
      // brand header rows in the combined Dune/Zappiti sheet
      if (sheet === "Dune Zapi Hegel" && /^(DUNE|ZAPPITI)$/i.test(first)) {
        brand = first.toUpperCase() === "DUNE" ? "Dune HD" : "Zappiti";
        continue;
      }
      if (/^model/i.test(first)) {
        const idx = (re) => r.findIndex((c) => re.test(c));
        cols = { model: 0, mrp: Math.max(idx(/^MRP$/i), 1), close: idx(/^Cl\s*Stk/i) };
        if (cols.close < 0) cols.close = 3;
        continue;
      }
      if (isTotal(r)) continue;
      const nonEmpty = r.slice(0, 6).filter(Boolean);
      if (nonEmpty.length === 1 && num(first) == null) {
        section = first;
        continue;
      }
      if (rows.indexOf(raw) === 0) continue; // title row
      if (num(r[cols.close]) == null && num(r[cols.close - 1]) == null) continue;
      if (/^LMT of/i.test(first) || first.toUpperCase() === String(brand).toUpperCase()) continue;
      if (section === "Merchndising") continue;
      let b = brand;
      if (sheet === "Adam Hall") {
        if (/Gravity/i.test(section)) b = "Gravity";
        else if (/Defender/i.test(section)) b = "Defender";
      }
      if (sheet === "Pioneer" && /HDMI/i.test(first)) continue; // unbranded line item
      out.push({
        brand: b,
        model: first,
        description: "",
        finish: "",
        unit: clean(r[2] && sheet === "PSB" ? r[2] : ""),
        section,
        mrp: num(r[cols.mrp]),
        stock: num(r[cols.close]) ?? 0,
        source: "BHI",
      });
    }
  }
  return out;
}

// ---------- KEI workbook: header row with Brand | Model | Description | ... | MRP | <locations> | Grand Total ----------
const KEI_BRAND = (s) => {
  const t = s.toUpperCase();
  if (t.startsWith("KASPER - T NET")) return "Kasper T-Net";
  if (t.startsWith("KASPER")) return "Kasper";
  if (t.startsWith("LD SYSTEMS")) return "LD Systems";
  if (t.startsWith("JVC")) return "JVC";
  if (t.startsWith("ELAC")) return "ELAC";
  if (t.startsWith("TOTEM")) return "Totem";
  if (t.startsWith("TANNOY")) return "Tannoy";
  if (t.startsWith("THORENS")) return "Thorens";
  if (t.startsWith("AUDAC")) return "Audac";
  if (t.startsWith("ZAPPITI")) return "Zappiti";
  return clean(s);
};

function readKEI(file) {
  const wb = XLSX.readFile(file);
  const out = [];
  for (const sheet of wb.SheetNames) {
    const rows = rowsOf(wb, sheet);
    let h = null;
    let section = "";
    const sheetBrand = KEI_BRAND(sheet);
    for (const raw of rows) {
      const r = raw.map(clean);
      if (!r.some(Boolean)) continue;
      if (!h) {
        if (/^brand$/i.test(r[0])) {
          const find = (re) => r.findIndex((c) => re.test(c));
          h = {
            model: find(/^model( no\.?)?$/i),
            name: find(/^model name$/i),
            desc: find(/^description$/i),
            finish: find(/colou?r/i),
            unit: find(/unit|packing/i),
            mrp: find(/^MRP$/i),
            total: find(/^(grand )?total$/i),
          };
          if (h.unit < 0 && sheet === "AUDAC") h.unit = 3;
        }
        continue;
      }
      if (isTotal(r)) continue;
      const brandCell = r[0];
      if (!brandCell) {
        const label = r.slice(1, 5).find(Boolean);
        if (label && !r.slice(4).some((c) => num(c) != null)) section = label;
        continue;
      }
      // Totem puts section titles in the description column with an empty model
      const model = h.model >= 0 ? r[h.model] : "";
      const desc = h.desc >= 0 ? r[h.desc] : "";
      const mname = h.name >= 0 ? r[h.name] : "";
      const total = num(r[h.total]);
      if (!model && !mname && desc && total == null) {
        section = desc;
        continue;
      }
      if (total == null && num(r[h.mrp]) == null) continue;
      if (/^LMT of/i.test(model) || /^AUDAC$/i.test(model) || sheet === "ZAPPITI") continue;
      let brand = sheetBrand === "LD Systems" || sheetBrand === "Audac" ? sheetBrand : KEI_BRAND(brandCell);
      if (brand === "LD Systems" && /Gravity/i.test(section)) brand = "Gravity";
      if (brand === "LD Systems" && /Defender/i.test(section)) brand = "Defender";
      out.push({
        brand,
        model: model || mname || desc,
        modelName: mname,
        description: desc,
        finish: h.finish >= 0 ? r[h.finish] : "",
        unit: h.unit >= 0 ? r[h.unit] : "",
        section,
        mrp: num(r[h.mrp]),
        stock: total ?? 0,
        source: "KEI",
      });
    }
  }
  return out;
}

// ---------- display helpers ----------
const PIONEER_COLOURS = { B: "Black", W: "White", R: "Red", L: "Blue", GR: "Green", H: "Grey", Y: "Yellow", S: "Silver", K: "Black", G: "Green", M: "Mint" };

function finishFor(p) {
  if (p.finish) return p.finish;
  const m = p.model;
  if (p.brand === "Pioneer") {
    const c = m.match(/\((B|W|R|L|GR|H|Y|S)\)/) || m.match(/-(K|L|R|G|M|W)\//);
    if (c) return PIONEER_COLOURS[c[1]] ?? "";
  }
  if (/\/(W|OW)\b|\bW$|\bWHT\b| W$/i.test(m)) return "White";
  if (/\/(B|OB)\b|\bBLK\b|\bB$/i.test(m)) return "Black";
  const d = p.description.match(/(Matt White|Satin Black|Satin White|Black Brushed|Gloss Black|Black Ash)/i);
  return d ? d[1] : "";
}

function prettyModel(p) {
  let m = p.model.replace(/\s+/g, " ").trim();
  if (p.brand === "Pioneer") m = m.replace(/\/.*$/, "").replace(/\(\w+\)\s*\w*$/, "").replace(/-(K|L|R|G|M|W)$/, "");
  if (p.brand === "LD Systems") {
    m = m.replace(/^LD\s?/, "");
    if (!/\s/.test(m)) m = m.replace(/([A-Z])(\d)/g, "$1 $2").replace(/(\d)([A-Z])/g, "$1 $2");
    m = m.replace(/\b(A?G) (\d)\b/g, "$1$2").replace(/^([A-Z]) (\d)/, "$1$2").replace(/\s+/g, " ");
  }
  if (p.brand === "Bluesound") m = m.replace(/\b(BLK|WHT)\b/, "").trim();
  if (p.brand === "Audac") m = m.replace(/\/(B|W|OB|OW)$/, "");
  if (p.brand === "Kasper T-Net") m = m.replace(/^Kasper Net /i, "");
  if (p.brand === "in-akustik")
    m = m.replace(/\(\s*\d+\s*\)/, "").replace(/Klinke/g, "3.5mm").replace(/\bVerl f-m\b/, "Extension")
      .replace(/^Exz\.?\s?(II )?/, "Exzellenz $1").replace(/LWL Kabel/, "Optical");
  if (p.brand === "Kasper") m = m.replace(/^Kasper -?\s*/i, "");
  return m.replace(/\s+/g, " ").trim();
}

function titleFor(p) {
  const o = OVERRIDES[`${p.brand}|${p.model}`];
  if (o?.title) return o.title;
  if (p.brand === "Totem" && p.modelName && /\s/.test(p.modelName.trim())) return titleCase(p.modelName);
  if (p.brand === "Kasper" && /KCS-|TD\d|GPW/.test(p.model)) {
    const kind = /wall/i.test(p.description) ? "Wall Speaker" : /ceiling/i.test(p.description) ? "In-Ceiling Speaker" : /Waterproof/i.test(p.description) ? "IP66 Outdoor Speaker" : "";
    return `${prettyModel(p)} ${kind}`.trim();
  }
  if (p.brand === "Kasper" && /^KH-A/.test(p.model)) return `${p.model.replace(/\s*([\d.]+)m$/i, " $1 m")} 4K HDMI Cable`;
  if (p.brand === "Kasper" && /^KH-S/.test(p.model)) return `${p.model.split(/\s*AOC/)[0]} ${p.model.match(/([\d.]+)\s*M$/i)?.[1] ?? ""} m Optical HDMI`.replace(/\s+/g, " ");
  if (p.brand === "Kasper" && /^HDMI[- ]K[GT]/.test(p.model)) return `${p.model.replace(/^HDMI[- ]/, "").replace(/-?\s*([\d.]+)\s*M(TR)?$/i, " $1 m")} HDMI Cable`;
  if (p.brand === "Kasper" && /K?SC|KIC/.test(p.model)) return prettyModel(p).replace(/\s*Matt White/i, "");
  if (p.brand === "Kasper" && p.description && p.description.length < 60 && !/^K/.test(p.description.trim())) return p.description.trim();
  return prettyModel(p);
}

const titleCase = (s) =>
  s.trim().toLowerCase().replace(/\b([a-z])/g, (c) => c.toUpperCase())
    .replace(/\b(Iw|Aic|Lcr|Ic|Pcb|Iii|Ii|Iv)\b/g, (x) => x.toUpperCase());

// ---------- run ----------
const bhi = readBHI(path.join(SRC, "bhi-stock.xlsx"));
const kei = readKEI(path.join(SRC, "kei-old-stock.xls"));

const merged = new Map();
for (const p of bhi) merged.set(key(p.brand, p.model), p);
let keiAdded = 0;
for (const p of kei) {
  const k = key(p.brand, p.model);
  const existing = merged.get(k);
  if (existing) {
    // keep BHI qty/MRP (newer) but borrow KEI's richer description
    if (!existing.description && p.description) existing.description = p.description;
    if (!existing.finish && p.finish) existing.finish = p.finish;
    if (existing.mrp == null && p.mrp != null) existing.mrp = p.mrp;
    continue;
  }
  merged.set(k, p);
  keiAdded++;
  if (process.env.SHOW_KEI) console.log("KEI+", p.brand, "|", p.model, "|", p.stock);
}

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
if (fs.existsSync(DB_PATH)) fs.rmSync(DB_PATH);
const db = new Database(DB_PATH);
db.exec(fs.readFileSync(path.join(ROOT, "data", "schema.sql"), "utf8"));

const insCat = db.prepare("INSERT INTO categories (slug, name, tagline, sort) VALUES (?, ?, ?, ?)");
CATEGORIES.forEach((c, i) => insCat.run(c.slug, c.name, c.tagline, i));

const insBrand = db.prepare("INSERT OR IGNORE INTO brands (slug, name) VALUES (?, ?)");
const insProd = db.prepare(`INSERT INTO products
  (slug, brand_slug, category_slug, subcategory, series, model, title, description, blurb, finish, unit, mrp, stock_qty, source, image_url, featured)
  VALUES (@slug, @brand_slug, @category_slug, @subcategory, @series, @model, @title, @description, @blurb, @finish, @unit, @mrp, @stock_qty, @source, @image_url, @featured)`);

const seen = new Set();
const unclassified = [];
db.transaction(() => {
  for (const p of merged.values()) {
    const c = classify(p);
    if (!c) {
      unclassified.push(`${p.brand} | ${p.section} | ${p.model}`);
      continue;
    }
    if (c === "skip") continue;
    const brandSlug = slugify(p.brand);
    insBrand.run(brandSlug, p.brand);
    let slug = slugify(`${p.brand} ${p.model}`);
    while (seen.has(slug)) slug += "-x";
    seen.add(slug);
    insProd.run({
      slug,
      brand_slug: brandSlug,
      category_slug: c.category,
      subcategory: c.sub,
      series: c.series ?? (/series/i.test(p.section) ? p.section.replace(/series/i, "").replace(/s+/g, " ").trim() : ""),
      model: p.model.replace(/\s+/g, " ").trim(),
      title: titleFor(p),
      blurb: OVERRIDES[`${p.brand}|${p.model}`]?.blurb ?? "",
      featured: OVERRIDES[`${p.brand}|${p.model}`]?.featured ?? 0,
      image_url: OVERRIDES[`${p.brand}|${p.model}`]?.image ?? null,
      description: p.description.replace(/\s+/g, " ").trim(),
      finish: finishFor(p),
      unit: /pair/i.test(p.unit) ? "Pair" : /set/i.test(p.unit) ? "Set" : "Piece",
      mrp: p.mrp,
      stock_qty: Math.max(0, Math.round(p.stock)),
      source: p.source,
    });
  }
})();

const stats = db.prepare(`SELECT c.name, COUNT(p.id) n, SUM(p.stock_qty > 0) live
  FROM categories c LEFT JOIN products p ON p.category_slug = c.slug GROUP BY c.slug ORDER BY c.sort`).all();
console.log(`BHI rows ${bhi.length}, KEI rows ${kei.length}, KEI-only added ${keiAdded}`);
console.table(stats);
if (unclassified.length) {
  console.log(`\n${unclassified.length} unclassified rows:`);
  console.log(unclassified.join("\n"));
}
db.close();
