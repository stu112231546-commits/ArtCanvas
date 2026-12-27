// Shared DOM helpers and browser-local data.
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? "").replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const LS = "artcanvas_v2";

function initialData() {
  return {
    works: WORKS, artists: ARTISTS, products: PRODUCTS,
    orders: [], comm: [], cart: {}, colls: { "مفضلتي": [] }, follows: [], pw: []
  };
}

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
function save() {
  try {
    localStorage.setItem(LS, JSON.stringify(DB));
  } catch (error) {
    alert("تعذر حفظ البيانات في المتصفح. صدّر نسخة JSON وراجع مساحة التخزين.");
    throw error;
  }
}
const W = id => DB.works.find(work => work.id == id);
const Pr = id => DB.products.find(product => product.id == id);
const A = id => DB.artists.find(artist => artist.id == id);
const F = {};
const V = {};
const AD = {};
const act = {};
const uniq = (items, key) => [...new Set(items.map(item => item[key]))];
function normalizeText(value) {
  return String(value ?? "").toLowerCase().normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670ـ]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").trim();
}
function matchesText(value, query) {
  return normalizeText(value).includes(normalizeText(query));
}
const m = value => Number(Number(value).toFixed(2)) + " د.ل";
function stars(value) {
  const count = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
  return "★".repeat(count) + "☆".repeat(5 - count);
}

let toastTimer;
function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.className = "show";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { element.className = ""; }, 2200);
}

let previousFocus;
function modal(html) {
  const element = $("#modal");
  if (!element.classList.contains("open")) previousFocus = document.activeElement;
  element.innerHTML = '<div class="mb" role="dialog" aria-modal="true" aria-label="تفاصيل">' +
    '<button class="x" type="button" aria-label="إغلاق" onclick="closeM()">✕</button>' + html + "</div>";
  element.className = "open";
  element.querySelector(".x").focus();
}
function closeM() {
  const element = $("#modal");
  if (!element.classList.contains("open")) return;
  element.className = "";
  if (previousFocus && previousFocus.isConnected) previousFocus.focus();
}
$("#modal").onclick = event => {
  if (event.target.id === "modal") closeM();
};
document.addEventListener("keydown", event => {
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
const sel = (key, options, label) => `<select aria-label="${esc(label)}" onchange="F.${key}=this.value;render()">
  <option value="">${esc(label)}</option>
  ${options.map(value => `<option value="${esc(value)}" ${F[key] == value ? "selected" : ""}>${esc(value)}</option>`).join("")}
</select>`;
const num = (key, label) => `<input type="number" min="0" aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(F[key] || "")}" onchange="F.${key}=this.value;render()">`;
const txt = (key, label) => `<input aria-label="${esc(label)}" placeholder="${esc(label)}" value="${esc(F[key] || "")}" onchange="F.${key}=this.value;render()">`;
