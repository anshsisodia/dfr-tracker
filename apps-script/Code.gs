// DFR Tracker — sheet me entry likhne ke liye Apps Script
// Setup README me diya hai. SECRET yahan wahi rakho jo Vercel env APPS_SCRIPT_SECRET me hai.
var SECRET = 'CHANGE_ME_SAME_AS_VERCEL';
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    if (!data || data.secret !== SECRET) {
      return ContentService.createTextOutput('unauthorized');
    }
    var row = data.row;
    if (!row || row.length !== 9 || !row[1]) {
      return ContentService.createTextOutput('bad row');
    }
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Sheet1');
    sheet.appendRow(row);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error: ' + err);
  }
}
