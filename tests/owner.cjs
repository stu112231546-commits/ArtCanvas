// اختبارات دخول المالك وحفظ الكتالوج في مجلد مؤقت.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createOwnerServer } = require("../tools/owner-admin.cjs");
async function main() {
  const root = path.resolve(__dirname, "..");
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "artcanvas-owner-test-"));
  fs.mkdirSync(path.join(temp, "js"));
  for (const file of ["index.html", "js/data.js", "js/admin.js", "artcanvas-data.json"]) {
    fs.copyFileSync(path.join(root, file), path.join(temp, file));
  }
  const server = createOwnerServer({ directory: temp, key: "test-key" });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  try {
    const request = (url, options = {}) => fetch(base + url, { redirect: "manual", ...options });
    assert.equal((await request("/owner")).status, 303);
    assert.equal((await request("/js/admin.js")).status, 303);
    assert.equal((await request("/admin.html")).status, 404);
    assert.equal((await request("/publish", { method: "POST", body: "{}" })).status, 403);
    const post = (body, cookie = "") => ({
      method: "POST", headers: { Origin: base, Cookie: cookie }, body
    });
    assert.equal((await request("/login", post("key=wrong"))).status, 401);
    const login = await request("/login", post("key=test-key"));
    assert.equal(login.status, 303);
    const cookie = login.headers.get("set-cookie").split(";")[0];
    assert.match(await (await request("/owner", { headers: { Cookie: cookie } })).text(), /data-page="admin"/);
    assert.equal((await request("/orders")).status, 401);
    const product = JSON.parse(fs.readFileSync(path.join(temp, "artcanvas-data.json"), "utf8")).products.find(p => p.stock > 0);
    const submitted = await request("/orders", post(JSON.stringify({ items: [{ id: product.id, q: 1 }] })));
    assert.equal(submitted.status, 201);
    const order = await submitted.json();
    assert.equal(order.total, product.price);
    const statusList = JSON.parse(fs.readFileSync(path.join(temp, "js/admin.js"), "utf8").match(/const orderStatuses = (\[[^;]+\]);/)[1]);
    const update = JSON.stringify({ id: order.id, status: statusList[1] });
    assert.equal((await request("/orders/status", post(update))).status, 401);
    assert.equal((await request("/orders/status", post(update, cookie))).status, 200);
    const orders = await (await request("/orders", { headers: { Cookie: cookie } })).json();
    assert.equal(orders[0].status, statusList[1]);
    assert.equal((await request("/publish", post('{"works":[],"artists":[],"products":[]}', cookie))).status, 200);
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(temp, "artcanvas-data.json"), "utf8")).works, []);
    assert.equal((await request("/logout", post("", cookie))).status, 303);
    assert.equal((await request("/owner", { headers: { Cookie: cookie } })).status, 303);
    console.log("OK owner authentication, origin checks, catalog and logout");
  } finally {
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
