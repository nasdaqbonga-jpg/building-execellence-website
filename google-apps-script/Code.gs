const SPREADSHEET_ID = '17oh2SeJAnxBzR34k2EWcfeNzHHcAKCDWdDKyCX5BdFk';
const SHEET_NAME = 'Client Enquiries';
// Who receives an email alert for every new enquiry (comma-separated for more than one).
const ALERT_TO = 'nasdaqbonga@gmail.com';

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

    // The enquiry is already saved; an alert failure must not fail the submission.
    try { notify_(data); } catch (alertError) { console.error(alertError); }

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

function notify_(data) {
  const name = String(data.full_name || '').trim();
  const mobile = String(data.mobile || '').replace(/^'/, '').trim();
  const digits = mobile.replace(/\D/g, '');
  const waNumber = digits.startsWith('0') ? '27' + digits.slice(1) : digits;
  const budget = 'R' + Number(data.indicative_budget_zar).toLocaleString('en-ZA');
  const size = Number(data.size_sqm).toLocaleString('en-ZA') + ' m²';
  const sheetUrl = 'https://docs.google.com/spreadsheets/d/' + SPREADSHEET_ID + '/edit';
  const rows = [
    ['Name', name],
    ['Email', data.email],
    ['Mobile', mobile],
    ['Estate / suburb', data.estate_or_suburb],
    ['Preferred start', data.preferred_start],
    ['Drawings', data.drawings_status],
    ['Home size', size],
    ['Scope', data.delivery_scope],
    ['Indicative budget', budget]
  ];
  const esc = v => String(v == null ? '' : v).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const table = rows.map(r => '<tr><td style="padding:6px 14px 6px 0;color:#6b7280">' + esc(r[0]) +
    '</td><td style="padding:6px 0;font-weight:600;color:#111b2e">' + esc(r[1]) + '</td></tr>').join('');
  const html =
    '<div style="font-family:Arial,sans-serif;max-width:560px">' +
    '<p style="color:#c6a66a;font-weight:700;margin:0 0 6px">New project enquiry</p>' +
    '<h2 style="margin:0 0 16px;color:#111b2e">' + esc(name) + ' · ' + esc(size) + ' · ' + esc(budget) + '</h2>' +
    '<table style="border-collapse:collapse;font-size:14px">' + table + '</table>' +
    '<p style="margin:22px 0">' +
    (waNumber ? '<a href="https://wa.me/' + waNumber + '" style="background:#25d366;color:#fff;padding:10px 16px;text-decoration:none;font-weight:700;margin-right:8px">WhatsApp ' + esc(name.split(' ')[0]) + '</a>' : '') +
    '<a href="' + sheetUrl + '" style="background:#111b2e;color:#fff;padding:10px 16px;text-decoration:none;font-weight:700">Open the enquiries sheet</a></p>' +
    '<p style="color:#6b7280;font-size:12px">Reply to this email to answer the client directly.</p></div>';
  MailApp.sendEmail({
    to: ALERT_TO,
    replyTo: String(data.email || ''),
    subject: 'New enquiry: ' + name + ' (' + data.estate_or_suburb + ', ' + size + ', ' + budget + ')',
    htmlBody: html,
    name: 'Building Execellence website'
  });
}

// Sends one sample alert. Run it from the editor to test or to grant email permission.
function testAlert() {
  notify_({full_name: 'TEST - alert check', email: 'nasdaqbonga@gmail.com', mobile: '073 039 1104', estate_or_suburb: 'TEST - Midrand', preferred_start: 'Q1 2027', drawings_status: 'Approved', size_sqm: 2000, delivery_scope: 'Complete project', indicative_budget_zar: 25000000});
}
