// لوحة مالك محلية. لا يشغّل GitHub Pages خوادم Node.js.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "..");
const randomKey = () => crypto.randomBytes(32).toString("hex");
function sameKey(a, b) {
  const x = Buffer.from(String(a || ""));
  const y = Buffer.from(String(b || ""));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function ownerPage(directory) {
  const html = fs.readFileSync(path.join(directory, "index.html"), "utf8");
  return html.replace('data-page="home"', 'data-page="admin"')
    .replace('<script src="js/main.js"></script>',
      '<script src="js/admin.js"></script>\n<script src="js/backup.js"></script>\n' +
      '<script src="tools/owner-controls.js"></script>\n<script src="js/main.js"></script>');
}
function saveCatalog(directory, catalog) {
  const keys = ["works", "artists", "products"];
  if (!catalog || keys.some(key => !Array.isArray(catalog[key]) || catalog[key].length > 5000 ||
      catalog[key].some(item => !item || !Number.isSafeInteger(item.id) || item.id < 1))) {
    throw new Error("Invalid catalog");
  }
  for (const key of keys) {
    if (new Set(catalog[key].map(item => item.id)).size !== catalog[key].length) throw new Error("Duplicate ID");
  }
  const dataPath = path.join(directory, "js", "data.js");
  const jsonPath = path.join(directory, "artcanvas-data.json");
  const original = fs.readFileSync(dataPath, "utf8");
  const start = original.indexOf("const WORKS =");
  if (start < 0) throw new Error("Catalog header missing");
  const prefix = original.slice(0, start);
  const declarations = keys.map(key => {
    const name = key.toUpperCase();
    return "// بيانات الكتالوج: " + key + "\nconst " + name + " = " + JSON.stringify(catalog[key], null, 2) + ";\n";
  }).join("\n");
  const backup = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  for (const key of keys) backup[key] = catalog[key];
  fs.writeFileSync(dataPath + ".tmp", prefix + declarations, "utf8");
  fs.writeFileSync(jsonPath + ".tmp", JSON.stringify(backup, null, 2) + "\n", "utf8");
  fs.renameSync(dataPath + ".tmp", dataPath);
  fs.renameSync(jsonPath + ".tmp", jsonPath);
}
function createOwnerServer({ directory = root, key = randomKey() } = {}) {
  let session = "", expires = 0, attempts = 0, reset = Date.now() + 60000;
  const server = http.createServer((req, res) => {
    const port = server.address().port;
    const host = "127.0.0.1:" + port;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "no-referrer");
    const send = (status, text, type = "text/plain; charset=utf-8") => {
      res.writeHead(status, { "Content-Type": type }); res.end(text);
    };
    const redirect = location => { res.writeHead(303, { Location: location }); res.end(); };
    if (req.headers.host !== host) return send(403, "Forbidden");
    const url = new URL(req.url, "http://" + host);
    const route = url.pathname;
    const cookie = (req.headers.cookie || "").split(";").map(x => x.trim()).find(x => x.startsWith("owner_session="));
    const authenticated = session && Date.now() < expires && sameKey(cookie?.slice(14), session);
    if (req.method === "POST" && req.headers.origin !== "http://" + host) return send(403, "Forbidden");
    function readBody(callback) {
      let size = 0, chunks = [];
      req.on("data", chunk => {
        size += chunk.length;
        if (size > 2 * 1024 * 1024) { chunks = []; req.destroy(); return; }
        chunks.push(chunk);
      });
      req.on("end", () => callback(Buffer.concat(chunks).toString("utf8")));
    }
    if (route === "/login" && req.method === "GET") {
      return send(200, '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>دخول المالك</title><h1>دخول المالك</h1><p>أدخل المفتاح الظاهر في نافذة تشغيل اللوحة.</p><form method="post" action="/login"><input type="password" name="key" required autocomplete="off"><button>دخول</button></form></html>', "text/html; charset=utf-8");
    }
    if (route === "/login" && req.method === "POST") {
      if (Date.now() > reset) { attempts = 0; reset = Date.now() + 60000; }
      if (++attempts > 10) return send(429, "حاول بعد دقيقة");
      return readBody(body => {
        if (!sameKey(new URLSearchParams(body).get("key"), key)) return send(401, "مفتاح غير صحيح. ارجع وحاول مجددًا.");
        attempts = 0; session = randomKey(); expires = Date.now() + 8 * 3600000;
        res.setHeader("Set-Cookie", "owner_session=" + session + "; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800");
        redirect("/owner");
      });
    }
    if (route === "/logout" && req.method === "POST") {
      session = ""; expires = 0;
      res.setHeader("Set-Cookie", "owner_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0");
      return redirect("/login");
    }
    if (route === "/publish" && req.method === "POST") {
      if (!authenticated) return send(401, "سجل الدخول أولًا");
      return readBody(body => {
        try { saveCatalog(directory, JSON.parse(body)); send(200, "حُفظ الكتالوج في ملفات المشروع. ارفع التغييرات عبر GitHub Desktop."); }
        catch { send(400, "تعذر حفظ الكتالوج. تحقق من البيانات وصلاحية الملفات."); }
      });
    }
    if (req.method !== "GET") return send(405, "Method not allowed");
    if (route === "/owner" || ["/js/admin.js", "/js/backup.js", "/tools/owner-controls.js"].includes(route)) {
      if (!authenticated) return redirect("/login");
      if (route === "/owner") return send(200, ownerPage(directory), "text/html; charset=utf-8");
    }
    const relative = route === "/" ? "index.html" : route.slice(1);
    if (!/^(?:[a-z0-9_-]+\.html|(?:js|css|img)\/[a-z0-9_-]+\.(?:js|css|png|jpg|jpeg|webp|gif)|tools\/owner-controls\.js)$/i.test(relative) ||
        relative === "admin.html") return send(404, "Not found");
    const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };
    try { send(200, fs.readFileSync(path.join(directory, relative)), types[path.extname(relative)] || "application/octet-stream"); }
    catch { send(404, "Not found"); }
  });
  return server;
}
if (require.main === module) {
  const key = randomKey();
  const server = createOwnerServer({ key });
  server.listen(4173, "127.0.0.1", () => {
    console.log("لوحة المالك: http://127.0.0.1:4173/login");
    console.log("مفتاح الدخول لهذه الجلسة: " + key);
    console.log("لا تشارك المفتاح. أوقف اللوحة باستخدام Ctrl+C.");
  });
  server.on("error", error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { createOwnerServer, ownerPage, saveCatalog };
