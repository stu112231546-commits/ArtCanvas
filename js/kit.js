// وحدة من وحدات ArtCanvas · kit.js
// Select affordable tools by category within the requested budget.
let suggestedKit = [];
// يختار أدوات مناسبة ضمن الميزانية
function buildKit() {
  let remaining = Number(F.kb);
  const selected = [];
  const candidates = DB.products.filter(/* يحتفظ بالعناصر المطابقة للشرط ضمن buildKit */ product =>
    product.use.split("|").includes(F.kt) &&
    (product.level === F.kl || product.level === "الكل") && product.stock > 0
  );
  for (const category of new Set(candidates.map(/* يحوّل كل عنصر إلى قيمة جديدة ضمن buildKit */ product => product.cat))) {
    const best = candidates.filter(/* يحتفظ بالعناصر المطابقة للشرط ضمن buildKit */ product => product.cat === category && product.price <= remaining)
      .sort(/* يقارن العناصر لترتيبها ضمن buildKit */ (a, b) => b.rate - a.rate || a.price - b.price)[0];
    if (best) { selected.push(best); remaining -= best.price; }
  }
  suggestedKit = selected.map(/* يحوّل كل عنصر إلى قيمة جديدة ضمن buildKit */ product => product.id);
  if (!selected.length) return "<p>جرّب زيادة الميزانية أو تغيير الاختيارات.</p>";
  return `<div class="grid">${selected.map(pc).join("")}</div>
    <h3>مجموع الحزمة: ${m(selected.reduce(/* يجمع القيم في نتيجة واحدة ضمن buildKit */ (sum, product) => sum + product.price, 0))}</h3>
    <button class="btn" data-a="kitadd">أضف الحزمة للسلة</button>`;
}
// يعرض أسئلة مستشار الأدوات ونتيجته
V.kit = () => `<div class="page-heading"><p class="eyebrow">اختيار الأدوات</p><h2>مستشار الأدوات</h2></div>
  <p>حدد نوع الرسم ومستواك وميزانيتك لاقتراح أدوات مناسبة.</p>
  <div class="bar">${sel("kt", MED, "نوع الرسم")} ${sel("kl", ["مبتدئ", "محترف"], "مستوى الخبرة")}
    ${num("kb", "الميزانية (د.ل)")}</div>
  ${F.kt && F.kl && Number(F.kb) > 0 ? buildKit() : ""}`;
// يضيف أدوات الحزمة المتاحة إلى السلة
act.kitadd = () => {
  let count = 0;
  for (const id of suggestedKit) {
    const quantity = Number(DB.cart[id]) || 0;
    if (quantity < Pr(id).stock) { DB.cart[id] = quantity + 1; count++; }
  }
  save(); render(); toast(count ? "أُضيفت الأدوات المتاحة للسلة" : "لا يوجد مخزون إضافي");
};
