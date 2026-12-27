// وحدة من وحدات ArtCanvas · art.js
// Deterministic SVG artwork for catalog entries without a photograph.
// ينشئ سلسلة أرقام شبه عشوائية قابلة للتكرار
function randomSequence(seed) {
  return /* ينفّذ دالة مساعدة في js/art.js ضمن randomSequence */ () => {
    seed = seed * 16807 % 2147483647;
    return seed / 2147483647;
  };
}

// يرسم صورة SVG بديلة حسب اللون والنوع والمعرّف
function art(seed, color, category) {
  const id = Number(seed) || 1;
  const random = randomSequence(id * 97 + 13);
  const palette = Object.hasOwn(PAL, color) ? PAL[color] : PAL["رمادي"];
  // يختار لونًا من لوحة الألوان باستخدام المولّد
  const pickColor = () => palette[Math.floor(random() * palette.length)];
  const shapeCounts = { "ألوان مائية": 14, "رسم رقمي": 22, "فن تجريدي": 18 };
  const background = category === "فحم ورصاص" ? "#e8e6e1" : palette[category === "ألوان مائية" ? 3 : 0];
  const shapes = [
    `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs><filter id="blur-${id}"><feGaussianBlur stdDeviation="9"/></filter></defs>
      <rect width="400" height="300" fill="${background}"/>`
  ];

  for (let index = 0; index < (shapeCounts[category] || 40); index++) {
    const x = random() * 400;
    const y = random() * 300;
    const fill = pickColor();
    if (category === "ألوان مائية") {
      shapes.push(`<circle cx="${x}" cy="${y}" r="${40 + random() * 60}"
        fill="${fill}" opacity=".45" filter="url(#blur-${id})"/>`);
    } else if (category === "رسم رقمي") {
      shapes.push(`<polygon points="${x},${y} ${x + random() * 120},${y + random() * 60}
        ${x + random() * 60 - 30},${y + random() * 120}" fill="${fill}" opacity=".8"/>`);
    } else if (category === "فن تجريدي") {
      shapes.push(random() < .5
        ? `<rect x="${x}" y="${y}" width="${20 + random() * 120}" height="${20 + random() * 90}" fill="${fill}" opacity=".85"/>`
        : `<circle cx="${x}" cy="${y}" r="${10 + random() * 50}" fill="${fill}" opacity=".85"/>`);
    } else if (category === "فحم ورصاص") {
      shapes.push(`<path d="M${x} ${y}q${random() * 80 - 40} ${random() * 80 - 40}
        ${random() * 120 - 60} ${random() * 60 - 30}" stroke="#333" stroke-width="${.5 + random() * 3}" fill="none" opacity=".5"/>`);
    } else {
      shapes.push(`<path d="M${x} ${y}q${random() * 60} ${random() * 40 - 20}
        ${random() * 90} ${random() * 30 - 15}" stroke="${fill}" stroke-width="${6 + random() * 10}"
        stroke-linecap="round" fill="none" opacity=".9"/>`);
    }
  }
  return shapes.join("") + "</svg>";
}
