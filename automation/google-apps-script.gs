/**
 * Blumargins booking  →  Google Sheet   (this REPLACES n8n entirely)
 * ------------------------------------------------------------------
 * It does exactly one thing: when the website form is submitted, it appends
 * one row to the "Bookings" tab. No email, no calendar, no Meet link.
 *
 * HOW TO INSTALL (5 minutes, free, no server):
 *   1. Open your Bookings Google Sheet.
 *   2. Menu:  Extensions ▸ Apps Script.
 *   3. Delete whatever is there, paste THIS whole file, click Save.
 *   4. Click  Deploy ▸ New deployment.
 *   5. Gear icon ▸ "Web app".
 *        - Execute as:        Me
 *        - Who has access:    Anyone
 *   6. Deploy, authorise when asked, and COPY the Web app URL
 *      (it ends in /exec).
 *   7. Paste that URL into the website's .env file as VITE_BOOKING_WEBHOOK_URL,
 *      then rebuild the site (npm run build).
 *
 * This script writes to the spreadsheet named in SHEET_ID below (your Bookings
 * sheet), so it works whether or not it lives inside that sheet.
 */

// The Bookings spreadsheet this script writes to (its ID, from the sheet's URL).
var SHEET_ID = '1Heg0_CNY3zJCYGwykfQNlKPKbMa80MG1JPO_gVZzfIQ';
var TAB_NAME = 'Bookings';

function doPost(e) {
  try {
    var p = (e && e.parameter) || {};

    // Honeypot: the hidden "website" field is empty for real people, filled by bots.
    if (p.website) return json({ ok: true });

    var sheet = bookingSheet_();

    // First write ever? Lay down a header row.
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Received', 'Booking ID', 'Name', 'Email', 'Service',
        'Call type', 'Note', 'Start', 'End', 'Timezone',
      ]);
    }

    sheet.appendRow([
      new Date(),            // when the row landed (sheet's timezone)
      p.bookingId || '',
      p.name      || '',
      p.email     || '',
      p.service   || '',
      p.callType  || '',
      p.note      || '',
      p.start     || '',
      p.end       || '',
      p.timezone  || '',
    ]);

    return json({ ok: true, bookingId: p.bookingId || '' });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function bookingSheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  return ss.getSheetByName(TAB_NAME) || ss.insertSheet(TAB_NAME);
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
