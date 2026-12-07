// ขออนุญาตนำโทรศัพท์มาโรงเรียน
import { MONTHS, DAYS } from "./core.js";
const MS = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];
const P = s => s.split("-").map(Number);
/** 7 ธันวาคม 2569 (ปีเต็ม) */
export const dLong = iso => { const [y, m, d] = P(iso); return `${d} ${MONTHS[m - 1]} ${y + 543}`; };
export const dDay = iso => { const [y, m, d] = P(iso); return `วัน${DAYS[new Date(y, m - 1, d).getDay()]}ที่ ${d} ${MONTHS[m - 1]} ${y + 543}`; };
export const dShort = iso => { const [y, m, d] = P(iso); return `${d} ${MS[m - 1]} ${y + 543}`; };
/** ช่วงวันที่: 8–12 ธ.ค. 2569 */
export function dRange(a, b) {
  if (!b || a === b) return dShort(a);
  const [y1, m1, d1] = P(a), [y2, m2, d2] = P(b);
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${MS[m2 - 1]} ${y2 + 543}`;
  if (y1 === y2) return `${d1} ${MS[m1 - 1]} – ${d2} ${MS[m2 - 1]} ${y2 + 543}`;
  return `${dShort(a)} – ${dShort(b)}`;
}
export const names = r => (r.students || []).map(s => `${s.name}${s.cls ? ` (${s.cls})` : ""}`);
