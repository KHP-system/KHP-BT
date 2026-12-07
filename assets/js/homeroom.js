// โฮมรูม: เกณฑ์ · ช่วงภาคเรียน · สัปดาห์
import { db, isoDate, mondayOf, addDays, MONTHS, thNum } from "./core.js";
import { getDoc, doc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const PER_WEEK = { 1: "1 ครั้ง / สัปดาห์", 2: "2 ครั้ง / สัปดาห์", 5: "ทุกวันเรียน (5 ครั้ง / สัปดาห์)" };
export const hrId = (y, t, l, r) => `${y}-${t}-${l}-${r}`;
/** ช่วงภาคเรียนตั้งต้น (แก้ได้ที่ ⚙ ตั้งค่าโฮมรูม) */
export function defaultTerm(year, term) {
  const g = year - 543;
  return term === 1 ? { start: `${g}-05-16`, end: `${g}-09-30` } : { start: `${g}-11-01`, end: `${g + 1}-03-15` };
}
let _s;
export async function hrSettings(force = false) {
  if (_s && !force) return _s;
  const s = await getDoc(doc(db, "settings", "homeroom")).catch(() => null);
  const d = s?.exists() ? s.data() : {};
  _s = { perWeek: d.perWeek || 1, terms: d.terms || {} };
  return _s;
}
export const termRange = (S, y, t) => S.terms[`${y}-${t}`] || defaultTerm(y, t);
/** สัปดาห์ในช่วง: [{i, mon, fri, month}] */
export function weeksIn(start, end) {
  const out = []; const dw = new Date(start + "T00:00:00").getDay(); let m = dw === 0 || dw === 6 ? addDays(mondayOf(start), 7) : mondayOf(start), i = 1;
  while (m <= end) { const fri = addDays(m, 4); out.push({ i: i++, mon: m, fri, month: +addDays(m, 3).slice(5, 7) }); m = addDays(m, 7); }
  return out;
}
const MS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export function weekLabel(w) {
  const [, m1, d1] = w.mon.split("-").map(Number), [y2, m2, d2] = w.fri.split("-").map(Number);
  return m1 === m2 ? `${d1}–${d2} ${MS[m2 - 1]}` : `${d1} ${MS[m1 - 1]}–${d2} ${MS[m2 - 1]}`;
}
export const monthName = (m, y) => `${MONTHS[m - 1]}${y ? " " + y : ""}`;
export const today = () => isoDate();
/** ปี พ.ศ. ของเดือน m ในปีการศึกษา Y */
export const beOfMonth = (Y, m) => m >= 5 ? Y : Y + 1;
export { thNum };
