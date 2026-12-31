/**
 * CannonBelles Fresh Curd Orders: Google Apps Script for the "CannonBelles Curd Orders" Google Sheet.
 *
 * One-time setup (signed in to the CannonBelles Google account):
 *   1. Create a blank Google Sheet named "CannonBelles Curd Orders".
 *   2. Extensions → Apps Script. Delete the sample code, paste this whole file, and Save.
 *   3. Change TOKEN below to the secret you were given (it must match CURDS_TOKEN on the website).
 *   4. Choose "setup" in the function menu and click Run. Allow the permissions Google asks for.
 *      This builds the Settings and Orders tabs.
 *   5. Deploy → New deployment → type "Web app". Execute as: Me. Who has access: Anyone. Deploy.
 *      Copy the Web app URL (ends in /exec) and send it to your web person.
 *
 * Day to day, CannonBelles only edits the Settings tab. Orders fill in by themselves.
 */

const TOKEN = 'CHANGE-ME'; // shared secret; must match CURDS_TOKEN in Vercel

const SETTINGS = 'Settings';
const ORDERS = 'Orders';
const ORDER_HEADERS = ['Ordered', 'Name', 'Email', 'Phone', 'Pickup', 'Pounds', 'Total $', 'Batch (order-by)', 'Pickup ID'];

// Settings rows: label in column A, value in column B. Keep the labels exactly as they are.
const SETTING_ROWS = [
  ['Taking orders?', 'No', 'Choose Yes to show the order form on the website, No to hide it.'],
  ['Order by', 'Tuesday, Jan 5 at 2pm', 'Shown on the website exactly as typed.'],
  ['Price per pound', 10, 'Number only. Leave blank to hide prices.'],
  ['Note (optional)', 'Plain cheese curds, made fresh for this batch.', 'Short line above the form.'],
  ['Pickup 1: when', 'Tue, Jan 5 · 4–6pm', 'Leave a pickup blank to hide it.'],
  ['Pickup 1: place', 'Cheese Plant', ''],
  ['Pickup 1: address', '55 Holiday Ave, Cannon Falls', ''],
  ['Pickup 2: when', 'Wed, Jan 6 · 4–6pm', ''],
  ['Pickup 2: place', 'Coffee & Ice Cream Shop', ''],
  ['Pickup 2: address', '402 Mill St W, Cannon Falls', ''],
  ['Pickup 3: when', '', 'Optional third pickup.'],
  ['Pickup 3: place', '', ''],
  ['Pickup 3: address', '', ''],
  ['Send order emails to', '', 'Who gets an email for each new order (comma-separated).'],
];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(SETTINGS) || ss.insertSheet(SETTINGS, 0);
  s.clear();
  s.getRange(1, 1, 1, 3).setValues([['Setting', 'Value', 'Help']]).setFontWeight('bold').setBackground('#2B2B2B').setFontColor('#ffffff');
  s.getRange(2, 1, SETTING_ROWS.length, 3).setValues(SETTING_ROWS);
  s.getRange(2, 2).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Yes', 'No'], true).build());
  s.getRange(2, 1, SETTING_ROWS.length, 1).setFontWeight('bold');
  s.getRange(2, 3, SETTING_ROWS.length, 1).setFontColor('#777777').setFontStyle('italic');
  s.getRange(2, 1, 1, 2).setBackground('#FFF4D6');
  s.setColumnWidth(1, 190); s.setColumnWidth(2, 280); s.setColumnWidth(3, 380);
  s.setFrozenRows(1);
  const email = Session.getEffectiveUser().getEmail();
  if (email) s.getRange(1 + SETTING_ROWS.length, 2).setValue(email);

  // Totals for the current batch (counts orders whose Batch matches "Order by").
  const t = SETTING_ROWS.length + 3;
  s.getRange(t, 1, 1, 2).setValues([['THIS BATCH (automatic)', '']]).setFontWeight('bold').setBackground('#EFE6D8');
  s.getRange(t + 1, 1, 4, 2).setValues([
    ['Pounds: Pickup 1', '=IFERROR(SUMIFS(Orders!F:F, Orders!I:I, "p1", Orders!H:H, $B$3), 0)'],
    ['Pounds: Pickup 2', '=IFERROR(SUMIFS(Orders!F:F, Orders!I:I, "p2", Orders!H:H, $B$3), 0)'],
    ['Pounds: Pickup 3', '=IFERROR(SUMIFS(Orders!F:F, Orders!I:I, "p3", Orders!H:H, $B$3), 0)'],
    ['Number of orders', '=IFERROR(COUNTIFS(Orders!H:H, $B$3), 0)'],
  ]);

  let o = ss.getSheetByName(ORDERS) || ss.insertSheet(ORDERS);
  if (o.getLastRow() === 0) {
    o.getRange(1, 1, 1, ORDER_HEADERS.length).setValues([ORDER_HEADERS]).setFontWeight('bold').setBackground('#2B2B2B').setFontColor('#ffffff');
    o.setFrozenRows(1);
    o.setColumnWidths(1, ORDER_HEADERS.length, 150);
  }
  const extra = ss.getSheetByName('Sheet1');
  if (extra && extra.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(extra);
}

function readSettings_() {
  const rows = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SETTINGS).getRange(2, 1, SETTING_ROWS.length, 2).getDisplayValues();
  const map = {};
  rows.forEach(function (r) { map[String(r[0]).trim()] = String(r[1]).trim(); });
  const pickups = [];
  for (let i = 1; i <= 3; i++) {
    const when = map['Pickup ' + i + ': when'], place = map['Pickup ' + i + ': place'];
    if (when || place) pickups.push({ id: 'p' + i, when: when, name: place, where: map['Pickup ' + i + ': address'] });
  }
  return {
    takingOrders: /^y/i.test(map['Taking orders?'] || ''),
    orderBy: map['Order by'] || '',
    pricePerLb: Number(String(map['Price per pound'] || '').replace(/[^0-9.]/g, '')) || null,
    note: map['Note (optional)'] || '',
    pickups: pickups,
    notify: map['Send order emails to'] || '',
  };
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Website reads the settings (no customer data is ever returned).
function doGet(e) {
  const s = readSettings_();
  delete s.notify;
  return json_(s);
}

// Website sends a new order.
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'bad request' }); }
  if (d.token !== TOKEN) return json_({ ok: false, error: 'unauthorized' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const s = readSettings_();
    SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ORDERS).appendRow([
      new Date(), String(d.name || ''), String(d.email || ''), String(d.phone || ''), String(d.pickup || ''),
      Number(d.pounds) || '', d.total === '' ? '' : Number(d.total), String(d.batch || ''), String(d.pickupId || ''),
    ]);
    SpreadsheetApp.flush();

    const pickup = s.pickups.filter(function (p) { return p.id === d.pickupId; })[0];
    const where = pickup ? pickup.when + ' at the ' + pickup.name + (pickup.where ? ' (' + pickup.where + ')' : '') : d.pickup;
    const total = d.total ? ' · $' + d.total + ', pay at pickup' : '';

    // Confirmation to the customer.
    MailApp.sendEmail({
      to: d.email,
      name: 'CannonBelles',
      replyTo: s.notify.split(',')[0] || undefined,
      subject: 'Your CannonBelles fresh curd order',
      htmlBody: '<p>Hi ' + esc_(d.name) + ',</p><p>Thanks for your order! Here are the details:</p>' +
        '<p><strong>' + esc_(d.pounds) + ' lb fresh cheese curds</strong>' + esc_(total) + '<br><strong>Pick up:</strong> ' + esc_(where) + '</p>' +
        '<p>Questions or need to change your order? Just reply to this email or call (507) 757-1155.</p><p>See you soon!<br>CannonBelles</p>',
    });

    // Heads-up to the shop.
    if (s.notify) {
      MailApp.sendEmail({
        to: s.notify,
        name: 'CannonBelles Website',
        replyTo: d.email,
        subject: 'New curd order: ' + d.name + ', ' + d.pounds + ' lb, ' + (pickup ? pickup.name : d.pickup),
        htmlBody: '<p>New fresh curd order from the website:</p><p>' + esc_(d.name) + '<br>' + esc_(d.email) + '<br>' + esc_(d.phone || '(no phone)') +
          '<br>' + esc_(where) + '<br><strong>' + esc_(d.pounds) + ' lb</strong>' + esc_(total) + '</p><p>It is also in the Orders tab of the curd sheet.</p>',
      });
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function esc_(v) {
  return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
}
