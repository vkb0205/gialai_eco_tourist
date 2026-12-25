/**
 * Gia Lai Eco Tourist — copy website enquiries into this Google Sheet.
 *
 * Called by a Supabase Database Webhook on every new row in service_submissions.
 * Setup (once):
 *   Project Settings → Script properties → add:
 *     TOKEN        = the secret token Claude gave you
 *     NOTIFY_EMAIL = address to email for each enquiry (leave empty for no email)
 *   Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone
 */

const SHEET_NAME = "Enquiries";
const HEADERS = [
  "Nhận lúc", "Dịch vụ", "Họ tên", "Điện thoại", "Email",
  "Giờ liên hệ", "Chi tiết", "Trang gửi", "Trạng thái", "ID",
];
const SERVICE_LABELS = { general: "Tư vấn chung", car: "Thuê xe", visa: "Visa", flight: "Vé máy bay" };

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  if (!e || !e.parameter || e.parameter.token !== props.getProperty("TOKEN")) {
    return text("forbidden");
  }
  const body = JSON.parse(e.postData.contents || "{}");
  const records = body.records || (body.record ? [body.record] : []);
  const sheet = getSheet();
  const existing = new Set(sheet.getRange(1, 10, Math.max(sheet.getLastRow(), 1), 1).getValues().flat());

  for (const r of records) {
    if (!r || !r.id || existing.has(r.id)) continue; // ignore repeats
    sheet.appendRow([
      r.created_at ? new Date(r.created_at) : new Date(),
      SERVICE_LABELS[r.service_key] || r.service_key,
      r.contact_name || "",
      "'" + (r.phone || ""), // keep leading zeros
      r.email || "",
      r.preferred_contact_time || "",
      formatDetails(r.details),
      r.source_path || "",
      "Mới",
      r.id,
    ]);
    notify(props.getProperty("NOTIFY_EMAIL"), r);
  }
  return text("ok");
}

function getSheet() {
  const ss = SpreadsheetApp.getActive();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sheet;
}

function formatDetails(details) {
  if (!details || typeof details !== "object") return "";
  return Object.keys(details).map((k) => k + ": " + details[k]).join("\n");
}

function notify(to, r) {
  if (!to) return;
  const service = SERVICE_LABELS[r.service_key] || r.service_key;
  MailApp.sendEmail({
    to,
    subject: "Yêu cầu mới: " + service + " — " + (r.contact_name || ""),
    body: [
      "Dịch vụ: " + service,
      "Họ tên: " + (r.contact_name || ""),
      "Điện thoại: " + (r.phone || ""),
      "Email: " + (r.email || ""),
      "Giờ liên hệ: " + (r.preferred_contact_time || ""),
      "",
      formatDetails(r.details),
      "",
      "Mở bảng tính: " + SpreadsheetApp.getActive().getUrl(),
    ].join("\n"),
  });
}

function text(s) {
  return ContentService.createTextOutput(s);
}
