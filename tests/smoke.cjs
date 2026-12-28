// اختبارات المشروع · smoke.cjs
// Run with: node tests/smoke.cjs
// Exercises classic scripts in page order with a minimal DOM stub.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const { ownerPage } = require("../tools/owner-admin.cjs");

// يحمل سكربتات الصفحة في بيئة اختبار مبسطة
function openPage(file) {
  const html = file === "owner" ? ownerPage(root) : fs.readFileSync(path.join(root, file), "utf8");
  const page = html.match(/data-page="([^"]+)"/)[1];
  const elements = new Map();
  // ينشئ عنصر DOM بديلًا للاختبار
  function element() {
    return {
      innerHTML: "", textContent: "", className: "", dataset: {},
      classList: { contains: /* ينفّذ الإجراء contains */ () => false, toggle: /* ينفّذ الإجراء toggle */ () => {} },
      querySelector: /* ينفّذ الإجراء querySelector */ () => element(), querySelectorAll: /* ينفّذ الإجراء querySelectorAll */ () => [],
      addEventListener: /* ينفّذ الإجراء addEventListener */ () => {}, setAttribute: /* ينفّذ الإجراء setAttribute */ () => {}, before: /* ينفّذ الإجراء before */ () => {}, focus: /* ينفّذ الإجراء focus */ () => {}
    };
  }
  // ينفّذ الإجراء get
  function get(selector) {
    if (!elements.has(selector)) elements.set(selector, element());
    return elements.get(selector);
  }
  const storage = new Map();
  const document = {
    body: { dataset: { page } }, activeElement: null,
    querySelector: get, querySelectorAll: /* ينفّذ الإجراء querySelectorAll */ () => [],
    getElementById: /* ينفّذ الإجراء getElementById */ id => get("#" + id), createElement: element,
    addEventListener: /* ينفّذ الإجراء addEventListener */ () => {}
  };
  const context = vm.createContext({
    document, location: { pathname: "/ArtCanvas/" + file, search: "" },
    localStorage: {
      getItem: /* ينفّذ الإجراء getItem */ key => storage.get(key) || null,
      setItem: /* ينفّذ الإجراء setItem */ (key, value) => storage.set(key, value)
    },
    URLSearchParams, console, confirm: /* ينفّذ الإجراء confirm */ () => true, alert: /* ينفّذ الإجراء alert */ () => {},
    setTimeout: /* ينفّذ الإجراء setTimeout */ () => 1, clearTimeout: /* ينفّذ الإجراء clearTimeout */ () => {}
  });
  context.window = context;
  for (const match of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
    if (match[1] === "tools/owner-controls.js") continue;
    const script = fs.readFileSync(path.join(root, match[1]), "utf8");
    vm.runInContext(script, context, { filename: match[1] });
  }
  assert.ok(get("#app").innerHTML.length > 10, file + " should render");
  return { context, run: /* يشغّل عملية Git في المجلد المحدد */ source => vm.runInContext(source, context) };
}

for (const file of fs.readdirSync(root).filter(/* يحتفظ بالعناصر المطابقة للشرط */ name => name.endsWith(".html"))) {
  openPage(file);
  console.log("OK", file);
}
const store = openPage("store.html");
store.run("act.add(1)");
assert.equal(store.run("DB.cart[1]"), 1);
store.run("act.qty('1:1')");
assert.equal(store.run("DB.cart[1]"), 2);
store.run("act.buy()");
assert.equal(store.run("DB.orders.length"), 1);
assert.equal(store.run("DB.products[0].stock"), 23);
const community = openPage("community.html");
community.run("DB.comm.push({id: 42, n: 'test', t: 'test', img: '', likes: 0, cm: []}); act.like(42)");
assert.equal(community.run("DB.comm[0].likes"), 1);
community.run("act.deletePost(42)");
assert.equal(community.run("DB.comm.length"), 0);
const admin = openPage("owner");
assert.equal(admin.run("validBackup(DB)"), true);
assert.equal(admin.run("validBackup({ works: [] })"), false);
assert.equal(admin.run("matchesText('أمواج الصفاء', 'امواج')"), true);
admin.run("act.artist(1); act.work(1)");
for (const tab of ["stats", "works", "artists", "products", "orders"]) {
  admin.run(`act.adminTab("${tab}")`);
}
console.log("OK cart, checkout, community and admin");

const catalog = JSON.parse(fs.readFileSync(path.join(root, "artcanvas-data.json"), "utf8"));
for (const item of [...catalog.works, ...catalog.artists, ...catalog.products]) {
  if (item.img) assert.ok(fs.existsSync(path.join(root, "img", item.img)), "Missing image: " + item.img);
}
console.log("OK catalog images");
