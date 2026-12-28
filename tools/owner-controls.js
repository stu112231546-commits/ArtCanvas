// هذه الأدوات تعمل في جلسة المالك المحلية فقط.
const ownerTools = document.createElement("section");
ownerTools.className = "bar";
ownerTools.innerHTML = '<button class="btn" id="publish-catalog" type="button">حفظ الكتالوج في ملفات المشروع</button>' +
  '<form method="post" action="/logout"><button class="btn alt">تسجيل الخروج</button></form>';
document.getElementById("app").before(ownerTools);
document.getElementById("publish-catalog").addEventListener("click", async () => {
  if (!confirm("حفظ الأعمال والفنانين والمنتجات في ملفات المشروع؟")) return;
  try {
    const response = await fetch("/publish", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ works: DB.works, artists: DB.artists, products: DB.products })
    });
    alert(await response.text());
  } catch { alert("تعذر الاتصال باللوحة المحلية."); }
});
