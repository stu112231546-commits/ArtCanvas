// وحدة من وحدات ArtCanvas · main.js
// Start the application after all page modules have registered their views.
const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#site-nav");
if (menuButton && navigation) {
  menuButton.addEventListener("click", /* يعالج الحدث عند وقوعه */() => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("expanded", !expanded);
  });
  const currentPage = location.pathname.split("/").pop() || "index.html";
  navigation.querySelectorAll("a").forEach(/* ينفّذ الإجراء لكل عنصر */ link => {
    if (link.getAttribute("href") === currentPage) link.setAttribute("aria-current", "page");
  });
}
render();

// حدّث العرض عند تغير بيانات الموقع في تبويب آخر من المتصفح نفسه.
if (typeof window.addEventListener === "function") {
  window.addEventListener("storage", event => {
    if (event.key !== LS && event.key !== null) return;
    DB = loadData();
    render();
  });
}
