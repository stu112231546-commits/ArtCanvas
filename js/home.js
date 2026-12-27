// وحدة من وحدات ArtCanvas · home.js
// Curated landing page. All artwork and counts come from the local catalog.
// يبني الصفحة الرئيسية وأقسامها
V.home = () => {
  const sections = [
    ["gallery", "art_basic.jpg", "المعرض الفني", "تصفح الأعمال واكتشف تفاصيلها"],
    ["artists", "monal.jpg", "موسوعة الفنانين", "تعرف على الفنانين ومدارسهم"],
    ["store", "shop.png", "متجر الأدوات", "قارن الأدوات والأسعار"],
    ["kit", "indix2.jpg", "مستشار الأدوات", "اختر حزمة تناسب ميزانيتك"],
    ["community", "basic.jpg", "مجتمع الفنانين", "شارك أعمالك مع المجتمع"],
    ["me", "indix1.jpg", "مكتبتي", "ارجع إلى أعمالك المفضلة"]
  ];
  return `
    <section class="feature" aria-labelledby="feature-title">
      <div class="feature-copy">
        <p class="eyebrow"><span></span> مساحة للفن والإبداع</p>
        <h1 id="feature-title">اكتشف عالم <bdi>ArtCanvas</bdi></h1>
        <p class="feature-description">معرض للأعمال الفنية، وموسوعة للفنانين، ومتجر لأدوات الرسم في مساحة واحدة.</p>
        <div class="feature-actions">
          <a class="btn" href="gallery.html">استكشف المعرض <span aria-hidden="true">←</span></a>
          <a class="btn alt" href="store.html">تصفح الأدوات</a>
        </div>
        <div class="feature-stats">
          <div><strong>${DB.works.length}</strong><span>عمل فني</span></div>
          <div><strong>${DB.artists.length}</strong><span>فنانين</span></div>
          <div><strong>${DB.products.length}</strong><span>أداة في المتجر</span></div>
        </div>
      </div>
      <div class="feature-art">
        <img src="img/artistic.jpg" alt="تشكيلة من أدوات وألوان الرسم">
        <span class="art-caption">Studio &amp; Canvas Artistic</span>
      </div>
    </section>
    <section class="home-section">
      <div class="section-heading"><div><p class="eyebrow">اكتشف</p><h2>أقسام الموقع</h2></div></div>
      <div class="tiles">${sections.map(/* يحوّل كل عنصر إلى قيمة جديدة */ ([page, image, title, description]) => `
        <a class="tile" href="${page}.html">
          <img src="img/${image}" alt="" loading="lazy">
          <div><b>${title}</b><small>${description}</small></div>
          <span class="tile-arrow" aria-hidden="true">←</span>
        </a>`).join("")}</div>
    </section>
    <section class="home-section">
      <div class="section-heading">
        <div><p class="eyebrow">من المجموعة</p><h2>أعمال مختارة</h2></div>
        <a class="text-link" href="gallery.html">عرض المعرض ←</a>
      </div>
      <div class="grid">${DB.works.slice(0, 4).map(wc).join("")}</div>
    </section>`;
};
