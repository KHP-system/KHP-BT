// ตรวจทรงผม: รอบตรวจ = สัปดาห์แรกของเดือน (จันทร์แรก – ศุกร์)
import { isoDate, addDays, MONTHS, acad } from "./core.js";
export const ymOf = (iso = isoDate()) => iso.slice(0, 7);
export const hcId = (ym, l, r) => `${ym}-${l}-${r}`;
export function round(ym) {
  const d = new Date(ym + "-01T00:00:00"); const k = (8 - d.getDay()) % 7; d.setDate(1 + k);
  const start = isoDate(d); return { start, end: addDays(start, 4) };
}
/** สถานะรอบ: before | open | closed */
export function roundState(ym, today = isoDate()) { const r = round(ym); return today < r.start ? "before" : today <= r.end ? "open" : "closed"; }
const MS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
export const ymLabel = ym => { const [y, m] = ym.split("-").map(Number); return `${MONTHS[m - 1]} ${y + 543}`; };
export const ymShort = ym => { const [y, m] = ym.split("-").map(Number); return `${MS[m - 1]} ${String(y + 543).slice(2)}`; };
export function roundText(ym) { const r = round(ym), [, m1, d1] = r.start.split("-").map(Number), d2 = +r.end.slice(8); const m2 = +r.end.slice(5, 7); return `จันทร์ ${d1}${m1 !== m2 ? " " + MS[m1 - 1] : ""} – ศุกร์ ${d2} ${MS[m2 - 1]}`; }
/** เดือนในปีการศึกษา Y (พ.ค. → มี.ค.) */
export const monthsOfYear = Y => [5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3].map(m => `${m >= 5 ? Y - 543 : Y - 542}-${String(m).padStart(2, "0")}`);
export const yearOfYm = ym => acad(ym + "-15T00:00:00").year;
/** สถานะของนักเรียน: pass | fail | fixed | nofix(ปิดรอบแล้วยังไม่ผ่าน) */
export const stOf = (doc, sid, closed) => { const v = doc?.fails?.[sid]?.st; return !v ? "pass" : v === "fail" && closed ? "nofix" : v; };
export const ST_LABEL = { pass: "ผ่าน", fail: "ไม่ผ่าน", fixed: "แก้ไขแล้ว", nofix: "ไม่แก้ไข" };
