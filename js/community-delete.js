// Add a delete control to each community post in the local demo.
const originalRender = render;
render = function () {
  originalRender();
  if (document.body.dataset.page !== "community") return;
  document.querySelectorAll("#app .grid .card").forEach((card, index) => {
    const post = DB.comm[index];
    if (!post) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn alt";
    button.textContent = "حذف المشاركة";
    button.addEventListener("click", () => {
      if (!confirm("هل تريد حذف هذه المشاركة؟")) return;
      DB.comm = DB.comm.filter(item => item.id !== post.id);
      save();
      render();
      toast("تم حذف المشاركة");
    });
    card.appendChild(button);
  });
};
render();
