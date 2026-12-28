// هذه الأدوات تعمل في جلسة المالك المحلية فقط.
const ownerTools = document.createElement("section");
ownerTools.className = "bar";
ownerTools.innerHTML = '<button class="btn" id="publish-catalog" type="button">حفظ الكتالوج في ملفات المشروع</button>' +
  '<a class="btn alt" href="/store.html" target="_blank" rel="noopener">فتح المتجر المحلي</a>' +
  '<form method="post" action="/logout"><button class="btn alt">تسجيل الخروج</button></form>';
document.getElementById("app").before(ownerTools);
document.getElementById("publish-catalog").addEventListener("click", async () => {
  if (!confirm("حفظ الأعمال والفنانين والمنتجات في ملفات المشروع؟")) return;
  try {
    const response = await fetch("/publish", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ works: DB.works, artists: DB.artists, products: DB.products })
    });
    alert(await response.text());
  } catch { alert("تعذر الاتصال باللوحة المحلية."); }
});

// جلب الطلبات من الخادم المحلي وتحديثها دون إعادة تحميل الصفحة.
let updatingOrder = false;
async function refreshOwnerOrders() {
  if (updatingOrder) return;
  try {
    const response = await fetch("/orders", { cache: "no-store" });
    if (!response.ok) return;
    const shared = await response.json();
    if (!Array.isArray(shared)) return;
    const local = DB.orders.filter(order => order.source !== "local-server");
    const orders = [...shared, ...local];
    if (JSON.stringify(orders) === JSON.stringify(DB.orders)) return;
    DB.orders = orders;
    save();
    if (F.tab === "orders" && !document.activeElement?.matches("[data-order]")) render();
  } catch { /* سيعاد الاتصال في التحديث التالي. */ }
}
document.addEventListener("change", async event => {
  const input = event.target;
  if (input.dataset.order === undefined) return;
  const order = DB.orders[Number(input.dataset.order)];
  if (!order || order.source !== "local-server") return;
  updatingOrder = true;
  try {
    const response = await fetch("/orders/status", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, status: input.value })
    });
    if (!response.ok) throw new Error("Update failed");
  } catch { alert("تعذر حفظ حالة الطلب على الخادم المحلي."); }
  finally { updatingOrder = false; refreshOwnerOrders(); }
});
refreshOwnerOrders();
setInterval(refreshOwnerOrders, 8000);
