// اختبارات المشروع · sync.cjs
// Deterministic checks for the synchronization decision logic.
const assert = require("node:assert/strict");
const { syncOnce, allowedFile } = require("../tools/sync.cjs");

// يبني سيناريو لاختبار قرارات المزامنة
function scenario({ status = "", counts = "0 0", branch = "main", remote = "expected" } = {}) {
  const commands = [];
  // يحاكي استجابات Git في الاختبار
  function execute(_directory, args) {
    commands.push(args);
    let output = "";
    if (args[0] === "branch") output = branch;
    if (args[0] === "remote") output = remote;
    if (args[0] === "status") output = status;
    if (args[0] === "rev-list") output = counts;
    return { code: 0, output };
  }
  return { commands, run: /* يشغّل عملية Git في المجلد المحدد */ () => syncOnce(".", "expected", execute) };
}

const clean = scenario();
clean.run();
assert.ok(!clean.commands.some(/* يتحقق من وجود عنصر مطابق */ args => args[0] === "push"));
const local = scenario({ status: " M index.html\0" });
local.run();
assert.ok(local.commands.some(/* يتحقق من وجود عنصر مطابق */ args => args[0] === "commit" || args[0] === "-c"));
assert.ok(local.commands.some(/* يتحقق من وجود عنصر مطابق */ args => args[0] === "push"));
const behind = scenario({ counts: "0 2" });
behind.run();
assert.ok(behind.commands.some(/* يتحقق من وجود عنصر مطابق */ args => args[0] === "merge" && args.includes("--ff-only")));
const conflict = scenario({ status: " M index.html\0", counts: "0 1" });
assert.throws(conflict.run, /توجد تغييرات/);
assert.ok(!conflict.commands.some(/* يتحقق من وجود عنصر مطابق */ args => args[0] === "add"));
assert.throws(scenario({ counts: "1 1" }).run, /توجد تغييرات/);
assert.throws(scenario({ branch: "other" }).run, /فرع main/);
assert.throws(scenario({ remote: "other" }).run, /عنوان origin/);
assert.throws(scenario({ status: "?? .env\0" }).run, /خارج نطاق/);
assert.equal(allowedFile("artcanvas-backup.json"), false);
console.log("OK synchronization decisions");
