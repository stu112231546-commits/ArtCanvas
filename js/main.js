// Shared navigation and keyboard support. Page modules register their views first.
const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#site-nav");
if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("expanded", !expanded);
  });
  navigation.querySelectorAll("a").forEach(link => {
    if (link.getAttribute("href") === location.pathname.split("/").pop() ||
        (!location.pathname.split("/").pop() && link.getAttribute("href") === "index.html")) {
      link.setAttribute("aria-current", "page");
    }
  });
}
document.addEventListener("keydown", event => {
  const card = event.target.closest("[data-a]");
  if (card && card.tagName === "DIV" && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    card.click();
  }
});
const renderPage = render;
render = function () {
  renderPage();
  document.querySelectorAll("#app .art[data-a]").forEach(card => {
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "عرض تفاصيل العمل الفني");
  });
};
render();
