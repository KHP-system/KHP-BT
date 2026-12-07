// เครื่องมือเอกสาร: พิมพ์ · PDF · Word · Excel (ใช้ร่วมทุกระบบ)
import { url, esc } from "./core.js";

const LIBS = {
  docx: ["https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js", "https://unpkg.com/docx@8.5.0/build/index.umd.js"],
  exceljs: ["https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js", "https://unpkg.com/exceljs@4.4.0/dist/exceljs.min.js"],
  html2pdf: ["https://cdn.jsdelivr.net/npm/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js", "https://unpkg.com/html2pdf.js@0.10.2/dist/html2pdf.bundle.min.js"],
  html2canvas: ["https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js", "https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js"],
};
const loaded = {};
export function loadScript(key) {
  if (loaded[key]) return loaded[key];
  const urls = LIBS[key];
  loaded[key] = new Promise((res, rej) => {
    const tryAt = i => {
      if (i >= urls.length) { delete loaded[key]; return rej(new Error("โหลดไลบรารีไม่สำเร็จ ตรวจสอบอินเทอร์เน็ต")); }
      const s = document.createElement("script"); s.src = urls[i]; s.onload = res; s.onerror = () => { s.remove(); tryAt(i + 1); };
      document.head.appendChild(s);
    };
    tryAt(0);
  });
  return loaded[key];
}
export function saveBlob(blob, name) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
export const safeName = s => String(s).replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, "_").slice(0, 120);
export function busy(on, msg = "กำลังดำเนินการ...") {
  let el = document.getElementById("busy");
  if (on) {
    if (!el) { el = document.createElement("div"); el.id = "busy"; el.style.cssText = "position:fixed;inset:0;background:rgba(30,20,50,.35);display:flex;align-items:center;justify-content:center;z-index:200"; document.body.appendChild(el); }
    el.innerHTML = `<div style="background:#fff;border-radius:14px;padding:18px 24px;font-size:18px;display:flex;gap:10px;align-items:center"><span class="spin"></span>${esc(msg)}</div>`;
  } else el?.remove();
}
const imgCache = {};
/** รูปจากโฟลเดอร์ assets เป็น Uint8Array (ใช้ใส่ใน Word/Excel) */
export async function imgBytes(name) {
  if (!imgCache[name]) imgCache[name] = fetch(url("assets/img/" + name)).then(r => r.arrayBuffer()).then(b => new Uint8Array(b));
  return imgCache[name];
}
export async function imgDataURL(name) {
  const b = await imgBytes(name); let s = ""; b.forEach(x => s += String.fromCharCode(x));
  return "data:image/png;base64," + btoa(s);
}

/** พิมพ์ HTML ของกระดาษ A4 (kind: 'form' ไม่มีขอบ · 'sum' มีขอบ · 'land' แนวนอน) */
export async function printHTML(html, kind = "form") {
  let area = document.getElementById("printArea");
  if (!area) { area = document.createElement("div"); area.id = "printArea"; document.body.appendChild(area); }
  let ps = document.getElementById("pageStyle");
  if (!ps) { ps = document.createElement("style"); ps.id = "pageStyle"; document.head.appendChild(ps); }
  ps.textContent = kind === "form" ? "@page{size:A4 portrait;margin:0}" : kind === "land" ? "@page{size:A4 landscape;margin:10mm}" : "@page{size:A4 portrait;margin:12mm 12mm 14mm 12mm}";
  area.innerHTML = html;
  document.body.classList.add("printing");
  try { await document.fonts.ready; } catch {}
  await new Promise(r => setTimeout(r, 200));
  window.print();
  setTimeout(() => document.body.classList.remove("printing"), 500);
}

/* html2canvas ตัดบรรทัดภาษาไทยไม่ถูก — แยกคำไทยเป็น <span> ทีละคำก่อนแปลงเป็น PDF/ภาพ */
export function segmentThai(root) {
  const seg = window.Intl?.Segmenter ? new Intl.Segmenter("th", { granularity: "word" }) : null;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walker.nextNode()) if (/[฀-๿]/.test(walker.currentNode.nodeValue)) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const text = n.nodeValue; const frag = document.createDocumentFragment();
    const parts = seg ? [...seg.segment(text)].map(x => x.segment) : text.match(/[฀-๿][ัิ-ฺ็-๎]*|[^฀-๿]+/g) || [text];
    for (const t of parts) {
      if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); continue; }
      const sp = document.createElement("span"); sp.textContent = t; frag.appendChild(sp);
    }
    n.parentNode.replaceChild(frag, n);
  }
}
export async function pdfFromHTML(html, filename, kind = "form") {
  busy(true, "กำลังสร้าง PDF...");
  let host;
  try {
    await loadScript("html2pdf"); try { await document.fonts.ready; } catch {}
    host = document.createElement("div"); host.style.cssText = "position:fixed;left:-10000px;top:0;background:#fff"; host.innerHTML = html; document.body.appendChild(host);
    const el = host.firstElementChild;
    if (kind === "form") el.style.minHeight = "0";
    segmentThai(el);
    await window.html2pdf().set({
      margin: kind === "form" ? 0 : kind === "land" ? 8 : [12, 12, 14, 12], filename,
      image: { type: "jpeg", quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff", letterRendering: false },
      jsPDF: { unit: "mm", format: "a4", orientation: kind === "land" ? "landscape" : "portrait" },
      pagebreak: { mode: ["css"], avoid: ["tr", ".sum-note", ".sum-head"] }
    }).from(el).save();
  } catch (er) { console.error(er); alert('สร้าง PDF ไม่สำเร็จ — ใช้ปุ่ม "พิมพ์" แล้วเลือก "บันทึกเป็น PDF" แทน'); }
  finally { host?.remove(); busy(false); }
}
/** ย่อกระดาษ A4 ให้พอดีจอ */
export function fitPaper(stage) {
  const sc = stage.firstElementChild, p = sc?.firstElementChild;
  if (!p) return;
  sc.style.transform = "none";
  const k = Math.min(1, stage.clientWidth / p.offsetWidth);
  sc.style.transform = `scale(${k})`;
  sc.style.marginLeft = k < 1 ? "0" : `${(stage.clientWidth - p.offsetWidth) / 2}px`;
  stage.style.height = (p.offsetHeight * k + 32) + "px";
}
/** ฟอนต์และระยะบรรทัดมาตรฐานของ Word */
export const TH_FONT = "TH Sarabun New";
export function docBase(D) {
  return {
    creator: "ระบบดูแลช่วยเหลือนักเรียน โรงเรียนคลองหาดพิทยาคม",
    styles: { default: { document: {
      run: { font: { ascii: TH_FONT, hAnsi: TH_FONT, cs: TH_FONT, eastAsia: TH_FONT }, size: 32, language: { value: "th-TH", eastAsia: "th-TH", bidirectional: "th-TH" } },
      paragraph: { spacing: { before: 0, after: 0, line: 340, lineRule: D.LineRuleType.EXACT } }
    } } }
  };
}
/** ตาราง Excel แบบมีหัวรายงาน (ExcelJS) */
export async function excelReport({ title, lines = [], header, rows, widths, filename, sheet = "รายงาน", landscape = false }) {
  busy(true, "กำลังสร้างไฟล์ Excel...");
  try {
    await loadScript("exceljs"); const XL = window.ExcelJS;
    const wb = new XL.Workbook(); const FONT = { name: "TH Sarabun New", size: 15 };
    const border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
    const ws = wb.addWorksheet(sheet.slice(0, 28), { pageSetup: { paperSize: 9, orientation: landscape ? "landscape" : "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 } });
    ws.columns = widths.map(w => ({ width: w }));
    const n = header.length;
    [[title, 18, true], ...lines.map(l => [l, 15, false])].forEach(([t, sz, b], i) => {
      const r = ws.getRow(i + 1); ws.mergeCells(i + 1, 1, i + 1, n); r.getCell(1).value = t;
      r.getCell(1).font = { ...FONT, size: sz, bold: b }; r.getCell(1).alignment = { horizontal: "center", vertical: "middle" }; r.height = 24;
    });
    ws.addRow([]);
    const hr = ws.addRow(header); hr.height = 30;
    hr.eachCell(c => { c.font = { ...FONT, bold: true }; c.border = border; c.alignment = { horizontal: "center", vertical: "middle", wrapText: true }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFECE6F4" } }; });
    rows.forEach(rw => { const r = ws.addRow(rw); r.eachCell({ includeEmpty: true }, c => { c.font = FONT; c.border = border; c.alignment = { vertical: "top", wrapText: true }; }); });
    const buf = await wb.xlsx.writeBuffer();
    saveBlob(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), filename);
  } catch (er) { console.error(er); alert("สร้างไฟล์ Excel ไม่สำเร็จ: " + (er.message || er)); }
  finally { busy(false); }
}

/** Word แบบรายงานตาราง: หัว (ตรา + บรรทัดหัวเรื่อง) + ตาราง + ข้อความท้าย + ช่องลงนาม */
export async function wordReport({ filename, logo = "logo.png", titles = [], header = [], rows = [], widths, after = [], signers = [], landscape = false, size = 30, extra = null }) {
  busy(true, "กำลังสร้างไฟล์ Word...");
  try {
    await loadScript("docx"); const D = window.docx;
    const { Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, AlignmentType, ShadingType, VerticalAlign, BorderStyle } = D;
    const PW = landscape ? 16838 : 11906, PH = landscape ? 11906 : 16838, M = 1000, W = PW - 2 * M;
    const tot = widths.reduce((a, b) => a + b, 0), cols = widths.map(w => Math.round(w / tot * W));
    const T = (t, o = {}) => new TextRun({ text: String(t ?? ""), size, ...o });
    const C = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 20, bottom: 20, left: 60, right: 60 }, verticalAlign: VerticalAlign.TOP, ...(o.fill ? { shading: { type: ShadingType.CLEAR, color: "auto", fill: o.fill } } : {}),
      children: String(t ?? "").split("\n").map(line => new Paragraph({ alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT, children: [T(line, { bold: !!o.bold })] })) });
    const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const children = [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 240, lineRule: D.LineRuleType.AUTO }, children: [new ImageRun({ data: await imgBytes(logo), transformation: { width: 62, height: 73 } })] }),
      ...titles.map((t, i) => new Paragraph({ alignment: AlignmentType.CENTER, ...(i === 0 ? { spacing: { before: 80, line: 400, lineRule: D.LineRuleType.EXACT } } : {}), children: [T(t, { bold: i < 2, size: i === 0 ? 36 : size })] })),
      new Paragraph(""),
      new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cols, rows: [
        new TableRow({ tableHeader: true, children: header.map((h, i) => C(h, cols[i], { bold: true, center: true, fill: "EEEEEE" })) }),
        ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => C(c, cols[i], { center: typeof c === "number" || /^[\d๐-๙\/.%\s-]+$/.test(String(c)) })) }))
      ] }),
      ...after.map(t => new Paragraph({ spacing: { before: 120 }, indent: { firstLine: 720 }, children: [T(t)] })),
      new Paragraph(""),
    ];
    if (extra && extra.rows.length) {
      const et = extra.widths.reduce((a, b) => a + b, 0), ec = extra.widths.map(w => Math.round(w / et * W));
      children.push(new Paragraph({ spacing: { before: 120, after: 80 }, keepNext: true, children: [T(extra.caption, { bold: true })] }),
        new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: ec, rows: [
          new TableRow({ tableHeader: true, children: extra.header.map((h, i) => C(h, ec[i], { bold: true, center: true, fill: "EEEEEE" })) }),
          ...extra.rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => C(c, ec[i], { center: typeof c === "number" || /^[\d๐-๙\/.%\s-]+$/.test(String(c)) })) }))] }),
        new Paragraph(""));
    }
    if (signers.length === 1) signers = [null, ...signers];
    if (signers.length) {
      const sw = Math.round(W / signers.length);
      children.push(new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: signers.map(() => sw), borders: { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB },
        rows: [new TableRow({ children: signers.map(s => new TableCell({ width: { size: sw, type: WidthType.DXA }, borders: { top: NB, bottom: NB, left: NB, right: NB },
          children: !s ? [new Paragraph("")] : ["ลงชื่อ .................................................", `( ${s.name || "................................................."} )`, s.pos || "", ...(s.date ? ["วันที่ ........ / ........................ / ................"] : [])].map(t => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60 }, children: [T(t)] })) })) })] }));
    }
    const doc = new D.Document({ ...docBase(D), sections: [{ properties: { page: { size: { width: 11906, height: 16838, orientation: landscape ? D.PageOrientation.LANDSCAPE : D.PageOrientation.PORTRAIT }, margin: { top: 900, bottom: 900, left: M, right: M } } }, children }] });
    saveBlob(await D.Packer.toBlob(doc), filename);
  } catch (er) { console.error(er); alert("สร้างไฟล์ Word ไม่สำเร็จ: " + (er.message || er)); }
  finally { busy(false); }
}
/** HTML รายงาน A4 แบบเดียวกับ wordReport (ใช้พิมพ์/PDF) */
export function reportHTML({ logo = "logo.png", titles = [], header = [], rows = [], widths, after = [], signers = [], landscape = false, rowStyle = () => "", extra = null }) {
  const tot = widths.reduce((a, b) => a + b, 0);
  return `<div class="paper sum flow rep" style="font-family:'KHP Doc',sans-serif;${landscape ? "width:277mm" : ""}">
    <div class="sum-head"><img src="${url("assets/img/" + logo)}" alt="" style="height:22mm"><div class="t1" style="font-size:17pt">${esc(titles[0] || "")}</div>${titles.slice(1).map((t, i) => `<div class="${i === 0 ? "t2" : "t3"}">${esc(t)}</div>`).join("")}</div>
    <table class="st" style="font-size:11.5pt"><colgroup>${widths.map(w => `<col style="width:${(w / tot * 100).toFixed(2)}%">`).join("")}</colgroup>
      <thead><tr>${header.map(h => `<th>${esc(h).replace(/\n/g, "<br>")}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((r, ri) => `<tr style="${rowStyle(r, ri)}">${r.map(c => `<td class="${typeof c === "number" || /^[\d๐-๙\/.%\s-]+$/.test(String(c)) ? "c" : ""}" style="white-space:pre-wrap">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    ${after.map(t => `<p style="margin:3mm 0 0;text-indent:12mm">${esc(t)}</p>`).join("")}
    ${extra && extra.rows.length ? (() => { const et = extra.widths.reduce((a, b) => a + b, 0); return `<p style="margin:5mm 0 2mm;font-weight:700">${esc(extra.caption)}</p><table class="st" style="font-size:11.5pt"><colgroup>${extra.widths.map(w => `<col style="width:${(w / et * 100).toFixed(2)}%">`).join("")}</colgroup><thead><tr>${extra.header.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${extra.rows.map(r => `<tr>${r.map(c => `<td class="${/^[\d๐-๙\/.%\s-]+$/.test(String(c)) ? "c" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; })() : ""}
    ${signers.length ? `<div style="display:flex;justify-content:${signers.length > 1 ? "space-around" : "flex-end"};margin-top:12mm;page-break-inside:avoid">${signers.map(s => `<div style="display:inline-grid;justify-items:center;gap:1mm;${signers.length === 1 ? "margin-right:12mm" : ""}"><span>ลงชื่อ .................................................</span><span>( ${esc(s.name || ".................................................")} )</span><span>${esc(s.pos || "")}</span>${s.date ? "<span>วันที่ ........ / ........................ / ................</span>" : ""}</div>`).join("")}</div>` : ""}
  </div>`;
}
