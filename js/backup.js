// Browser-only JSON backup and restore.
function exportBackup() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "artcanvas-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importBackup(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || !Array.isArray(data.works) || !Array.isArray(data.artists) ||
          !Array.isArray(data.products) || !Array.isArray(data.orders) ||
          !Array.isArray(data.comm) || !data.cart || !data.colls ||
          !Array.isArray(data.follows) || !Array.isArray(data.pw)) {
        throw new Error("Invalid backup");
      }
      if (!confirm("هل تريد استبدال البيانات الحالية بالنسخة المستوردة؟")) return;
      localStorage.setItem(LS, JSON.stringify(data));
      location.reload();
    } catch (error) {
      alert("تعذر استيراد الملف. تأكد من أنه نسخة JSON صحيحة من ArtCanvas.");
    }
  };
  reader.readAsText(file, "UTF-8");
}

const backupPanel = document.createElement("section");
backupPanel.className = "bar";
backupPanel.innerHTML = '<button class="btn" type="button" id="exportBackup">حفظ JSON</button>' +
  '<label>استيراد نسخة JSON <input type="file" id="importBackup" accept=".json,application/json"></label>';
document.getElementById("app").before(backupPanel);
document.getElementById("exportBackup").addEventListener("click", exportBackup);
document.getElementById("importBackup").addEventListener("change", event => importBackup(event.target.files[0]));
