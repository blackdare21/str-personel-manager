const fileInput = document.getElementById("pdfFile");
const extracted = document.getElementById("extractedText");
const report = document.getElementById("reportText");
const preview = document.getElementById("preview");
const fileInfo = document.getElementById("fileInfo");

if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  fileInfo.textContent = file ? `${file.name} · ${(file.size/1024/1024).toFixed(2)} MB` : "Belum ada dokumen dipilih.";
});

document.getElementById("extractBtn").addEventListener("click", async () => {
  const file = fileInput.files[0];
  if (!file) return alert("Pilih file PDF terlebih dahulu.");
  if (!window.pdfjsLib) return alert("Pustaka pembaca PDF belum tersedia. Periksa koneksi internet.");
  try {
    const bytes = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({data: bytes}).promise;
    let pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      const text = content.items.map(item => item.str).join(" ");
      pages.push(`--- HALAMAN ${n} ---\n${text}`);
    }
    const result = pages.join("\n\n");
    extracted.value = result;
    if (!result.replace(/--- HALAMAN \d+ ---/g, "").trim()) {
      alert("PDF tampaknya berupa scan/gambar. OCR diperlukan; teks tidak dapat diekstrak langsung.");
    }
  } catch (err) {
    alert("PDF tidak dapat dibaca: " + err.message);
  }
});

document.getElementById("clearSourceBtn").addEventListener("click", () => {
  extracted.value = "";
  fileInput.value = "";
  fileInfo.textContent = "Belum ada dokumen dipilih.";
});

document.getElementById("previewBtn").addEventListener("click", () => {
  preview.textContent = report.value || "Belum ada naskah laporan.";
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  if (!report.value) return alert("Naskah laporan masih kosong.");
  try {
    await navigator.clipboard.writeText(report.value);
    alert("Naskah berhasil disalin.");
  } catch {
    report.focus(); report.select();
    alert("Silakan salin teks yang sudah dipilih.");
  }
});

document.getElementById("printBtn").addEventListener("click", () => {
  preview.textContent = report.value || "Belum ada naskah laporan.";
  window.print();
});

document.getElementById("downloadBtn").addEventListener("click", () => {
  if (!report.value) return alert("Naskah laporan masih kosong.");
  const blob = new Blob([report.value], {type:"text/plain;charset=utf-8"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "laporan-final.txt"; a.click();
  URL.revokeObjectURL(url);
});
