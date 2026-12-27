// وحدة من وحدات ArtCanvas · artists.js
// Artist directory and following.
// يرشح الفنانين ويعرض بطاقاتهم
V.artists = () => {
  const artists = DB.artists.filter(/* يحتفظ بالعناصر المطابقة للشرط */ artist =>
    (!F.as || artist.school === F.as) &&
    (!F.aq || matchesText(artist.name + " " + artist.bio + " " + artist.style, F.aq))
  );
  return `
    <div class="page-heading"><p class="eyebrow">أشخاص ومدارس</p><h2>موسوعة الفنانين</h2></div>
    <div class="bar">${sel("as", uniq(DB.artists, "school"), "المدرسة الفنية")} ${txt("aq", "بحث عن فنان")}</div>
    <div class="grid">${artists.map(/* يحوّل كل عنصر إلى قيمة جديدة */ artist => `
      <article class="card pad">
        <div class="av" style="background:linear-gradient(135deg,${PAL[artist.col][0]},${PAL[artist.col][2]})">
          ${artist.img ? `<img src="img/${esc(artist.img)}" alt="" loading="lazy">` : esc(artist.name[0])}
        </div>
        <h4>${esc(artist.name)}</h4><p>${esc(artist.years)} · ${esc(artist.school)}</p>
        <small>${esc(artist.style)}</small>
        <div class="row"><button class="btn alt" data-a="artist" data-i="${artist.id}">تفاصيل الفنان</button></div>
      </article>`).join("") || "<p>لا نتائج مطابقة.</p>"}</div>`;
};
// يفتح تفاصيل الفنان وأعماله
act.artist = id => {
  const artist = A(id);
  if (!artist) return;
  const followed = DB.follows.includes(artist.id);
  modal(`<h3>${esc(artist.name)}</h3><p>${esc(artist.years)} · ${esc(artist.school)}</p>
    <p>${esc(artist.bio)}</p><p><b>الأسلوب:</b> ${esc(artist.style)}</p><h4>أعمال مختارة</h4>
    ${artist.works.map(/* يحوّل كل عنصر إلى قيمة جديدة */ work => `<div class="story">
      ${work[3] ? `<img class="aw" src="img/${esc(work[3])}" alt="">` : ""}
      <b>${esc(work[0])}</b> (${esc(work[1])})<p>${esc(work[2])}</p>
    </div>`).join("") || "<p>لم تُضف لوحات بعد.</p>"}
    <button class="btn" data-a="follow" data-i="${artist.id}">${followed ? "إلغاء المتابعة" : "متابعة الفنان"}</button>`);
};
// يضيف الفنان إلى المتابعة أو يزيله منها
act.follow = id => {
  id = Number(id);
  const index = DB.follows.indexOf(id);
  if (index < 0) DB.follows.push(id);
  else DB.follows.splice(index, 1);
  save(); act.artist(id);
};
