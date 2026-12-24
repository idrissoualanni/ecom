// Génère migrations/0002_catalogue.sql depuis scripts/catalogue.mjs
import {writeFileSync} from "node:fs";
import {CATALOGUE} from "./catalogue.mjs";
import {norm, CATEGORIES} from "../src/util.js";
const q = s => `'${String(s).replaceAll("'", "''")}'`;
const base = Date.UTC(2026, 11, 1);
const rows = CATALOGUE.map(([, slug, name, cat, mat, price, stock, dim, desc], i) => {
  if(!CATEGORIES[cat]) throw new Error("Catégorie inconnue : " + cat);
  return `INSERT INTO products (slug,name,category,material,price,stock,dimensions,description,image,thumb,search,created_at) VALUES (${[slug,name,cat,mat].map(q)},${price},${stock},${[dim,desc,`/img/${slug}.jpg`,`/img/${slug}-s.jpg`,norm(`${name} ${CATEGORIES[cat]} ${mat} ${desc}`)].map(q)},${base + i * 3600e3});`;
});
writeFileSync("migrations/0002_catalogue.sql", rows.join("\n") + "\n");
console.log(rows.length, "produits");
