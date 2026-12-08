/**
 * KHP แจ้งเตือนงานซ่อมทางไลน์ (LINE Messaging API) — โรงเรียนคลองหาดพิทยาคม
 * วางโค้ดนี้ใน Google Apps Script แล้วตั้ง Script Properties 3 ค่า:
 *   LINE_TOKEN  = Channel access token (long-lived) จาก LINE Developers
 *   NOTIFY_KEY  = รหัสเชื่อมต่อ (คัดลอกจากหน้า ⚙ ตั้งค่า › แจ้งเตือนไลน์ ในระบบ)
 *   REG_CODE    = รหัสลงทะเบียนผู้รับแจ้งเตือน (ตั้งเอง เช่น 2569)
 * Deploy เป็น Web app (Execute as: Me · Who has access: Anyone)
 * แล้วใช้ URL เดียวกันเป็น Webhook URL ของ LINE
 */
function doGet() { return out({ ok: true, service: "KHP LINE notify", recipients: recipients().length }); }

function doPost(e) {
  var body = {};
  try { body = JSON.parse((e && e.postData && e.postData.contents) || "{}"); } catch (err) { return out({ ok: false, error: "bad json" }); }
  if (body.events) return webhook(body.events);   // ข้อความจาก LINE (ผู้รับลงทะเบียน)
  return notify(body);                             // แจ้งซ่อมจากเว็บ
}

function P() { return PropertiesService.getScriptProperties(); }
function recipients() { return JSON.parse(P().getProperty("RECIPIENTS") || "[]"); }
function saveRecipients(a) { P().setProperty("RECIPIENTS", JSON.stringify(a)); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function line(path, payload) {
  return UrlFetchApp.fetch("https://api.line.me/v2/bot/" + path, {
    method: "post", contentType: "application/json", muteHttpExceptions: true,
    headers: { Authorization: "Bearer " + P().getProperty("LINE_TOKEN") }, payload: JSON.stringify(payload)
  });
}

/** ส่งแจ้งเตือนถึงผู้รับทุกคน (นับโควตาตามจำนวนผู้รับ) */
function notify(b) {
  if (!b.key || b.key !== P().getProperty("NOTIFY_KEY")) return out({ ok: false, error: "key" });
  var cache = CacheService.getScriptCache(), n = Number(cache.get("n") || 0);
  if (n >= 40) return out({ ok: false, error: "rate limit" });           // กันส่งรัว: ไม่เกิน 40 ครั้ง/ชั่วโมง
  cache.put("n", String(n + 1), 3600);
  var to = recipients().map(function (r) { return r.id; });
  if (!to.length) return out({ ok: false, error: "no recipients" });
  var res = line("message/multicast", { to: to, messages: [{ type: "text", text: String(b.text || "").slice(0, 4900) }] });
  return out({ ok: res.getResponseCode() === 200, code: res.getResponseCode(), sent: to.length });
}

/** ผู้รับแจ้งเตือนพิมพ์คุยกับบัญชีไลน์: ลงทะเบียน <รหัส> / ยกเลิก / รายชื่อ */
function webhook(events) {
  events.forEach(function (ev) {
    if (ev.type !== "message" || !ev.message || ev.message.type !== "text" || !ev.source || !ev.source.userId) return;
    var t = String(ev.message.text).trim(), uid = ev.source.userId, list = recipients(), mine = list.some(function (r) { return r.id === uid; }), reply;
    if (t.indexOf("ลงทะเบียน") === 0) {
      if (t.replace("ลงทะเบียน", "").trim() !== String(P().getProperty("REG_CODE"))) reply = "รหัสลงทะเบียนไม่ถูกต้อง";
      else {
        if (!mine) { list.push({ id: uid, name: profileName(uid), at: new Date().toISOString() }); saveRecipients(list); }
        reply = "✅ ลงทะเบียนรับแจ้งเตือนงานซ่อมแล้ว\nพิมพ์ “ยกเลิก” เมื่อไม่ต้องการรับแจ้งเตือน";
      }
    } else if (t === "ยกเลิก") {
      saveRecipients(list.filter(function (r) { return r.id !== uid; })); reply = "ยกเลิกการรับแจ้งเตือนงานซ่อมแล้ว";
    } else if (t === "รายชื่อ" && mine) {
      reply = "ผู้รับแจ้งเตือน " + list.length + " คน\n" + list.map(function (r, i) { return (i + 1) + ". " + r.name; }).join("\n");
    } else {
      reply = "บัญชีนี้ใช้แจ้งเตือนงานซ่อม โรงเรียนคลองหาดพิทยาคม\nผู้รับผิดชอบพิมพ์: ลงทะเบียน (เว้นวรรค) รหัส";
    }
    line("message/reply", { replyToken: ev.replyToken, messages: [{ type: "text", text: reply }] });   // ข้อความตอบกลับไม่นับโควตา
  });
  return out({ ok: true });
}
function profileName(uid) {
  try {
    var r = UrlFetchApp.fetch("https://api.line.me/v2/bot/profile/" + uid, { headers: { Authorization: "Bearer " + P().getProperty("LINE_TOKEN") }, muteHttpExceptions: true });
    return JSON.parse(r.getContentText()).displayName || uid;
  } catch (e) { return uid; }
}
/** รันฟังก์ชันนี้ใน Apps Script เพื่อทดสอบส่ง (ไม่ต้องผ่านเว็บ) */
function testSend() { Logger.log(notify({ key: P().getProperty("NOTIFY_KEY"), text: "🔧 ทดสอบแจ้งเตือนงานซ่อม จาก Apps Script" }).getContent()); }
