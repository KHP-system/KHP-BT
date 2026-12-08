// ส่วนกลางของเว็บ: เชื่อม Firebase · ฟังก์ชันวันที่ไทย · หัวเว็บ · ไอคอน · transition · ล็อกอินครู
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, signOut,
  setPersistence, browserLocalPersistence, browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, connectFirestoreEmulator, doc, getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// ใช้ตอนทดสอบในเครื่องเท่านั้น (เปิด localhost พร้อม ?emu=1)
const EMU = ["localhost", "127.0.0.1"].includes(location.hostname) && (new URLSearchParams(location.search).has("emu") || sessionStorage.getItem("emu"));
if (EMU) {
  sessionStorage.setItem("emu", "1");
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

// ───────────── วันที่ / ตัวเลขไทย ─────────────
export const MONTHS = ["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
export const MONTHS_S = ["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
export const DAYS = ["อาทิตย์","จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์"];
export const toDate = v => v == null ? null : (v.toDate ? v.toDate() : (v instanceof Date ? v : new Date(v)));
/** วันที่แบบไทย พ.ศ. เต็ม: "7 ธ.ค. 2569" (short) หรือ "7 ธันวาคม 2569" */
export function thDate(v, { short = true, day = false } = {}) {
  const d = toDate(v); if (!d || isNaN(d)) return "–";
  const s = `${d.getDate()} ${(short ? MONTHS_S : MONTHS)[d.getMonth()]} ${d.getFullYear() + 543}`;
  return day ? `${DAYS[d.getDay()]} ${s}` : s;
}
export const thTime = v => { const d = toDate(v); return d ? d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) + " น." : ""; };
export const thNum = s => String(s ?? "").replace(/[0-9]/g, c => "๐๑๒๓๔๕๖๗๘๙"[c]);
export const isoDate = (d = new Date()) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
/** ปีการศึกษา/ภาคเรียน: ภาค 1 = 16 พ.ค.–ต.ค. · ภาค 2 = พ.ย.–มี.ค. */
export function acad(v = new Date()) {
  const d = toDate(v), m = d.getMonth() + 1, be = d.getFullYear() + 543;
  if (m >= 5 && m <= 10) return { year: be, term: 1 };
  if (m >= 11) return { year: be, term: 2 };
  return { year: be - 1, term: 2 };
}
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const qs = k => new URLSearchParams(location.search).get(k);

// ───────────── ข้อความแจ้ง ─────────────
let toastEl, toastT;
export function toast(msg, bad = false) {
  if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
  toastEl.textContent = msg; toastEl.classList.toggle("bad", bad); toastEl.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("on"), 3200);
}
export function errMsg(e) {
  const c = e?.code || "";
  if (c.includes("permission-denied")) return "ไม่มีสิทธิ์ทำรายการนี้";
  if (c.includes("unavailable") || c.includes("network")) return "เชื่อมต่ออินเทอร์เน็ตไม่ได้ ลองใหม่อีกครั้ง";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
  if (c.includes("too-many-requests")) return "ลองหลายครั้งเกินไป รอสักครู่แล้วลองใหม่";
  if (c.includes("weak-password")) return "รหัสผ่านต้องยาวอย่างน้อย 6 ตัว";
  return e?.message || "เกิดข้อผิดพลาด";
}

// ───────────── ไอคอน (เส้น) ─────────────
const P = {
  backpack: '<path d="M9 5.5V5a3 3 0 0 1 6 0v.5"/><rect x="5" y="5.5" width="14" height="15.5" rx="4.5"/><path d="M8.5 13h7a1 1 0 0 1 1 1v3.5h-9V14a1 1 0 0 1 1-1Z"/><path d="M5 14H3.5v4H5M19 14h1.5v4H19"/>',
  teacher: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-.5A6.5 6.5 0 0 1 10.5 14h3a6.5 6.5 0 0 1 6.5 6.5v.5"/><path d="M10 14l2 3.2 2-3.2"/>',
  scroll: '<path d="M7 20.5h10a2 2 0 0 0 2-2V5"/><path d="M19 5a2 2 0 0 1 2-2h0a1.5 1.5 0 0 1 0 3h-2"/><path d="M19 3H8a2 2 0 0 0-2 2v12.5"/><path d="M3 18.5a2 2 0 0 0 4 0v-1H3Z"/><path d="M10 8h6M10 11.5h6M10 15h4"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3 21 21"/>',
  docpen: '<path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4"/><path d="M13 3l5 5v3M13 3v5h5"/><path d="M8.5 12h5M8.5 15.5h3"/><path d="M19.6 13.9l1.5 1.5-5.6 5.6H14v-1.5Z"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  house: '<path d="M3 11.5 12 3.5l9 8"/><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5"/><path d="M10 21v-5.5a2 2 0 0 1 4 0V21"/>',
  doccheck: '<path d="M13 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5"/><path d="M13 3l5 5v4.5M13 3v5h5"/><path d="M8.5 12h5M8.5 15.5h3"/><path d="M14.5 18.5l2.2 2.2 4.3-4.4"/>',
  phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3M10.8 5h2.4"/>',
  group: '<circle cx="12" cy="7.5" r="3.2"/><circle cx="5.3" cy="9.3" r="2.3"/><circle cx="18.7" cy="9.3" r="2.3"/><path d="M6.8 20v-1a5.2 5.2 0 0 1 10.4 0v1Z"/><path d="M2 19.5v-.7A3.6 3.6 0 0 1 5.6 15.2h.9M22 19.5v-.7a3.6 3.6 0 0 0-3.6-3.6h-.9"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="11" rx="2.5"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><circle cx="12" cy="15.2" r="1.3"/><path d="M12 16.5v1.8"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5l1.6 2.3 2.7-.7.7 2.7 2.7.7-.7 2.7 2.3 1.6-2.3 1.6.7 2.7-2.7.7-.7 2.7-2.7-.7L12 21.5l-1.6-2.3-2.7.7-.7-2.7-2.7-.7.7-2.7L2.5 12l2.3-1.6-.7-2.7 2.7-.7.7-2.7 2.7.7Z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7Z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  out: '<path d="M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
};
export function icon(name, size = 24, color = "currentColor", sw = 2) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;
}

// ───────────── หัวเว็บ ─────────────
const BASE = (() => { const s = document.currentScript?.src || import.meta.url; return new URL("../../", s).href; })();
export const url = p => new URL(p, BASE).href;
const LOGO = () => url("assets/img/logo.png");
const DECO = '<span class="hdx g2"></span><span class="hdx g1"></span><svg class="hdx" viewBox="0 0 440 64" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path d="M120 70C200 40 300 18 450 6" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1"/><path d="M200 70C270 48 350 34 450 28" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1"/><path d="M420 -4V14L404 30V50" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1"/><circle cx="404" cy="52" r="2" fill="#fff" fill-opacity=".6"/>' +
  [0,1,2,3].flatMap(i => [0,1,2].map(j => `<circle cx="${350 + i * 8}" cy="${10 + j * 8}" r="1" fill="#fff" fill-opacity=".3"/>`)).join("") + "</svg>";

/** หัวเว็บงานหลังบ้าน (มีแถบเมนูระบบ) */
export function boHeader(active, sub = "สำหรับครูงานระบบ") {
  const items = [
    ["behavior", "บันทึกพฤติกรรม", "behavior-summary.html"],
    ["cert", "ใบรับรองความประพฤติ", "cert-queue.html"],
    ["homeroom", "โฮมรูม", "hr-progress.html"],
    ["haircut", "ตรวจทรงผม", "hc-summary.html"],
    ["phone", "ขออนุญาตใช้โทรศัพท์", "ph-list.html"],
    ["repair", "แจ้งซ่อม", "repair-list.html"],
  ];
  const nav = items.map(([k, l, h, soon]) => `<a href="${soon ? "#" : url(h)}"${k === active ? ' aria-current="page"' : ""}${soon ? ' class="soon" title="เร็ว ๆ นี้" aria-disabled="true"' : ""}>${l}</a>`).join("") +
    `<a class="set" href="${url("settings-accounts.html")}"${active === "settings" ? ' aria-current="page"' : ""}>${icon("gear", 17)}ตั้งค่า</a>`;
  return `<header class="hd">${DECO}<div class="hd-bar">${backBtn("teacher.html")}${homeBtn("teacher.html", "หน้าครู")}<a href="${url("teacher.html")}" aria-label="หน้าครู"><img class="logo" src="${LOGO()}" alt="ตราโรงเรียนคลองหาดพิทยาคม"></a><div class="hd-title"><b>ระบบดูแลช่วยเหลือนักเรียน</b><span>${esc(sub)}</span></div><nav aria-label="ระบบ">${nav}</nav></div></header>`;
}
/** ปุ่มย้อนกลับ: กลับหน้าก่อนหน้า ถ้าเปิดลิงก์ตรงมา (ไม่มีหน้าก่อน) ไปหน้าที่กำหนด */
if (typeof window !== "undefined") window.khpBack = fb => { if (history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin) history.back(); else location.href = fb; };
const hbtn = (label, ic, attrs) => `<a class="hb" ${attrs}>${icon(ic, 18, "#fff", 2.2)}<span>${label}</span></a>`;
const backBtn = fb => hbtn("ย้อนกลับ", "back", `href="${url(fb)}" onclick="event.preventDefault();khpBack('${url(fb)}')" aria-label="ย้อนกลับ"`);
const homeBtn = (h, label = "หน้าหลัก") => hbtn(label, "house", `href="${url(h)}" aria-label="${label}"`);
/** หัวเว็บมือถือแถวเดียว */
export function mHeader(title, sub = "โรงเรียนคลองหาดพิทยาคม", { back = null, right = "", home } = {}) {
  if (home === undefined) home = /student|request|done|track/.test(location.pathname) ? "student.html" : "teacher.html";
  const lead = back ? `<a href="${back}" onclick="event.preventDefault();khpBack('${back}')" aria-label="ย้อนกลับ" title="ย้อนกลับ" style="color:#fff;display:flex">${icon("back", 26, "#fff", 2.4)}</a>` : `<img class="logo" src="${LOGO()}" alt="ตราโรงเรียนคลองหาดพิทยาคม">`;
  const hm = home ? `<a class="hb ic" href="${url(home)}" aria-label="หน้าหลัก" title="หน้าหลัก">${icon("house", 20, "#fff", 2.2)}</a>` : "";
  return `<header class="hd hd-m">${DECO}${lead}<div class="t"><b>${esc(title)}</b><span>${esc(sub)}</span></div>${right}${hm}</header>`;
}
/** หัวเว็บมีตรากลาง (หน้าแรก/หน้านักเรียน/หน้าครู) */
export function cHeader(sub, pill = "", { back = null, home = null, homeLabel = "หน้าหลัก" } = {}) {
  const nv = back || home ? `<div class="hd-nv">${back ? backBtn(back) : "<span></span>"}${home ? homeBtn(home, homeLabel) : ""}</div>` : "";
  return `<header class="hd hd-c${nv ? " has-nv" : ""}">${DECO}${nv}<img class="logo" src="${LOGO()}" alt="ตราโรงเรียนคลองหาดพิทยาคม"><b>โรงเรียนคลองหาดพิทยาคม</b><span>${esc(sub)}</span>${pill ? `<span class="pill">${esc(pill)}</span>` : ""}</header>`;
}

// ───────────── transition เข้าเมนู ─────────────
export function playTransition({ tone = "purple", ico = "teacher", title = "", sub = "", en = "" } = {}) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!document.getElementById("plexfont")) {
    const l = document.createElement("link"); l.id = "plexfont"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;700&family=IBM+Plex+Mono&display=swap";
    document.head.appendChild(l);
  }
  const el = document.createElement("div");
  el.className = "tx " + tone; el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<div class="box"><span class="up ic">${icon(ico, 112, "#fff", 1.6)}</span><span class="up t">${esc(title)}</span><span class="up s">${esc(sub)}</span><span class="up en">${esc(en)}</span></div>`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2700);
}
/** เล่น transition เฉพาะตอนเพิ่งกดเข้ามาจากเมนู (ไม่เล่นซ้ำตอนรีเฟรช) */
export function transitionOnce(key, opts) {
  if (sessionStorage.getItem("tx") === key) { sessionStorage.removeItem("tx"); playTransition(opts); }
}

// เมนูที่มี class "mi": แสงวิ่งก่อนแล้วค่อยเปลี่ยนหน้า · data-tx = ชื่อ transition ที่หน้าปลายทางจะเล่น
document.addEventListener("click", e => {
  const a = e.target.closest("a.mi");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
  const href = a.getAttribute("href"); if (!href || href === "#") return;
  e.preventDefault();
  if (a.dataset.tx) sessionStorage.setItem("tx", a.dataset.tx);
  a.classList.add("tap");
  setTimeout(() => { location.href = a.href; }, 380);
});

// ───────────── บัญชีครู ─────────────
export const normUser = u => String(u || "").trim().toLowerCase();
export const validUser = u => /^[a-z0-9._-]{3,30}$/.test(u);
export async function loginTeacher(username, password, remember) {
  const u = normUser(username);
  const snap = await getDoc(doc(db, "usernames", u));
  if (!snap.exists()) { const e = new Error("ไม่พบชื่อผู้ใช้นี้"); e.code = "auth/user-not-found"; throw e; }
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  return signInWithEmailAndPassword(auth, snap.data().email, password);
}
export const logout = () => signOut(auth).then(() => location.href = url("home.html"));
export const authReady = () => new Promise(r => { const off = onAuthStateChanged(auth, u => { off(); r(u); }); });

/** โหลดโปรไฟล์ครูที่ล็อกอินอยู่ ถ้าไม่มีสิทธิ์จะพาไปหน้าเข้าสู่ระบบ */
export async function requireTeacher({ admin = false } = {}) {
  const u = await authReady();
  const back = () => { location.replace(url("login.html") + "?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search)); return new Promise(() => {}); };
  if (!u) return back();
  const p = await getDoc(doc(db, "users", u.uid)).catch(() => null);
  if (!p || !p.exists() || p.data().status !== "active") { await signOut(auth); return back(); }
  const prof = { uid: u.uid, ...p.data() };
  if (admin && prof.role !== "admin") {
    document.body.innerHTML = `<div class="wrap" style="padding-top:60px;text-align:center"><h1>หน้านี้สำหรับครูระบบดูแลเท่านั้น</h1><p class="muted">บัญชีของคุณยังไม่ได้รับสิทธิ์ครูระบบดูแล ติดต่อครูผู้ดูแลระบบเพื่อขอสิทธิ์</p><a class="btn pri" href="${url("teacher.html")}">กลับหน้าครู</a></div>`;
    return new Promise(() => {});
  }
  return prof;
}

// ───────────── ข้อมูลคงที่ ─────────────
export const STATUS = {
  wait: "รอตรวจ", sign: "รอ ผอ. ลงนาม", ready: "พร้อมรับเอกสาร", got: "รับเอกสารแล้ว", fix: "ส่งกลับแก้ไข"
};
export const STATUS_HINT = {
  wait: "ครูงานระบบกำลังตรวจสอบข้อมูลและเตรียมเอกสาร",
  sign: "เอกสารออกแล้ว รอผู้อำนวยการลงนาม",
  ready: "มารับเอกสารได้ที่ห้องงานระบบดูแลช่วยเหลือนักเรียน",
  got: "รับเอกสารไปแล้ว",
  fix: "ข้อมูลต้องแก้ไข อ่านเหตุผลด้านล่าง แล้วยื่นคำร้องใหม่",
};
export const PURPOSES = ["ศึกษาต่อ", "สมัครงาน", "ขอทุนการศึกษา", "อื่น ๆ"];
export const PREFIXES = ["ด.ช.", "ด.ญ.", "นาย", "นางสาว"];
export const PREFIX_FULL = { "ด.ช.": "เด็กชาย", "ด.ญ.": "เด็กหญิง", "นาย": "นาย", "นางสาว": "นางสาว" };
export const NEG = ["มาสาย", "ทะเลาะวิวาท", "แต่งกายไม่ถูกระเบียบ", "ก่อความสกปรก", "ขาดระเบียบวินัย", "ขาดความร่วมมือ", "ทำลายทรัพย์", "ไม่ทำเวรหรือพื้นที่", "สิ่งมึนเมา-บุหรี่", "ยาเสพติด", "ชู้สาว", "ลักขโมย", "ก้าวร้าวหยาบคาย", "ไม่ส่งงาน", "ไม่เข้าเรียน", "ขาดวินัยนักเรียน"];
export const POS = ["แต่งกายถูกระเบียบ", "ประพฤติความดี", "ร่วมกิจกรรม", "ได้รับรางวัล แข่งขันทักษะ", "ทำความสะอาด", "มีความรับผิดชอบ", "ช่วยกิจกรรมโรงเรียน", "มีผลการเรียนดี", "มีระเบียบวินัยดี", "ตัวแทนโรงเรียน", "มีจิตสาธารณะ", "ช่วยงานครู"];
export const ROOMS = { 1: 7, 2: 7, 3: 7, 4: 5, 5: 5, 6: 5 };
export const DEFAULT_SIGNERS = {
  cert: { main: { name: "นายอภิรัฐร์ รอดเกิด", pos: "ผู้อำนวยการโรงเรียนคลองหาดพิทยาคม" }, deputy: { name: "", pos: "รองผู้อำนวยการ รักษาราชการแทนผู้อำนวยการโรงเรียนคลองหาดพิทยาคม" }, use: "main",
          staff: { name: "", pos: "ครูงานระบบการดูแลช่วยเหลือนักเรียน" } },
  behavior: { systemHead: { name: "", pos: "หัวหน้างานระบบดูแลช่วยเหลือนักเรียน" }, adminHead: { name: "", pos: "หัวหน้ากลุ่มบริหารทั่วไป" }, adminDeputy: { name: "", pos: "รองผู้อำนวยการกลุ่มบริหารทั่วไป" }, director: { name: "นายอภิรัฐร์ รอดเกิด", pos: "ผู้อำนวยการโรงเรียนคลองหาดพิทยาคม" } },
  homeroom: { h1: { name: "", pos: "ครูผู้ดูแลงานโฮมรูม" } },
  haircut: { t1: { name: "", pos: "ครูงานระบบการดูแลช่วยเหลือนักเรียน" } },
  phone: { p1: { name: "", pos: "ครูงานระบบการดูแลช่วยเหลือนักเรียน" } },
};

/** ส่วนหัวของหน้า ⚙ ตั้งค่า (หัวข้อ + แท็บหมวด) */
export function settingsTop(active, sub = "") {
  const tabs = [["accounts", "ครู", "settings-accounts.html"], ["students", "นักเรียน", "settings-students.html"], ["signers", "ผู้ลงนาม", "settings-signers.html"], ["promote", "เลื่อนชั้น", "settings-promote.html"], ["line", "แจ้งเตือนไลน์", "settings-line.html"]];
  return `<div style="display:flex;flex-direction:column;gap:2px"><h1>⚙ ตั้งค่า</h1><span class="muted">ตั้งครั้งเดียว ใช้ร่วมกันทุกระบบ (บันทึกพฤติกรรม · ใบรับรอง · โฮมรูม · ตรวจทรงผม · โทรศัพท์) · เฉพาะครูระบบดูแล</span></div>
  <nav class="tabs" aria-label="หมวดการตั้งค่า">${tabs.map(([k, l, h, soon]) => `<a href="${h}"${k === active ? ' aria-current="page"' : ""}${soon ? ' class="soon" title="เฟสถัดไป"' : ""}>${l}${soon ? " (เร็ว ๆ นี้)" : ""}</a>`).join("")}</nav>${sub}`;
}
/** โหลดไลบรารีอ่าน/เขียน Excel เมื่อจำเป็น */
let _xlsx;
export const loadXLSX = () => _xlsx ||= import("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm");
export const roomId = (lv, rm) => `${lv}-${rm}`;
export const fullName = s => `${s.prefix || ""}${s.first || ""} ${s.last || ""}`.trim();

// ───────────── ปีการศึกษา / ห้อง / ครูที่ปรึกษา ─────────────
export const parseISO = s => { const [y, m, d] = String(s).split("-").map(Number); return { y, m, d }; };
export const cls = r => `ม.${r.level}/${r.room}`;
export const pad = n => String(n).padStart(2, "0");
export const todayISO = () => isoDate();
let _cfg;
/** ปีการศึกษาปัจจุบันของระบบ + จำนวนห้องแต่ละชั้น (config/year) */
export async function yearConfig(force = false) {
  if (_cfg && !force) return _cfg;
  const { getDoc: gd, doc: dc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const s = await gd(dc(db, "config", "year")).catch(() => null);
  const d = s?.exists() ? s.data() : {};
  _cfg = { current: d.current || acad().year, rooms: { ...ROOMS, ...(d.rooms || {}) }, promotedTo: d.promotedTo || null };
  return _cfg;
}
/** รายชื่อครูที่ปรึกษาของปีการศึกษา: { "1-1": ["นาง...", "นาย..."] } */
export async function advisorsOf(year) {
  const { getDoc: gd, doc: dc } = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js");
  const s = await gd(dc(db, "advisors", String(year))).catch(() => null);
  return s?.exists() ? (s.data().rooms || {}) : {};
}
/** คีย์เทียบชื่อซ้ำ: ตัดช่องว่าง อักษรล่องหน และคำนำหน้า */
export const nameKey = n => String(n || "").replace(/[\u200b-\u200d\ufeff]/g, "").replace(/\s+/g, "").replace(/เเ/g, "แ")
  .replace(/^(ครู)?(ว่าที่ร้อยตรีหญิง|ว่าที่ร้อยตรี|ว่าที่ร\.ต\.(หญิง)?|นางสาว|น\.ส\.?|นส\.|นาง|นาย|เด็กชาย|เด็กหญิง|ด\.ช\.|ด\.ญ\.|ดร\.|ครู)/, "").replace(/[.\-]/g, "");
const normName = nameKey;
/** คีย์นักเรียน: เลขประจำตัว ถ้าไม่มีใช้ชื่อ-สกุล */
export const stuKey = s => String(s.sid || "").replace(/\D/g, "") || "n:" + nameKey((s.first || "") + (s.last || ""));
/** ห้องที่ครูคนนี้เป็นครูที่ปรึกษา */
export const roomsOfTeacher = (adv, name) => Object.entries(adv).filter(([, ns]) => (ns || []).some(n => normName(n) === normName(name))).map(([k]) => k);
/** สัปดาห์ (จันทร์) ของวันที่ */
export function mondayOf(iso) { const d = new Date(iso + "T00:00:00"); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return isoDate(d); }
export const addDays = (iso, n) => { const d = new Date(iso + "T00:00:00"); d.setDate(d.getDate() + n); return isoDate(d); };

/** แท็บย่อยในหมวดครู */
export const teacherSubTabs = active => `<div class="row" style="gap:6px"><a class="btn sm ${active === "accounts" ? "pri" : ""}" href="settings-accounts.html">รายชื่อครู & บัญชีเข้าระบบ</a><a class="btn sm ${active === "advisors" ? "pri" : ""}" href="settings-advisors.html">ครูที่ปรึกษาแต่ละห้อง</a></div>`;

/** แจ้งซ่อม */
export const REPAIR_CATS = ["ไฟฟ้า / หลอดไฟ / ปลั๊ก", "พัดลม / แอร์", "ประปา / ห้องน้ำ", "โต๊ะ / เก้าอี้", "ประตู / หน้าต่าง / กุญแจ", "คอมพิวเตอร์ / โปรเจกเตอร์ / ทีวี", "อาคาร / หลังคา / ฝ้า / พื้น", "อื่น ๆ"];
export const REPAIR_ST = { wait: ["รอรับเรื่อง", "#fbf3dc", "#7a5a00"], doing: ["กำลังซ่อม", "#e8f0fe", "#1a56c4"], out: ["ส่งซ่อมภายนอก / รออะไหล่", "#f3eefb", "#5f3bc4"], done: ["ซ่อมเสร็จ", "#e6f4ec", "#167a4a"], cancel: ["ยกเลิก", "#f1f1f3", "#6b6478"] };
export const PLACES = ["ห้องน้ำนักเรียนชาย", "ห้องน้ำนักเรียนหญิง", "ห้องน้ำครู", "โรงอาหาร", "ห้องสมุด", "ห้องพยาบาล", "ห้องประชุม", "ห้องปฏิบัติการวิทยาศาสตร์", "ห้องคอมพิวเตอร์", "ห้องพักครู", "สนาม / ลานกิจกรรม", "โรงจอดรถ", "ทางเดิน / บันได"];
/** ย่อรูปเป็น JPEG dataURL ไม่เกิน maxBytes */
export async function shrinkImage(file, maxSide = 1280, maxBytes = 260000) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  let side = maxSide, q = .72, out = "";
  for (let k = 0; k < 8; k++) {
    const sc = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", q);
    if (out.length <= maxBytes) break; q = Math.max(.45, q - .08); if (q <= .5) side = Math.round(side * .8);
  }
  URL.revokeObjectURL(img.src); return out;
}
