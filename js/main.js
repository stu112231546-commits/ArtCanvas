// Start the application after all page modules have registered their views.
const menuButton = document.querySelector("#menu-toggle");
const navigation = document.querySelector("#site-nav");
if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    navigation.classList.toggle("expanded", !expanded);
  });
  const currentPage = location.pathname.split("/").pop() || "index.html";
  navigation.querySelectorAll("a").forEach(link => {
    if (link.getAttribute("href") === currentPage) link.setAttribute("aria-current", "page");
  });
}
render();
