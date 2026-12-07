/**
 * Google Apps Script (terikat ke Google Sheet): menerima jawaban undangan
 * dan menambahkannya sebagai satu baris baru di sheet "Jawaban".
 */
const SHEET_NAME = "Jawaban";
const HEADERS = [
  "Waktu diterima", "Hari", "Aktivitas", "Agenda lain",
  "Waktu kirim (browser)", "User agent", "Platform", "Bahasa",
  "Zona waktu", "Layar", "Viewport", "Pixel ratio", "Browser ID"
];

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const input = JSON.parse(e.postData.contents);
    const a = input.answers || {};
    const m = input.technicalMetadata || {};

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }

    const activities = Array.isArray(a.activities)
      ? a.activities.slice(0, 10).map(function (x) { return clean(x, 80); }).filter(Boolean)
      : [];

    sheet.appendRow([
      new Date(),
      clean(a.availableDay, 30),
      activities.join(", "),
      clean(a.otherActivity, 180),
      clean(m.submittedAt, 50),
      clean(m.browserUserAgent, 400),
      clean(m.platform, 100),
      clean(m.language, 35),
      clean(m.timeZone, 80),
      clean(m.screen, 40),
      clean(m.viewport, 40),
      Number(m.devicePixelRatio) || 1,
      clean(m.browserId, 80)
    ]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("Ajak Date endpoint aktif.");
}
