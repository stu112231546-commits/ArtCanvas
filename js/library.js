// وحدة من وحدات ArtCanvas · library.js
// Saved collections, followed artists and wishlisted products.
// يعرض المجموعات والمتابعات والأمنيات
V.me = () => `<div class="page-heading"><p class="eyebrow">حسابك المحلي</p><h2>مكتبتي الفنية</h2></div>
  ${Object.entries(DB.colls).map(/* يحوّل كل عنصر إلى قيمة جديدة */ ([name, ids]) => `<h3>مجموعة: ${esc(name)}</h3>
    <div class="grid">${ids.map(W).filter(Boolean).map(wc).join("") || "<p>المجموعة فارغة.</p>"}</div>`).join("")}
  <h3>الفنانون الذين أتابعهم</h3>
  <div class="bar">${DB.follows.map(A).filter(Boolean).map(/* يحوّل كل عنصر إلى قيمة جديدة */ artist =>
    `<button class="btn alt" data-a="artist" data-i="${artist.id}">${esc(artist.name)}</button>`
  ).join("") || "لا أحد بعد."}</div>
  <h3>أدوات الأمنيات</h3><div class="grid">${DB.pw.map(Pr).filter(Boolean).map(pc).join("") || "<p>القائمة فارغة.</p>"}</div>`;
