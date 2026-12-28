// وحدة من وحدات ArtCanvas · store.js
// Product cards, filters and the browser-local shopping cart.
// يبني بطاقة منتج المتجر
const pc = product => `
  <article class="card pad">
    <div class="pi"><img src="img/${esc(product.img)}" alt="" loading="lazy"></div>
    <h4>${esc(product.name)}</h4>
    <p>${esc(product.brand)} · ${esc(product.level)}</p>
    <small>${stars(product.rate)} · ${esc(product.material)}</small>
    <div class="row">
      <b>${m(product.price)} ${product.old ? `<s>${m(product.old)}</s>` : ""}</b>
      <span>${product.stock > 0 ? `متوفر (${Number(product.stock)})` : "نفد المخزون"}</span>
    </div>
    <div class="row">
      <button class="btn" data-a="add" data-i="${Number(product.id)}" ${product.stock < 1 ? "disabled" : ""}>أضف للسلة</button>
      <button class="ic" data-a="pw" data-i="${Number(product.id)}" aria-label="قائمة الأمنيات">♡</button>
    </div>
  </article>`;

// يفحص مطابقة المنتج لمرشحات المتجر
const pf = product =>
  (!F.pt || product.cat === F.pt) &&
  (!F.br || product.brand === F.br) &&
  (!F.lv || product.level === F.lv) &&
  (!F.mt || product.material === F.mt) &&
  (!F.pmax || product.price <= Number(F.pmax)) &&
  (!F.rate || product.rate >= Number(F.rate)) &&
  (!F.q || matchesText(product.name + " " + product.brand, F.q));

// يعرض المنتجات وأدوات ترشيحها
V.store = () => `
  <div class="page-heading"><p class="eyebrow">أدوات الفنان</p><h2>متجر أدوات الرسم</h2></div>
  <div class="bar">
    ${txt("q", "بحث في المتجر")}
    ${sel("pt", uniq(DB.products, "cat"), "الفئة")}
    ${sel("br", uniq(DB.products, "brand"), "العلامة التجارية")}
    ${sel("lv", uniq(DB.products, "level"), "مستوى الرسام")}
    ${sel("mt", uniq(DB.products, "material"), "الخامة")}
    ${num("pmax", "أقصى سعر")}
    ${sel("rate", [1, 2, 3, 4, 5], "التقييم ≥")}
  </div>
  <div class="grid">${DB.products.filter(pf).map(pc).join("") || "<p>لا منتجات مطابقة.</p>"}</div>`;

// يضيف منتجًا للسلة ضمن المخزون المتاح
act.add = id => {
  const product = Pr(id);
  if (!product) return;
  const quantity = Number(DB.cart[id]) || 0;
  if (quantity >= product.stock) return toast("لا يوجد مخزون إضافي");
  DB.cart[id] = quantity + 1;
  save(); render(); toast("أُضيف إلى السلة");
};
// يبدّل وجود المنتج في قائمة الأمنيات
act.pw = id => {
  id = Number(id);
  const index = DB.pw.indexOf(id);
  if (index < 0) DB.pw.push(id);
  else DB.pw.splice(index, 1);
  save(); toast(index < 0 ? "أُضيف إلى قائمة الأمنيات" : "أُزيل من القائمة");
};

// يعرض السلة والكميات والإجمالي
V.cart = () => {
  const items = Object.entries(DB.cart).map(/* يحوّل كل عنصر إلى قيمة جديدة */([id, quantity]) => [Pr(id), quantity]).filter(/* يحتفظ بالعناصر المطابقة للشرط */([product]) => product);
  const total = items.reduce(/* يجمع القيم في نتيجة واحدة */(sum, [product, quantity]) => sum + product.price * quantity, 0);
  if (!items.length) return "<h2>سلة التسوق</h2><p>السلة فارغة.</p><a class='btn' href='store.html'>تصفح المتجر</a>";
  return `
    <h2>سلة التسوق</h2>
    <table><thead><tr><th>المنتج</th><th>الكمية</th><th>الإجمالي</th><th>إجراء</th></tr></thead>
      <tbody>${items.map(/* يحوّل كل عنصر إلى قيمة جديدة */([product, quantity]) => `<tr>
        <td><img src="img/${esc(product.img)}" width="44" alt=""> ${esc(product.name)}</td>
        <td><button class="ic" data-a="qty" data-i="${product.id}:-1" aria-label="إنقاص">−</button>
          ${Number(quantity)} <button class="ic" data-a="qty" data-i="${product.id}:1" aria-label="زيادة">+</button></td>
        <td>${m(product.price * quantity)}</td>
        <td><button class="btn alt" data-a="removeItem" data-i="${product.id}">إزالة</button></td>
      </tr>`).join("")}</tbody>
    </table>
    <h3>الإجمالي: ${m(total)}</h3>
    <p>الطلب تجريبي ويحفظ في هذا المتصفح.</p>
    <button class="btn" data-a="buy">تسجيل الطلب</button>`;
};
// يغيّر كمية المنتج مع مراعاة المخزون
act.qty = value => {
  const [id, delta] = value.split(":");
  const product = Pr(id);
  if (!product) return;
  const quantity = (Number(DB.cart[id]) || 0) + Number(delta);
  if (quantity <= 0) delete DB.cart[id];
  else if (quantity <= product.stock) DB.cart[id] = quantity;
  save(); render();
};
// يزيل المنتج من السلة
act.removeItem = id => { delete DB.cart[id]; save(); render(); };
// يسجل طلبًا تجريبيًا ويحدّث المخزون
act.buy = async () => {
  const items = Object.entries(DB.cart).map(([id, quantity]) => {
    const product = Pr(id);
    return product && Number.isInteger(quantity) && quantity > 0
      ? { id: Number(id), name: product.name, q: quantity, price: product.price } : null;
  });
  if (!items.length) return;
  if (items.some(item => !item || item.q > Pr(item.id).stock)) return toast("الكمية المطلوبة غير متاحة");
  if (!confirm("هل تريد إتمام الطلب؟")) return;
  let order = {
    id: "ORD-" + Date.now(), date: new Date().toLocaleDateString("ar"),
    items, total: items.reduce((sum, item) => sum + item.price * item.q, 0), status: "قيد المراجعة"
  };
  // يسجل الخادم الطلبات عند فتح المتجر من عنوان الخادم المحلي.
  if (location.origin === "http://127.0.0.1:4173") {
    try {
      const response = await fetch("/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items })
      });
      if (!response.ok) return toast("تعذر تسجيل الطلب. تحقق من الكمية.");
      order = await response.json();
    } catch { return toast("تعذر الاتصال بخادم الطلبات المحلي."); }
  }
  items.forEach(item => { Pr(item.id).stock -= item.q; });
  DB.orders.unshift(order);
  DB.cart = {};
  save(); render(); toast("تم تسجيل الطلب");
};
