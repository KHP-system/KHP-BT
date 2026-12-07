// แบบบันทึกข้อความ "การส่งต่อภายใน" — หน้าตาเอกสาร + Word (ย้ายมาจากระบบเดิม KHP-care)
import { esc, url, MONTHS as TH_M, MONTHS_S as TH_MS, parseISO, cls } from "./core.js";
import { loadScript, saveBlob, busy, imgBytes, docBase, safeName } from "./docs.js";

export const SCHOOL = "โรงเรียนคลองหาดพิทยาคม";
export const NOTE = "หมายเหตุ: คะแนนที่ถูกตัดในรายงานนี้ เป็นคะแนนที่ตัดจากการบันทึกลงแบบบันทึกข้อความของงานระบบดูแลช่วยเหลือนักเรียนเท่านั้น ซึ่งเป็นเพียงส่วนหนึ่งของคะแนนความประพฤติที่นักเรียนถูกตัด ไม่ใช่คะแนนที่ถูกตัดทั้งหมด";
/* ผู้ลงนามท้ายแบบฟอร์ม (เรียงตามลำดับ 1–6) */
export const SIGNERS = [
  ["advisor", "sAdvisor", "ครูที่ปรึกษา"], ["systemTeacher", "sSysTeacher", "ครูงานระบบ"],
  ["systemHead", "sSystemHead", "หัวหน้างานระบบ"], ["adminHead", "sAdminHead", "หัวหน้ากลุ่มบริหารทั่วไป"],
  ["adminDeputy", "sAdminDeputy", "รอง ผอ.กลุ่มบริหารทั่วไป"], ["director", "sDirector", "ผู้อำนวยการโรงเรียน"]
];
const OPIN_ROLE = { adminDeputy: "รองผู้อำนวยการกลุ่มบริหารทั่วไป", director: "ผู้อำนวยการโรงเรียนคลองหาดพิทยาคม" };
export const ptsOf = r => (r.actions?.deduct?.on ? (Number(r.actions.deduct.points) || 0) : 0);
export const thDateL = iso => { const { y, m, d } = parseISO(iso); return `${d} ${TH_M[m - 1]} ${y + 543}`; };
export const thDateS = iso => { const { y, m, d } = parseISO(iso); return `${d} ${TH_MS[m - 1]} ${y + 543}`; };
export const docFileName = r => safeName(`บันทึกพฤติกรรม_${r.studentName}_${cls(r)}_${r.date}`);
const signerName = (sg, k) => sg[k] || "";

const fv = (val, minEm, extra = "") => `<span class="fv ${extra}" style="min-width:${minEm}em">${esc(val)}</span>`;
const box = (on, s = "") => `<span class="box ${s}">${on ? "✓" : ""}</span>`;
const mlBlock = (label, text, n, o = {}) => `<div class="ml ${o.ind ? "ind" : ""}" style="--n:${n}"><span class="lbl ${o.bold ? "b" : ""}">${esc(label)}</span>${esc(text || "")}</div>`;
function sigHTML(role, name, o = {}) {
  const nm = name ? `(&nbsp;${esc(name)}&nbsp;)` : '(<span class="ndl"></span>)';
  return `<div class="sig${o.roleBelow ? " rb" : ""}"><span>ลงชื่อ</span><span class="dl"></span>${o.roleBelow ? "" : `<span>${esc(role)}</span>`}`
    + `<span class="cn"><span>${nm}</span></span>${o.roleBelow ? `<span class="cn"><span>${esc(role)}</span></span>` : ""}</div>`;
}
/** หน้าตาแบบบันทึกข้อความ (A4) */
export function formHTML(r) {
  const { y, m, d } = parseISO(r.date);
  const a = r.actions || {}; const sg = r.signers || {};
  return `<div class="paper form">
    <img class="garuda" src="${url("assets/img/garuda.png")}" alt="">
    <div class="memo-title">บันทึกข้อความ</div>
    <div class="row"><b>ส่วนราชการ</b><span>งานระบบดูแลช่วยเหลือนักเรียน ฝ่ายบริหารทั่วไป ${SCHOOL}</span></div>
    <div class="row"><b>ที่</b>${fv(r.docNo || "", 2.5)}<span>/${y + 543}</span><span style="width:12mm"></span>
      <b>วันที่</b>${fv(d, 3)}<b>เดือน</b>${fv(TH_M[m - 1], 9)}<b>พ.ศ.</b>${fv(y + 543, 4)}</div>
    <div class="row"><b>เรื่อง</b><span>การส่งต่อภายใน</span></div>
    <hr class="memo">
    <div class="row"><b>เรียน</b><span>หัวหน้างานระบบดูแลช่วยเหลือนักเรียน</span></div>
    <div class="row ind"><b>เนื่องด้วยนักเรียนชื่อ</b>${fv(r.studentName, 6, "grow")}<span>เลขประจำตัว</span>${fv(r.studentId, 4.2)}<span>ชั้น</span>${fv(cls(r), 3.5)}<span>เลขที่</span>${fv(r.number || "", 2)}</div>
    <div class="row ind" style="align-items:center;margin:.6mm 0"><span>มี</span>${box(r.conduct === "good", "s")}<span>ความประพฤติดี</span><span style="width:4mm"></span>${box(r.conduct === "bad", "s")}<span>ความประพฤติไม่เหมาะสม</span><span style="width:3mm"></span><span>ดังนี้ คือ</span></div>
    ${mlBlock("เรื่อง", r.subject, 1, { ind: true })}
    ${mlBlock("รายละเอียดเพิ่มเติม", r.detail, 4)}
    ${mlBlock("ข้อสัญญาในการพัฒนาแก้ไขพฤติกรรมตนเอง", r.promise, 2)}
    <div class="sigline">${sigHTML("นักเรียนผู้รับการช่วยเหลือ", r.studentName)}</div>
    ${mlBlock("บันทึกการให้คำปรึกษาเบื้องต้น", r.counsel, 2)}
    <div class="sigline">${sigHTML("ครูผู้ให้คำปรึกษานักเรียน", r.counselor)}</div>
    <div class="row ind" style="margin-top:1.5mm"><b>การดำเนินการแก้ไขพัฒนาปรับปรุง</b></div>
    <div class="acts-p">
      <div class="ai">${box(a.deduct?.on)}<span>ตัดคะแนนความประพฤติ</span>${fv(a.deduct?.on ? a.deduct.points : "", 3)}<span>คะแนน</span></div>
      <div class="ai">${box(a.observe?.on)}<span>สังเกตและควบคุมพฤติกรรมเป็นเวลา</span>${fv(a.observe?.on ? a.observe.amount : "", 2.5)}<span>${a.observe?.on ? esc(a.observe.unit || "วัน") : "วัน"}</span></div>
      <div class="ai top">${box(a.activity?.on)}<span>ทำกิจกรรม ระบุ</span>${fv(a.activity?.on ? a.activity.text : "", 4, "grow")}</div>
      <div class="ai top">${box(a.other?.on)}<span>อื่น ๆ (ระบุ)</span>${fv(a.other?.on ? a.other.text : "", 4, "grow")}</div>
    </div>
    <div class="sigs">${SIGNERS.slice(0, 4).map(([k, , role]) => sigHTML(role, signerName(sg, k))).join("")}</div>
    <div class="opins">
      ${SIGNERS.slice(4).map(([k]) => `<div class="opin"><div class="oh">ข้อเสนอแนะ${k === "director" ? "ของผู้อำนวยการโรงเรียน" : "ของรอง ผอ.กลุ่มบริหารทั่วไป"}</div>
        <div class="ml" style="--n:2"></div>
        <div class="osig">${sigHTML(OPIN_ROLE[k], signerName(sg, k), { roleBelow: true })}</div></div>`).join("")}
    </div>
  </div>`;
}

/** ไฟล์ Word ของแบบบันทึกข้อความ (TH Sarabun New 16 pt) */
export async function wordForm(r) {
  busy(true, "กำลังสร้างไฟล์ Word...");
  try {
    await loadScript("docx"); const D = window.docx;
    const { Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType, TabStopType, LeaderType, UnderlineType,
      HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType } = D;
    const W = 11906 - 1418 - 851, IND = 850;
    const TABS = [{ type: TabStopType.RIGHT, position: W, leader: LeaderType.DOT }];
    const T = (text, o = {}) => new TextRun({ text: String(text), ...o });
    const B = text => T(text, { bold: true });
    const V = (val, minLen = 10) => { const s = String(val ?? "").trim(); if (!s) return T(".".repeat(minLen * 2)); return T(` ${s.length <= 30 ? s.replace(/ /g, " ") : s} `, { underline: { type: UnderlineType.DOTTED } }); };
    const fill = () => T("\t");
    const CHK = on => T(on ? "☑" : "☐", { font: { ascii: "Segoe UI Symbol", hAnsi: "Segoe UI Symbol", cs: "Segoe UI Symbol" }, size: 30 });
    const P = (children, o = {}) => new Paragraph({ children, tabStops: TABS, ...o });
    const estLines = (label, txt) => String(txt || "").split("\n").reduce((n, ln, i) => n + Math.max(1, Math.ceil(((i ? 0 : label.length) + ln.length) / 92)), 0);
    const multi = (label, txt, minLines, o = {}) => {
      const lines = String(txt || "").split("\n");
      const out = lines.map((ln, i) => P([...(i === 0 ? [B(label + " ")] : []), ...(ln.trim() ? [T(ln, { underline: { type: UnderlineType.DOTTED } })] : []), fill()], o));
      const extra = Math.max(0, minLines - estLines(label, txt));
      for (let i = 0; i < extra; i++) out.push(P([fill()]));
      return out;
    };
    const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const NOB = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };
    const cell = (children, w) => new TableCell({ children, width: { size: w, type: WidthType.DXA }, borders: { top: NB, bottom: NB, left: NB, right: NB } });
    const LBL = 620;
    const sigTab = (role, name, { left = 0, dots = 1800, roleBelow = false, nameDots = 0 } = {}) => {
      const start = left + LBL, end = start + dots, mid = Math.round((start + end) / 2);
      const R = String(role).replace(/ /g, " ");
      const nameTxt = name ? `( ${name} )` : "(" + ".".repeat(nameDots || Math.max(10, Math.round(dots / 62))) + ")";
      const out = [
        new Paragraph({ indent: { left }, tabStops: [{ type: TabStopType.LEFT, position: end, leader: LeaderType.DOT }], children: [T("ลงชื่อ\t"), ...(roleBelow ? [] : [T(R)])] }),
        new Paragraph({ tabStops: [{ type: TabStopType.CENTER, position: mid }], children: [T("\t" + nameTxt)] })
      ];
      if (roleBelow) out.push(new Paragraph({ tabStops: [{ type: TabStopType.CENTER, position: mid }], children: [T("\t" + R)] }));
      return out;
    };
    const sigParas = (role, name) => sigTab(role, name, { left: 200, dots: 2000 });
    const rightSig = (role, name) => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [W * 0.42, W * 0.58], borders: NOB,
      rows: [new TableRow({ children: [cell([new Paragraph("")], W * 0.42), cell(sigParas(role, name), W * 0.58)] })] });
    const { y, m, d } = parseISO(r.date);
    const a = r.actions || {}; const sg = r.signers || {};
    const half = W / 2, c1 = Math.round(W * 0.45), c2 = W - c1;
    const actTable = new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [c1, c2], borders: NOB, rows: [
      new TableRow({ children: [
        cell([new Paragraph({ children: [CHK(a.deduct?.on), T("  ตัดคะแนนความประพฤติ "), V(a.deduct?.on ? a.deduct.points : "", 4), T(" คะแนน")] })], c1),
        cell([new Paragraph({ children: [CHK(a.observe?.on), T("  สังเกตและควบคุมพฤติกรรมเป็นเวลา "), V(a.observe?.on ? a.observe.amount : "", 3), T(" " + (a.observe?.on ? (a.observe.unit || "วัน") : "วัน"))] })], c2)
      ] }),
      new TableRow({ children: [
        cell([new Paragraph({ children: [CHK(a.activity?.on), T("  ทำกิจกรรม ระบุ "), V(a.activity?.on ? a.activity.text : "", 12)] })], c1),
        cell([new Paragraph({ children: [CHK(a.other?.on), T("  อื่น ๆ (ระบุ) "), V(a.other?.on ? a.other.text : "", 13)] })], c2)
      ] })
    ] });
    const sig2 = (role, name) => [...sigTab(role, name, { left: 100, dots: 1450, nameDots: 34 }), new Paragraph({ spacing: { line: 90, lineRule: D.LineRuleType.EXACT }, children: [T(" ", { size: 8 })] })];
    const sigTable = new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [half, half], borders: NOB,
      rows: [0, 1].map(i => new TableRow({ children: [SIGNERS[i], SIGNERS[i + 2]].map(([k, , role]) => cell(sig2(role, signerName(sg, k)), half)) })) });
    const opinBlocks = SIGNERS.slice(4).flatMap(([k]) => [
      new Paragraph({ spacing: { before: 20 }, children: [B(k === "director" ? "ข้อเสนอแนะของผู้อำนวยการโรงเรียน" : "ข้อเสนอแนะของรอง ผอ.กลุ่มบริหารทั่วไป")] }),
      P([fill()]), P([fill()]),
      new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: [Math.round(W * 0.42), W - Math.round(W * 0.42)], borders: NOB,
        rows: [new TableRow({ children: [cell([new Paragraph("")], Math.round(W * 0.42)), cell(sigTab(OPIN_ROLE[k], signerName(sg, k), { left: 900, dots: 2700, roleBelow: true }), W - Math.round(W * 0.42))] })] })
    ]);
    const garuda = new ImageRun({ data: await imgBytes("garuda.png"), transformation: { width: 48, height: 54 },
      floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.MARGIN, offset: 0 }, verticalPosition: { relative: VerticalPositionRelativeFrom.PARAGRAPH, offset: 0 }, wrap: { type: TextWrappingType.NONE }, behindDocument: false } });
    const children = [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 0, after: 120, line: 760, lineRule: D.LineRuleType.EXACT }, children: [garuda, T("บันทึกข้อความ", { bold: true, size: 58 })] }),
      P([B("ส่วนราชการ"), T("  งานระบบดูแลช่วยเหลือนักเรียน ฝ่ายบริหารทั่วไป " + SCHOOL)]),
      new Paragraph({ tabStops: [{ type: TabStopType.LEFT, position: 3300 }], children: [B("ที่ "), V(r.docNo || "", 3), T("/" + (y + 543)), T("\t"), B("วันที่ "), V(d, 3), B(" เดือน "), V(TH_M[m - 1], 8), B(" พ.ศ. "), V(y + 543, 4)] }),
      new Paragraph({ children: [B("เรื่อง"), T("  การส่งต่อภายใน")], border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "000000", space: 4 } }, spacing: { after: 120 } }),
      new Paragraph({ children: [B("เรียน"), T("  หัวหน้างานระบบดูแลช่วยเหลือนักเรียน")] }),
      P([B("เนื่องด้วยนักเรียนชื่อ "), V(r.studentName, 12), T(" เลขประจำตัว "), V(r.studentId, 5), T(" ชั้น "), V(cls(r), 4), T(" เลขที่ "), V(r.number || "", 2)], { indent: { firstLine: IND } }),
      new Paragraph({ indent: { left: IND }, children: [T("มี  "), CHK(r.conduct === "good"), T("  ความประพฤติดี      "), CHK(r.conduct === "bad"), T("  ความประพฤติไม่เหมาะสม   ดังนี้ คือ")] }),
      P([T("เรื่อง "), T(r.subject || "", { underline: { type: UnderlineType.DOTTED } }), fill()], { indent: { left: IND } }),
      ...multi("รายละเอียดเพิ่มเติม", r.detail, 4),
      ...multi("ข้อสัญญาในการพัฒนาแก้ไขพฤติกรรมตนเอง", r.promise, 2),
      rightSig("นักเรียนผู้รับการช่วยเหลือ", r.studentName),
      ...multi("บันทึกการให้คำปรึกษาเบื้องต้น", r.counsel, 2),
      rightSig("ครูผู้ให้คำปรึกษานักเรียน", r.counselor),
      new Paragraph({ indent: { left: IND }, spacing: { before: 80, after: 40 }, children: [B("การดำเนินการแก้ไขพัฒนาปรับปรุง")] }),
      actTable,
      new Paragraph({ spacing: { line: 300, lineRule: D.LineRuleType.EXACT }, children: [T(" ", { size: 8 })] }),
      sigTable, ...opinBlocks
    ];
    const doc = new D.Document({ ...docBase(D), sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 680, bottom: 454, left: 1418, right: 851, header: 300, footer: 300 } } }, children }] });
    saveBlob(await D.Packer.toBlob(doc), docFileName(r) + ".docx");
  } catch (er) { console.error(er); alert("สร้างไฟล์ Word ไม่สำเร็จ: " + (er.message || er)); }
  finally { busy(false); }
}
