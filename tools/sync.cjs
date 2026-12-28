// أدوات تطوير المشروع · sync.cjs
// Opt-in Git synchronization for the ArtCanvas repository.
// Run: node tools/sync.cjs --watch
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const repository = "https://github.com/stu112231546-commits/ArtCanvas.git";
const root = path.resolve(__dirname, "..");

// يشغّل أمر Git ويتحقق من نتيجة التنفيذ
function git(directory, args, acceptable = [0]) {
  const result = spawnSync("git", ["-C", directory, ...args], {
    encoding: "utf8", timeout: 90000, windowsHide: true
  });
  if (result.error || !acceptable.includes(result.status)) {
    throw new Error((result.stderr || result.error?.message || "Git failed").trim());
  }
  return { code: result.status, output: result.stdout || "" };
}

// يحصر المزامنة في أنواع ملفات المشروع المسموح بها
function allowedFile(file) {
  return /^(?:[a-zA-Z0-9_-]+\.html|artcanvas-data\.json|README\.md|tools\/owner-controls\.js)$/.test(file) ||
    /^(?:css\/[a-zA-Z0-9_-]+\.css|js\/[a-zA-Z0-9_-]+\.js|img\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|gif)|(?:tests|tools)\/[a-zA-Z0-9_-]+\.cjs)$/i.test(file);
}

// ينفذ دورة مزامنة مع فحص الفرع والتعارضات
function syncOnce(directory = root, expectedRemote = repository, executeGit = git) {
  // يشغّل عملية Git في المجلد المحدد
  const run = (args, acceptable) => executeGit(directory, args, acceptable);
  const branch = run(["branch", "--show-current"]).output.trim();
  if (branch !== "main") throw new Error("المزامنة متاحة لفرع main فقط.");
  const remote = run(["remote", "get-url", "origin"]).output.trim();
  if (remote !== expectedRemote) throw new Error("عنوان origin لا يطابق مستودع ArtCanvas المتوقع.");
  if (run(["diff", "--cached", "--quiet"], [0, 1]).code !== 0) {
    throw new Error("توجد ملفات مجهزة للالتزام. أكملها أو ألغِ تجهيزها في GitHub Desktop أولًا.");
  }
  const changes = run(["status", "--porcelain=v1", "-z", "--no-renames", "--untracked-files=all"])
    .output.split("\0").filter(Boolean).map(/* يحوّل كل عنصر إلى قيمة جديدة ضمن syncOnce */ entry => entry.slice(3));
  const unexpected = changes.filter(/* يحتفظ بالعناصر المطابقة للشرط ضمن syncOnce */ file => !allowedFile(file));
  if (unexpected.length) throw new Error("توجد ملفات خارج نطاق الموقع. راجعها في GitHub Desktop قبل المزامنة.");

  run(["fetch", "origin", "main"]);
  const counts = run(["rev-list", "--left-right", "--count", "HEAD...origin/main"])
    .output.trim().split(/\s+/).map(Number);
  const [ahead, behind] = counts;
  if (behind && (ahead || changes.length)) {
    throw new Error("توجد تغييرات محلية وأخرى بعيدة. احفظ عملك وادمج التغييرات في GitHub Desktop.");
  }
  if (behind) {
    run(["merge", "--ff-only", "origin/main"]);
    return "تم تنزيل تحديثات GitHub.";
  }
  if (changes.length) {
    run(["add", "--", ...changes]);
    run(["-c", "user.email=stu112231546-commits@users.noreply.github.com",
      "commit", "-m", "Sync ArtCanvas website changes"]);
  }
  if (ahead || changes.length) {
    run(["push", "origin", "main"]);
    return "تم رفع التحديثات إلى GitHub.";
  }
  return "المستودع متزامن.";
}

// يدير دورة المزامنة والقفل والمراقبة
async function main() {
  const watch = process.argv.includes("--watch");
  if (!watch && !process.argv.includes("--once")) {
    console.log("استخدم node tools/sync.cjs --once أو --watch");
    return;
  }
  const gitDir = git(root, ["rev-parse", "--absolute-git-dir"]).output.trim();
  const lockPath = path.join(gitDir, "artcanvas-sync.lock");
  let lock;
  try {
    lock = fs.openSync(lockPath, "wx");
  } catch {
    throw new Error("توجد عملية مزامنة أخرى أو ملف قفل قديم داخل مجلد Git.");
  }
  // يحرر قفل المزامنة عند انتهاء العملية
  const release = () => {
    if (lock === undefined) return;
    fs.closeSync(lock);
    lock = undefined;
    fs.unlinkSync(lockPath);
  };
  process.on("exit", release);
  process.on("SIGINT", /* يعالج حدث انتهاء العملية ضمن main */ () => process.exit(0));
  process.on("SIGTERM", /* يعالج حدث انتهاء العملية ضمن main */ () => process.exit(0));
  let last = "";
  do {
    try {
      const message = syncOnce();
      if (message !== last) console.log(new Date().toLocaleTimeString() + " " + message);
      last = message;
    } catch (error) {
      const message = "توقفت المزامنة مؤقتًا. " + error.message;
      if (message !== last) console.error(message);
      last = message;
      if (!watch) process.exitCode = 1;
    }
    if (watch) await new Promise(/* يدير اكتمال العملية غير المتزامنة ضمن main */ resolve => setTimeout(resolve, 30000));
  } while (watch);
  release();
}

if (require.main === module) {
  main().catch(/* يعالج فشل العملية غير المتزامنة */ error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { syncOnce, allowedFile };
