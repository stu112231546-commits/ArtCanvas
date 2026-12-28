// طلبات الخادم المحلي تبقى خارج ملفات المشروع المنشورة.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
function statuses(directory) {
  const source = fs.readFileSync(path.join(directory, "js/admin.js"), "utf8");
  const match = source.match(/const orderStatuses = (\[[^;]+\]);/);
  if (!match) throw new Error("Missing order statuses");
  return JSON.parse(match[1]);
}
function readOrders(directory) {
  const file = path.join(directory, ".owner-orders.json");
  if (!fs.existsSync(file)) return [];
  const orders = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(orders)) throw new Error("Invalid orders");
  return orders;
}
function writeOrders(directory, orders) {
  const file = path.join(directory, ".owner-orders.json");
  fs.writeFileSync(file + ".tmp", JSON.stringify(orders, null, 2), "utf8");
  fs.renameSync(file + ".tmp", file);
}
function createOrder(directory, requested) {
  if (!Array.isArray(requested?.items) || !requested.items.length || requested.items.length > 100) throw new Error("Invalid items");
  const catalog = JSON.parse(fs.readFileSync(path.join(directory, "artcanvas-data.json"), "utf8"));
  const seen = new Set();
  const items = requested.items.map(item => {
    if (!item || !Number.isSafeInteger(item.id) || !Number.isSafeInteger(item.q) || item.q < 1 || seen.has(item.id)) throw new Error("Invalid quantity");
    seen.add(item.id);
    const product = catalog.products.find(p => p.id === item.id);
    if (!product || item.q > product.stock || !Number.isFinite(product.price)) throw new Error("Invalid product");
    return { id: product.id, name: product.name, q: item.q, price: product.price };
  });
  const order = {
    id: "ORD-" + crypto.randomUUID(), source: "local-server",
    date: new Date().toLocaleDateString("ar"), items,
    total: items.reduce((sum, item) => sum + item.q * item.price, 0),
    status: statuses(directory)[0]
  };
  const orders = readOrders(directory);
  orders.unshift(order);
  writeOrders(directory, orders);
  return order;
}
function changeStatus(directory, id, status) {
  if (!statuses(directory).includes(status)) throw new Error("Invalid status");
  const orders = readOrders(directory);
  const order = orders.find(item => item.id === id);
  if (!order) throw new Error("Order not found");
  order.status = status;
  writeOrders(directory, orders);
}
module.exports = { readOrders, createOrder, changeStatus };
