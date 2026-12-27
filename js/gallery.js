// وحدة من وحدات ArtCanvas · gallery.js
// Gallery cards, filters and artwork details.
// يعرض صورة العمل أو الرسم البديل
function im(work) {
  return work.img ? `<img src="img/${esc(work.img)}" alt="${esc(work.title)}" loading="lazy">`
    : art(work.id, work.col, work.cat);
}
// يبني بطاقة العمل الفني
function wc(work) {
  return `<article class="card">
    <button class="art" type="button" data-a="work" data-i="${Number(work.id)}"
      aria-label="عرض تفاصيل ${esc(work.title)}">${im(work)}</button>
    <h4>${esc(work.title)}</h4><p>${esc(work.artist)} · ${esc(work.cat)}</p>
    <div class="row"><b>${m(work.price)}</b><span>${stars(work.rate)}</span>
      <button class="ic" data-a="fav" data-i="${Number(work.id)}" aria-label="حفظ في مجموعة">♥</button>
    </div>
  </article>`;
}
// يعرض الأعمال المطابقة لمرشحات المعرض
V.gallery = () => {
  const works = DB.works.filter(/* يحتفظ بالعناصر المطابقة للشرط */ work =>
    (!F.cat || work.cat === F.cat) && (!F.sch || work.school === F.sch) &&
    (!F.col || work.col === F.col) && (!F.art || work.artist === F.art) &&
    (!F.q || matchesText(work.title + " " + work.artist, F.q)) &&
    (!F.pmax || work.price <= Number(F.pmax)) && (!F.rate || work.rate >= Number(F.rate))
  );
  return `<div class="page-heading"><p class="eyebrow">المجموعة الفنية</p><h2>المعرض التفاعلي</h2></div>
    <div class="bar">
      ${txt("q", "العنوان أو الفنان")} ${sel("cat", uniq(DB.works, "cat"), "كل التصنيفات")}
      ${sel("sch", uniq(DB.works, "school"), "المدرسة الفنية")}
      ${sel("col", Object.keys(PAL), "اللون السائد")} ${sel("art", uniq(DB.works, "artist"), "الفنان")}
      ${num("pmax", "أقصى سعر")} ${sel("rate", [1, 2, 3, 4, 5], "التقييم ≥")}
    </div>
    <p class="result-count">${works.length} عمل</p>
    <div class="grid">${works.map(wc).join("") || "<p>لا نتائج مطابقة.</p>"}</div>`;
};

// يفتح تفاصيل العمل الفني وأدواته
act.work = id => {
  const work = W(id);
  if (!work) return;
  modal(`<div class="two">
    <div>
      <div class="zoom" onmousemove="zm(event)"><div id="zi">${im(work)}</div></div>
      <label>التكبير <input type="range" min="1" max="4" step=".1" value="1" oninput="zs(this.value)"></label>
    </div>
    <div>
      <h3>${esc(work.title)}</h3><p>${esc(work.artist)} · ${esc(work.school)} · ${Number(work.year)}</p>
      <p>${esc(work.cat)} · اللون: ${esc(work.col)}</p><p><b>${m(work.price)}</b> ${stars(work.rate)}</p>
      <div class="bar">
        <button class="btn" data-a="fav" data-i="${work.id}">حفظ</button>
        <button class="btn alt" data-a="wall" data-i="${work.id}">معاينة على جدار</button>
        <button class="btn alt" data-a="card" data-i="${work.id}">طباعة البطاقة</button>
      </div>
      <h4>أدوات مرتبطة بالعمل</h4>
      ${work.tools.map(Pr).filter(Boolean).map(/* يحوّل كل عنصر إلى قيمة جديدة */ product => `<div class="row">
        <span>${esc(product.name)}</span><b>${m(product.price)}</b>
        <button class="btn" data-a="add" data-i="${product.id}">أضف</button>
      </div>`).join("") || "<p>لا أدوات مرتبطة.</p>"}
    </div>
  </div>`);
};
// يغيّر درجة تكبير الصورة
function zs(value) { $("#zi").style.transform = "scale(" + value + ")"; }
// يضبط مركز التكبير وفق موضع المؤشر
function zm(event) {
  const rect = event.currentTarget.getBoundingClientRect();
  $("#zi").style.transformOrigin =
    ((event.clientX - rect.left) / rect.width * 100) + "% " +
    ((event.clientY - rect.top) / rect.height * 100) + "%";
}
// يحفظ العمل في المجموعة المختارة
act.fav = id => {
  const name = prompt("اسم المجموعة: " + Object.keys(DB.colls).join("، "), "مفضلتي")?.trim();
  if (!name || name.length > 80 || ["__proto__", "constructor", "prototype"].includes(name)) return;
  if (!Object.hasOwn(DB.colls, name)) DB.colls[name] = [];
  if (!DB.colls[name].includes(Number(id))) DB.colls[name].push(Number(id));
  save(); toast("تم الحفظ في المجموعة");
};
// يفتح معاينة العمل على جدار افتراضي
act.wall = id => {
  const work = W(id);
  if (!work) return;
  modal(`<h3>معاينة على جدار</h3>
    <div class="bar">
      <label>لون الجدار <input type="color" id="wc" value="#e9e4da" oninput="wu()"></label>
      <label>الإضاءة <input type="range" id="wl" min="50" max="110" value="100" oninput="wu()"></label>
      <label>الحجم <select id="ws" onchange="wu()">
        <option value="40">40×30 سم</option><option value="80" selected>80×60 سم</option><option value="120">120×90 سم</option>
      </select></label>
    </div>
    <div class="wall" id="wall"><div class="pic" id="pic">${im(work)}</div><div class="sofa"></div></div>
    <small>عرض الجدار التقديري 250 سم.</small>`);
  wu();
};
// يحدّث لون الجدار وإضاءته وحجم العمل
function wu() {
  $("#wall").style.background = `radial-gradient(circle at 50% 15%,rgba(255,255,255,.4),transparent 60%),${$("#wc").value}`;
  $("#wall").style.filter = `brightness(${$("#wl").value}%)`;
  $("#pic").style.width = $("#ws").value / 250 * 100 + "%";
}
// يفتح بطاقة العمل للطباعة أو الحفظ PDF
act.card = id => {
  const work = W(id);
  if (!work) return;
  const printWindow = window.open("", "_blank");
  if (!printWindow) return toast("اسمح بالنوافذ المنبثقة");
  const image = work.img
    ? `<img src="${esc(new URL("img/" + work.img, location.href).href)}" style="max-width:100%;max-height:60vh">`
    : art(work.id, work.col, work.cat);
  printWindow.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">
    <title>${esc(work.title)}</title><style>@page{size:A5;margin:12mm}body{font-family:Tahoma,Arial;text-align:center}svg{width:100%}</style>
    </head><body><h1>${esc(work.title)}</h1>${image}<h3>${esc(work.artist)} · ${Number(work.year)}</h3>
    <p>${esc(work.cat)} · ${esc(work.school)}</p><small>ArtCanvas</small></body></html>`);
  printWindow.document.close();
  setTimeout(/* ينفّذ الإجراء بعد المهلة */ () => printWindow.print(), 400);
};
