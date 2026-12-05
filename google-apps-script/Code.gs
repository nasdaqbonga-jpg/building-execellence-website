const SPREADSHEET_ID = '17oh2SeJAnxBzR34k2EWcfeNzHHcAKCDWdDKyCX5BdFk';
const SHEET_NAME = 'Client Enquiries';

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || '{}');
    validate_(data);

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
      if (!sheet) throw new Error('Client Enquiries sheet not found');
      sheet.appendRow([
        new Date(),
        safe_(data.full_name),
        safe_(data.email),
        safe_(data.mobile),
        safe_(data.estate_or_suburb),
        safe_(data.preferred_start),
        safe_(data.drawings_status),
        Number(data.size_sqm),
        safe_(data.delivery_scope),
        Number(data.indicative_budget_zar),
        data.consent === true ? 'Yes' : 'No',
        safe_(data.submission_id)
      ]);
    } finally {
      lock.releaseLock();
    }

    return json_({ok: true});
  } catch (error) {
    console.error(error);
    return json_({ok: false, error: String(error.message || error)});
  }
}

function validate_(data) {
  const required = ['full_name', 'email', 'mobile', 'estate_or_suburb', 'preferred_start',
    'drawings_status', 'delivery_scope', 'submission_id'];
  required.forEach(key => {
    if (!data[key] || String(data[key]).trim() === '') throw new Error('Missing ' + key);
  });
  if (data.consent !== true) throw new Error('Consent is required');
  const size = Number(data.size_sqm);
  const budget = Number(data.indicative_budget_zar);
  if (!Number.isFinite(size) || size < 500 || size > 3000) throw new Error('Invalid size');
  if (!Number.isFinite(budget) || budget < 4000000 || budget > 40000000) throw new Error('Invalid budget');
}

function safe_(value) {
  const text = String(value == null ? '' : value).trim().slice(0, 500);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
