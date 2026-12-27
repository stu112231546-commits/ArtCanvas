// اختبارات المشروع · review.cjs
// Static project checks for reviewers. Run: node tests/review.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const pages = fs.readdirSync(root).filter(/* يحتفظ بالعناصر المطابقة للشرط */ file => file.endsWith(".html"));
const requiredScripts = [
  "data", "core", "art", "router", "home", "gallery", "artists", "store",
  "search", "community", "kit", "library", "admin", "main"
];

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  assert.match(html, /<html lang="ar" dir="rtl">/, page + " language");
  assert.match(html, /<meta charset="UTF-8">/, page + " encoding");
  assert.match(html, /<main id="app"/, page + " main");
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(/* يحوّل كل عنصر إلى قيمة جديدة */ match => match[1]);
  assert.equal(new Set(ids).size, ids.length, page + " duplicate IDs");
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const target = match[1];
    if (target.startsWith("#") || /^[a-z]+:/i.test(target)) continue;
    assert.ok(fs.existsSync(path.join(root, target)), page + " missing " + target);
  }
  const scripts = [...html.matchAll(/<script src="js\/([^"]+)\.js"><\/script>/g)]
    .map(/* يحوّل كل عنصر إلى قيمة جديدة */ match => match[1]);
  assert.deepEqual(scripts.filter(/* يحتفظ بالعناصر المطابقة للشرط */ script => script !== "backup"), requiredScripts, page + " script order");
  assert.equal(scripts.includes("backup"), page === "admin.html", page + " backup script");
}

const dataScript = fs.readFileSync(path.join(root, "js/data.js"), "utf8");
const catalog = vm.runInNewContext(dataScript + ";({works: WORKS, artists: ARTISTS, products: PRODUCTS})");
const backup = JSON.parse(fs.readFileSync(path.join(root, "artcanvas-data.json"), "utf8"));
for (const key of ["works", "artists", "products"]) {
  assert.equal(JSON.stringify(catalog[key]), JSON.stringify(backup[key]), key + " seed mismatch");
}
console.log("OK page structure, links, script order and catalog consistency");
