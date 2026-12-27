// وحدة من وحدات ArtCanvas · search.js
// Search across the catalog using normalized Arabic text.
// يبحث في الأعمال والفنانين والمنتجات
V.search = () => {
  const query = new URLSearchParams(location.search).get("q") || "";
  const works = DB.works.filter(/* يحتفظ بالعناصر المطابقة للشرط */ work =>
    matchesText([work.title, work.artist, work.cat, work.school].join(" "), query) &&
    (!F.pmax || work.price <= Number(F.pmax)) && (!F.rate || work.rate >= Number(F.rate))
  );
  const artists = DB.artists.filter(/* يحتفظ بالعناصر المطابقة للشرط */ artist =>
    matchesText([artist.name, artist.school, artist.style].join(" "), query)
  );
  const products = DB.products.filter(/* يحتفظ بالعناصر المطابقة للشرط */ product =>
    matchesText([product.name, product.brand, product.material, product.cat].join(" "), query) &&
    (!F.pmax || product.price <= Number(F.pmax)) && (!F.rate || product.rate >= Number(F.rate))
  );
  return `<div class="page-heading"><p class="eyebrow">البحث في الموقع</p>
    <h2>نتائج «${esc(query)}»</h2></div>
    <div class="bar">${num("pmax", "أقصى سعر")} ${sel("rate", [1, 2, 3, 4, 5], "التقييم ≥")}</div>
    <h3>اللوحات (${works.length})</h3><div class="grid">${works.map(wc).join("") || "<p>لا نتائج.</p>"}</div>
    <h3>الفنانون (${artists.length})</h3><div class="bar">
      ${artists.map(/* يحوّل كل عنصر إلى قيمة جديدة */ artist => `<button class="btn alt" data-a="artist" data-i="${artist.id}">${esc(artist.name)}</button>`).join("") || "لا نتائج."}
    </div>
    <h3>الأدوات (${products.length})</h3><div class="grid">${products.map(pc).join("") || "<p>لا نتائج.</p>"}</div>`;
};
