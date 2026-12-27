// وحدة من وحدات ArtCanvas · core.js
// Shared DOM helpers and browser-local data.
// يعثر على أول عنصر يطابق محدد CSS
const $ = selector => document.querySelector(selector);
// يحوّل محارف HTML الخاصة إلى كيانات آمنة للعرض
const esc = value => String(value ?? "").replace(/[&<>"']/g, /* يحدد النص البديل لكل تطابق */ character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const LS = "artcanvas_v2";

// يبني الحالة الابتدائية من بيانات الكتالوج
function initialData() {
  return {
    works: WORKS, artists: ARTISTS, products: PRODUCTS,
    orders: [], comm: [], cart: {}, colls: { "مفضلتي": [] }, follows: [], pw: []
  };
}

// يقرأ الحالة المحلية ويتعامل مع البيانات غير الصالحة
function loadData() {
  try {
    const stored = JSON.parse(localStorage.getItem(LS) || "null");
    if (stored && Array.isArray(stored.works) && Array.isArray(stored.artists) &&
        Array.isArray(stored.products) && Array.isArray(stored.orders) &&
        Array.isArray(stored.comm) && stored.cart && stored.colls &&
        Array.isArray(stored.follows) && Array.isArray(stored.pw)) return stored;
  } catch (error) {
    console.warn("تعذر قراءة البيانات المحلية", error);
  }
  return initialData();
}

let DB = loadData();
// يحفظ الحالة الحالية في تخزين المتصفح
function save() {
  try {
    localStorage.setItem(LS, JSON.stringify(DB));
  } catch (error) {
    alert("تعذر حفظ البيانات في المتصفح. صدّر نسخة JSON وراجع مساحة التخزين.");
    throw error;
  }
}
// يبحث عن عمل فني بمعرّفه
const W = id => DB.works.find(/* يبحث عن أول عنصر مطابق */ work => work.id == id);
// يبحث عن منتج بمعرّفه
const Pr = id => DB.products.find(/* يبحث عن أول عنصر مطابق */ product => product.id == id);
// يبحث عن فنان بمعرّفه
const A = id => DB.artists.find(/* يبحث عن أول عنصر مطابق */ artist => artist.id == id);
const F = {};
const V = {};
const AD = {};
const act = {};
// يجمع القيم الفريدة لحقل من قائمة
const uniq = (items, key) => [...new Set(items.map(/* يحوّل كل عنصر إلى قيمة جديدة */ item => item[key]))];
// يوحّد بعض أشكال الحروف العربية ويحذف التشكيل للبحث
function normalizeText(value) {
  return String(value ?? "").toLowerCase().normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670ـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").trim();
}
// يفحص احتواء النص على عبارة البحث بعد توحيدها
function matchesText(value, query) {
  return normalizeText(value).includes(normalizeText(query));
}
// ينسّق القيمة المالية بالدينار الليبي
const m = value => Number(Number(value).toFixed(2)) + " د.ل";
// يحوّل التقييم إلى نجوم بين صفر وخمسة
function stars(value) {
  const count = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

let toastTimer;
// يعرض رسالة مؤقتة للمستخدم
function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.className = "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(/* ينفّذ الإجراء بعد المهلة ضمن toast */ () => { element.className = ""; }, 2200);
}

let previousFocus;
// يفتح نافذة التفاصيل وينقل التركيز إليها
function modal(html) {
  const element = $("#modal");
  if (!element.classList.contains("open")) previousFocus = document.activeElement;
  element.innerHTML = '<div class="mb" role="dialog" aria-modal="true" aria-label="تفاصيل">' +
    '<button class="x" type="button" aria-label="إغلاق" onclick="closeM()">✕</button>' + html + "</div>";
  element.className = "open";
  element.querySelector(".x").focus();
}
// يغلق نافذة التفاصيل ويعيد التركيز
function closeM() {
  const element = $("#modal");
  if (!element.classList.contains("open")) return;
  element.className = "";
  if (previousFocus && previousFocus.isConnected) previousFocus.focus();
}
// ينفّذ الإجراء onclick
$("#modal").onclick = event => {
  if (event.target.id === "modal") closeM();
};
document.addEventListener("keydown", /* يعالج الحدث عند وقوعه */ event => {
  if (!$("#modal").classList.contains("open")) return;
  if (event.key === "Escape") closeM();
  if (event.key !== "Tab") return;
  const focusable = [...$("#modal").querySelectorAll("button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], textarea")];
  if (!focusable.length) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

// Filter names are defined by the page modules.
// يبني قائمة اختيار مرتبطة بمرشح
const sel = (key, options, label) => `<select aria-label="${esc(label)}" onchange="F.${key}=this.value;render()">
  <option value="">${esc(label)}</option>
  ${options.map(/* يحوّل كل عنصر إلى قيمة جديدة */ value => `<option value="${esc(value)}" ${F[key] == value ? "selected" : ""}>${esc(value)}</option>`).join("")}
</select>`;
// يبني حقل رقم لحدود الترشيح
const num = (key, label) => `<input type="number" min="0" aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(F[key] || "")}" onchange="F.${key}=this.value;render()">`;
// يبني حقل بحث مرتبطًا بمرشح
const txt = (key, label) => `<input aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(F[key] || "")}" onchange="F.${key}=this.value;render()">`;
