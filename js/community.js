// وحدة من وحدات ArtCanvas · community.js
// Community posts live in this browser's local storage.
// يتحقق من صيغة صورة المشاركة قبل عرضها
function postImage(source) {
  return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(source || "")
    ? source : "";
}

// يعرض نموذج المشاركة وبطاقات المجتمع
V.community = () => `
  <div class="page-heading">
    <p class="eyebrow">مساحة الفنانين</p>
    <h2>معرض المجتمع</h2>
    <p>شارك عملك وأضف تعليقًا على أعمال الآخرين.</p>
  </div>
  <form class="bar" id="post-form">
    <label>اسمك <input name="name" maxlength="80" required></label>
    <label>عنوان العمل <input name="title" maxlength="120" required></label>
    <label>الصورة <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required></label>
    <button class="btn" type="submit">نشر المشاركة</button>
  </form>
  <div class="grid">
    ${DB.comm.map(/* يحوّل كل عنصر إلى قيمة جديدة */ post => `
      <article class="card">
        ${postImage(post.img) ? `<img class="post-image" src="${postImage(post.img)}" alt="${esc(post.t)}">` : ""}
        <h4>${esc(post.t)}</h4><p>بواسطة ${esc(post.n)}</p>
        <div class="row">
          <button class="btn alt" data-a="like" data-i="${Number(post.id)}">إعجاب · ${Number(post.likes) || 0}</button>
          <button class="btn alt" data-a="deletePost" data-i="${Number(post.id)}">حذف المشاركة</button>
        </div>
        ${post.cm.map(/* يحوّل كل عنصر إلى قيمة جديدة */ comment => `<div class="cm">${esc(comment)}</div>`).join("")}
        <form class="comment-form row" data-post="${Number(post.id)}">
          <input name="comment" aria-label="التعليق" placeholder="اكتب تعليقًا" maxlength="300" required>
          <button class="btn" type="submit">إرسال</button>
        </form>
      </article>`).join("") || "<p>لا توجد مشاركات بعد. أضف أول عمل.</p>"}
  </div>`;

// يقرأ الصورة ويصغّرها قبل حفظها محليًا
function readPostImage(file) {
  return new Promise(/* يدير اكتمال العملية غير المتزامنة ضمن readPostImage */ (resolve, reject) => {
    if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) {
      reject(new Error("اختر صورة JPG أو PNG أو WebP بحجم لا يتجاوز 8 ميغابايت."));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    // يضبط حجم الصورة ويحوّلها إلى JPEG
    image.onload = () => {
      try {
        const scale = Math.min(1, 900 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", .78));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    // يعالج تعذر قراءة الصورة
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("تعذر قراءة الصورة."));
    };
    image.src = url;
  });
}

document.addEventListener("submit", /* يعالج الحدث عند وقوعه */ async event => {
  const form = event.target;
  if (form.id === "post-form") {
    event.preventDefault();
    const button = form.querySelector("button");
    button.disabled = true;
    try {
      const image = await readPostImage(form.elements.image.files[0]);
      DB.comm.unshift({
        id: Date.now(), n: form.elements.name.value.trim(),
        t: form.elements.title.value.trim(), img: image, likes: 0, cm: []
      });
      try { save(); } catch (error) { DB.comm.shift(); throw error; }
      render();
      toast("تم نشر المشاركة محليًا");
    } catch (error) {
      toast(error.message || "تعذر نشر المشاركة");
      button.disabled = false;
    }
  } else if (form.matches(".comment-form")) {
    event.preventDefault();
    const post = DB.comm.find(/* يبحث عن أول عنصر مطابق */ item => item.id == form.dataset.post);
    const comment = form.elements.comment.value.trim();
    if (!post || !comment) return;
    post.cm.push(comment);
    save();
    render();
  }
});

// يزيد عدد الإعجابات للمشاركة
act.like = id => {
  const post = DB.comm.find(/* يبحث عن أول عنصر مطابق */ item => item.id == id);
  if (!post) return;
  post.likes = (Number(post.likes) || 0) + 1;
  save();
  render();
};
// يحذف المشاركة بعد تأكيد المستخدم
act.deletePost = id => {
  if (!confirm("هل تريد حذف هذه المشاركة؟")) return;
  DB.comm = DB.comm.filter(/* يحتفظ بالعناصر المطابقة للشرط */ item => item.id != id);
  save();
  render();
  toast("تم حذف المشاركة");
};
