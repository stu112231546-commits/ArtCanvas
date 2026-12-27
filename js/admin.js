// Local administration. GitHub Pages does not provide authentication or a server.
const adminTabs = [
  ["stats", "الإحصاءات"], ["works", "الأعمال"], ["artists", "الفنانون"],
  ["products", "المنتجات"], ["orders", "الطلبات"]
];
const orderStatuses = ["قيد المراجعة", "قيد التجهيز", "تم التسليم", "ملغي"];

V.admin = () => {
  const tab = adminTabs.some(([key]) => key === F.tab) ? F.tab : "stats";
  return `
    <div class="page-heading">
      <p class="eyebrow">إدارة البيانات</p><h2>لوحة التحكم</h2>
      <p>التعديلات محفوظة في هذا المتصفح. استخدم نسخة JSON لنقلها أو الاحتفاظ بها.</p>
    </div>
    <div class="bar" aria-label="أقسام الإدارة">
      ${adminTabs.map(([key, label]) => `<button class="btn ${tab === key ? "" : "alt"}"
        data-a="adminTab" data-i="${key}" aria-pressed="${tab === key}">${label}</button>`).join("")}
    </div>
    <section class="admin-content">${AD[tab]()}</section>`;
};
act.adminTab = tab => { F.tab = tab; render(); };

AD.stats = () => {
  const revenue = DB.orders.filter(order => order.status !== "ملغي")
    .reduce((sum, order) => sum + Number(order.total), 0);
  return `
    <div class="kpi">
      ${[["الإيرادات المسجلة", m(revenue)], ["الطلبات", DB.orders.length],
        ["الأعمال", DB.works.length], ["الفنانون", DB.artists.length]]
        .map(([label, value]) => `<div><b>${value}</b>${label}</div>`).join("")}
    </div>
    <h3>مخزون منخفض</h3>
    <p>${DB.products.filter(product => product.stock < 10)
      .map(product => `<span class="chip">${esc(product.name)} · ${Number(product.stock)}</span>`).join("") || "لا توجد منتجات منخفضة المخزون."}</p>`;
};

AD.works = () => `
  <form class="bar" id="admin-work-form">
    <label>العنوان <input name="title" maxlength="120" required></label>
    <label>الفنان <input name="artist" maxlength="100" required></label>
    <label>النوع <select name="cat">${CATS.map(cat => `<option>${esc(cat)}</option>`).join("")}</select></label>
    <label>المدرسة <input name="school" maxlength="100" required></label>
    <label>اللون <select name="col">${Object.keys(PAL).map(col => `<option>${esc(col)}</option>`).join("")}</select></label>
    <label>السعر <input name="price" type="number" min="0" step=".01" required></label>
    <button class="btn">إضافة عمل</button>
  </form>
  <table><thead><tr><th>العنوان</th><th>الفنان</th><th>النوع</th><th>السعر</th><th>إجراء</th></tr></thead>
    <tbody>${DB.works.map(work => `<tr><td>${esc(work.title)}</td><td>${esc(work.artist)}</td>
      <td>${esc(work.cat)}</td><td>${m(work.price)}</td>
      <td><button class="btn alt" data-a="dw" data-i="${Number(work.id)}">حذف</button></td></tr>`).join("")}</tbody>
  </table>`;

AD.artists = () => `
  <form class="bar" id="admin-artist-form">
    <label>الاسم <input name="name" maxlength="100" required></label>
    <label>السنوات <input name="years" maxlength="50" required></label>
    <label>المدرسة <input name="school" maxlength="100" required></label>
    <label>نبذة <input name="bio" maxlength="1000" required></label>
    <button class="btn">إضافة فنان</button>
  </form>
  <table><thead><tr><th>الفنان</th><th>السنوات</th><th>المدرسة</th><th>إجراء</th></tr></thead>
    <tbody>${DB.artists.map(artist => `<tr><td>${esc(artist.name)}</td><td>${esc(artist.years)}</td>
      <td>${esc(artist.school)}</td><td><button class="btn alt" data-a="da" data-i="${Number(artist.id)}">حذف</button></td></tr>`).join("")}</tbody>
  </table>`;

AD.products = () => `
  <table><thead><tr><th>المنتج</th><th>السعر</th><th>المخزون</th></tr></thead>
    <tbody>${DB.products.map(product => `<tr><td>${esc(product.name)}</td>
      <td><input aria-label="السعر" type="number" min="0" step=".01" data-product="${Number(product.id)}" data-field="price" value="${Number(product.price)}"></td>
      <td><input aria-label="المخزون" type="number" min="0" step="1" data-product="${Number(product.id)}" data-field="stock" value="${Number(product.stock)}"></td>
    </tr>`).join("")}</tbody>
  </table>`;

AD.orders = () => DB.orders.length ? `
  <table><thead><tr><th>رقم الطلب</th><th>التاريخ</th><th>المنتجات</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
    <tbody>${DB.orders.map((order, index) => `<tr><td>${esc(order.id)}</td><td>${esc(order.date)}</td>
      <td>${order.items.map(item => `${esc(item.name)} × ${Number(item.q)}`).join("، ")}</td>
      <td>${m(order.total)}</td><td><select aria-label="حالة الطلب" data-order="${index}">
        ${orderStatuses.map(status => `<option ${order.status === status ? "selected" : ""}>${status}</option>`).join("")}
      </select></td></tr>`).join("")}</tbody>
  </table>` : "<p>لا توجد طلبات بعد.</p>";

function nextId(items) {
  return Math.max(0, ...items.map(item => Number(item.id) || 0)) + 1;
}
document.addEventListener("submit", event => {
  const form = event.target;
  if (!["admin-work-form", "admin-artist-form"].includes(form.id)) return;
  event.preventDefault();
  const values = new FormData(form);
  if (form.id === "admin-work-form") {
    DB.works.push({
      id: nextId(DB.works), title: values.get("title").trim(), artist: values.get("artist").trim(),
      cat: values.get("cat"), school: values.get("school").trim(), col: values.get("col"),
      price: Number(values.get("price")), year: new Date().getFullYear(), rate: 5, tools: []
    });
  } else {
    DB.artists.push({
      id: nextId(DB.artists), name: values.get("name").trim(), years: values.get("years").trim(),
      school: values.get("school").trim(), bio: values.get("bio").trim(),
      style: "غير محدد", col: "رمادي", works: []
    });
  }
  save(); render(); toast("تمت الإضافة");
});
document.addEventListener("change", event => {
  const input = event.target;
  if (input.dataset.product) {
    const product = Pr(input.dataset.product);
    const value = Number(input.value);
    if (!product || !["price", "stock"].includes(input.dataset.field)) return;
    if (!input.value || !Number.isFinite(value) || value < 0 ||
        (input.dataset.field === "stock" && !Number.isInteger(value))) {
      input.value = product[input.dataset.field];
      return;
    }
    product[input.dataset.field] = value;
    save(); toast("تم حفظ التعديل");
  } else if (input.dataset.order !== undefined && DB.orders[input.dataset.order]) {
    DB.orders[input.dataset.order].status = input.value;
    save(); toast("تم تحديث الطلب");
  }
});
act.dw = id => {
  if (!confirm("هل تريد حذف هذا العمل من المعرض؟")) return;
  DB.works = DB.works.filter(work => work.id != id);
  Object.keys(DB.colls).forEach(key => { DB.colls[key] = DB.colls[key].filter(value => value != id); });
  save(); render();
};
act.da = id => {
  if (!confirm("هل تريد حذف هذا الفنان؟")) return;
  DB.artists = DB.artists.filter(artist => artist.id != id);
  DB.follows = DB.follows.filter(value => value != id);
  save(); render();
};
