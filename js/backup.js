// وحدة من وحدات ArtCanvas · backup.js
// Export and restore local data from the administration page.
// ينزّل نسخة JSON من بيانات المتصفح
function exportBackup() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "artcanvas-backup.json";
  link.click();
  setTimeout(/* ينفّذ الإجراء بعد المهلة ضمن exportBackup */ () => URL.revokeObjectURL(url), 1000);
}

// يتحقق من بنية النسخة الاحتياطية قبل استيرادها
function validBackup(data) {
  // يتحقق من أن الحقول المطلوبة نصوص
  const hasText = (item, keys) => item && keys.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ key => typeof item[key] === "string");
  // يتحقق من صلاحية المعرّف الرقمي
  const validId = item => item && Number.isSafeInteger(item.id) && item.id > 0;
  // يسمح بأسماء ملفات الصور البسيطة فقط
  const imageName = name => typeof name === "string" && /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(name);
  // يتحقق من أن القيمة رقم محدود وغير سالب
  const number = value => typeof value === "number" && Number.isFinite(value) && value >= 0;
  if (!data || !Array.isArray(data.works) || !Array.isArray(data.artists) ||
      !Array.isArray(data.products) || !Array.isArray(data.orders) ||
      !Array.isArray(data.comm) || !Array.isArray(data.follows) || !Array.isArray(data.pw) ||
      !data.cart || typeof data.cart !== "object" || !data.colls || typeof data.colls !== "object") return false;
  if (!data.works.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ w => validId(w) && hasText(w, ["title", "artist", "cat", "school", "col"]) &&
      number(w.price) && number(w.year) && number(w.rate) && Array.isArray(w.tools) &&
      w.tools.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ id => Number.isSafeInteger(id)) && (!w.img || imageName(w.img)))) return false;
  if (!data.artists.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ a => validId(a) && hasText(a, ["name", "years", "school", "style", "bio", "col"]) &&
      Object.hasOwn(PAL, a.col) && Array.isArray(a.works) &&
      a.works.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ w => Array.isArray(w) && w.slice(0, 3).every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ v => typeof v === "string") &&
        (!w[3] || imageName(w[3]))) && (!a.img || imageName(a.img)))) return false;
  if (!data.products.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ p => validId(p) && hasText(p, ["name", "brand", "level", "cat", "material", "use"]) &&
      imageName(p.img) && number(p.price) && number(p.stock) && number(p.rate))) return false;
  if (!data.comm.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ p => validId(p) && hasText(p, ["n", "t", "img"]) &&
      !!postImage(p.img) && Array.isArray(p.cm) && p.cm.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ c => typeof c === "string"))) return false;
  if (!data.orders.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ o => o && typeof o.id === "string" && typeof o.date === "string" &&
      typeof o.status === "string" && number(o.total) && Array.isArray(o.items) &&
      o.items.every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ i => hasText(i, ["name"]) && number(i.q) && number(i.price)))) return false;
  return Object.values(data.colls).every(/* يتحقق من مطابقة جميع العناصر ضمن validBackup */ ids => Array.isArray(ids) && ids.every(Number.isSafeInteger)) &&
    Object.values(data.cart).every(number) && data.follows.every(Number.isSafeInteger) && data.pw.every(Number.isSafeInteger);
}

// يستورد نسخة JSON بعد التحقق والتأكيد
async function importBackup(file) {
  if (!file) return;
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error("File too large");
    const data = JSON.parse(await file.text());
    if (!validBackup(data)) throw new Error("Invalid backup");
    if (!confirm("هل تريد استبدال البيانات الحالية بالنسخة المستوردة؟")) return;
    localStorage.setItem(LS, JSON.stringify(data));
    location.reload();
  } catch (error) {
    alert("تعذر استيراد الملف. تأكد من صحة نسخة ArtCanvas ومن أن حجمها أقل من 5 ميغابايت.");
  }
}

const backupPanel = document.createElement("section");
backupPanel.className = "bar backup-panel";
backupPanel.setAttribute("aria-label", "نسخ البيانات");
backupPanel.innerHTML = '<button class="btn" type="button" id="exportBackup">حفظ JSON</button>' +
  '<label>استيراد نسخة JSON <input type="file" id="importBackup" accept=".json,application/json"></label>';
document.getElementById("app").before(backupPanel);
document.getElementById("exportBackup").addEventListener("click", exportBackup);
document.getElementById("importBackup").addEventListener("change", /* يعالج الحدث عند وقوعه */ event => importBackup(event.target.files[0]));
