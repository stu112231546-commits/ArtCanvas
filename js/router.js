// وحدة من وحدات ArtCanvas · router.js
// Page modules register views in V and actions in act.
// يعرض الصفحة المطلوبة ويحدّث عدد عناصر السلة
function render() {
  const page = document.body.dataset.page;
  const view = Object.hasOwn(V, page) ? V[page] : V.home;
  $("#app").innerHTML = view();
  $("#cb").textContent = Object.values(DB.cart).reduce(/* يجمع القيم في نتيجة واحدة ضمن render */ (sum, quantity) => sum + Number(quantity), 0);
}

document.addEventListener("click", /* يعالج الحدث عند وقوعه */ event => {
  const target = event.target.closest("[data-a]");
  if (!target || !Object.hasOwn(act, target.dataset.a)) return;
  act[target.dataset.a](target.dataset.i, target);
});
