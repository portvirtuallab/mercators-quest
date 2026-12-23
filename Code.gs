/* Mercator's Quest · Google Sheets backend
   Port Virtual Lab, by Escola Europea – Intermodal Transport

   1. Paste this file in Extensions > Apps Script of a new Google Sheet.
   2. Run "setup" once and accept the permissions.
   3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
   4. Copy the /exec URL into config.js. */

const TAB = { ses: 'Sessions', team: 'Teams', ev: 'Evidence', set: 'Settings' };
const PARTS = ['Requirements', 'Company quotations', 'Transport decision', 'Booking', 'Inland route', 'Documentation', 'Incident', 'Financial', 'Resources', 'Sustainability', 'Time'];
const HEAD = {
  ses: ['PIN', 'Session', 'Open', 'Show points', 'Include air quotation', 'SDG Lines course code', 'SDG Airlines PIN', 'Created', 'Link for students', 'Leaderboard'],
  team: ['Team ID', 'PIN', 'Team', 'Players', 'Team code', 'Mission', 'Total', 'Game points', 'Trainer points', 'Evidence', 'Accepted', 'Needs work', 'Mercators', 'Minutes', 'Joined', 'Last seen', 'Reflection'].concat(PARTS, ['Token', 'State']),
  ev: ['Team ID', 'Received', 'PIN', 'Team', 'No.', 'Evidence', 'Led by', 'What they filled in', 'Message from the team', 'Quotation ref.', 'Total €', 'Automatic check', 'Proof', 'Decision', 'Trainer points', 'Comment for the team', 'Times sent', 'Key', 'File IDs'],
  set: ['Setting', 'Value', 'What it is for']
};
const DECISION = ['To review', 'Accepted', 'Needs work'];
/* What a decision is worth, in points. Change the values in the Settings tab, not here. */
const REVIEW = { 'Accepted': ['Points for accepted evidence', 10], 'Needs work': ['Points for evidence that needs work', -5] };
const TRAINER = 'Trainer code';
const NAVY = '#0B2D63';
const GAME_URL = 'https://portvirtuallab.github.io/mercators-quest/';
const col = (tab, name) => HEAD[tab].indexOf(name) + 1;
const sheetOf = k => SpreadsheetApp.getActiveSpreadsheet().getSheetByName(TAB[k]);

/* ---------- menu and setup ---------- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("Mercator's Quest").addItem('New session', 'newSession').addItem('Recalculate totals', 'recalcAll').addSeparator().addItem('Delete everything and start again', 'startOver').addItem('Set up this spreadsheet', 'setup').addToUi();
}

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Object.keys(TAB).forEach(k => {
    const s = ss.getSheetByName(TAB[k]) || ss.insertSheet(TAB[k]);
    if (s.getMaxColumns() < HEAD[k].length) s.insertColumnsAfter(s.getMaxColumns(), HEAD[k].length - s.getMaxColumns());
    s.getRange(1, 1, 1, HEAD[k].length).setValues([HEAD[k]]).setBackground(NAVY).setFontColor('#FFFFFF').setFontWeight('bold').setWrap(true);
    s.setFrozenRows(1);
  });
  const ev = sheetOf('ev'), team = sheetOf('team'), ses = sheetOf('ses'), set = sheetOf('set');
  ev.getRange(2, col('ev', 'Decision'), ev.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(DECISION, true).build());
  ev.getRange(2, col('ev', 'Trainer points'), ev.getMaxRows() - 1, 1).setDataValidation(SpreadsheetApp.newDataValidation().requireNumberBetween(-100, 100).setHelpText('A number between -100 and 100').build());
  const dec = ev.getRange(2, col('ev', 'Decision'), ev.getMaxRows() - 1, 1);
  ev.setConditionalFormatRules([['Accepted', '#E8F6EE', '#12693F'], ['Needs work', '#FFF3DE', '#8A5D00']].map(x => SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(x[0]).setBackground(x[1]).setFontColor(x[2]).setRanges([dec]).build()));
  ev.setColumnWidth(col('ev', 'What they filled in'), 320).setColumnWidth(col('ev', 'Message from the team'), 280).setColumnWidth(col('ev', 'Proof'), 170).setColumnWidth(col('ev', 'Comment for the team'), 260);
  ev.hideColumns(1); ev.hideColumns(col('ev', 'Key'), 2);
  team.hideColumns(1); team.hideColumns(col('team', 'Token'), 2);
  ses.getRange(2, 1, ses.getMaxRows() - 1, 1).setNumberFormat('@');
  ses.getRange(2, col('ses', 'SDG Lines course code'), ses.getMaxRows() - 1, 2).setNumberFormat('@');
  if (set.getLastRow() < 2) set.getRange(2, 1, 5, 3).setValues([
    ['Game URL', '', 'Your GitHub Pages address, for example https://portvirtuallab.github.io/mercators-quest/'],
    ['SDG Lines reference €', 1288.89, 'Barcelona to Damietta, 20 feet dry, 8,500 kg. Used for the automatic check.'],
    ['SDG Airlines reference €', '', 'Leave empty to skip the check.'],
    ['Play Haulier reference €', 333.75, '62 km, Spain, 1 unit, with weighers.'],
    ['Evidence folder ID', DriveApp.createFolder("Mercator's Quest · Evidence").getId(), 'Drive folder that receives the screenshots and PDFs.']
  ]);
  reviewSettings_();
  set.setColumnWidth(1, 200).setColumnWidth(2, 380).setColumnWidth(3, 520);
  const blank = ss.getSheets().filter(s => Object.keys(TAB).every(k => TAB[k] !== s.getName()) && s.getLastRow() === 0);
  blank.forEach(s => ss.deleteSheet(s));
  ss.toast('Ready. Fill in the Game URL in Settings, then use the menu to create a session.');
}

function newSession() {
  const ui = SpreadsheetApp.getUi(), a = ui.prompt('New session', 'Name of the class or course:', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  const s = createSession_(a.getResponseText());
  ui.alert('Session ready', 'PIN: ' + s.pin + '\n\nStudents: ' + s.link + '\n\nLeaderboard: ' + s.board + '\n\nWrite the SDG Lines course code and the SDG Airlines PIN in the Sessions tab before you start.', ui.ButtonSet.OK);
}

/* Empties Sessions, Teams and Evidence. Settings and the headings stay as they are. */
function startOver() {
  const ui = SpreadsheetApp.getUi(), n = k => rows_(k).length;
  const a = ui.prompt('Delete everything and start again', 'This deletes ' + n('ses') + ' sessions, ' + n('team') + ' teams and ' + n('ev') + ' pieces of evidence, for all classes. Settings are kept.\n\nTo continue, type DELETE:', ui.ButtonSet.OK_CANCEL);
  if (a.getSelectedButton() !== ui.Button.OK) return;
  if (a.getResponseText().trim().toUpperCase() !== 'DELETE') { ui.alert('Nothing was deleted. You did not type DELETE.'); return; }
  const files = ui.alert('Screenshots and PDFs', 'Do you also want to move the files the teams sent to the Google Drive trash?', ui.ButtonSet.YES_NO_CANCEL);
  if (files !== ui.Button.YES && files !== ui.Button.NO) { ui.alert('Nothing was deleted.'); return; }
  lock_(clearAll_);
  let note = '';
  if (files === ui.Button.YES) try { trashFiles_(); } catch (e) { note = '\n\nThe files could not be moved to the trash. Delete them in Google Drive.'; }
  ui.alert('Everything is empty', 'Now create your first session.' + note, ui.ButtonSet.OK);
  newSession();
}
function clearAll_() {
  CacheService.getScriptCache().removeAll(rows_('ses').map(r => 'b' + r[0]));
  ['ev', 'team', 'ses'].forEach(k => {
    const s = sheetOf(k), n = s.getLastRow() - 1; if (n < 1) return;
    if (k === 'ses') s.getRange(2, col('ses', 'Open'), n, 3).removeCheckboxes();
    s.getRange(2, 1, n, s.getLastColumn()).clearContent();
  });
}
function trashFiles_() {
  const it = DriveApp.getFolderById(String(setting_('Evidence folder ID'))).getFolders();
  while (it.hasNext()) { const f = it.next(); if (/^Session \d{6}$/.test(f.getName())) f.setTrashed(true); }
}

function createSession_(name) {
  const used = rows_('ses').map(r => String(r[0]));
  let pin; do { pin = String(Math.floor(100000 + Math.random() * 900000)); } while (used.indexOf(pin) >= 0);
  const base = String(setting_('Game URL') || GAME_URL).replace(/index\.html$/, '').replace(/\/*$/, '/');
  const link = base + '?pin=' + pin, board = base + 'leaderboard.html?pin=' + pin, s = sheetOf('ses'), n = s.getLastRow() + 1;
  s.getRange(n, 1).setNumberFormat('@');
  s.getRange(n, col('ses', 'Open'), 1, 3).insertCheckboxes();
  s.getRange(n, 1, 1, HEAD.ses.length).setValues([[pin, safe_(name || 'Session ' + pin), true, true, true, '', '', new Date(), link, board]]);
  return { pin: pin, link: link, board: board };
}

/* ---------- web app ---------- */
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'board') return json_(guard_(() => board_(p)));
  return json_({ ok: true, service: "Mercator's Quest" });
}

function doPost(e) {
  return json_(guard_(() => {
    const q = JSON.parse(e.postData.contents), f = { join: join_, resume: resume_, sync: sync_, evidence: evidence_, code: code_, board: board_, trainer: trainer_ }[q.action];
    if (!f) throw new Error('Unknown action.');
    return f(q);
  }));
}

/* Opens the trainer page of the game. The code is in the Settings tab. */
function trainer_(q) {
  const code = String(setting_(TRAINER)).trim().toLowerCase();
  if (!code) throw new Error('There is no trainer code yet. In the spreadsheet, choose Mercator\'s Quest > Recalculate totals, then look in Settings.');
  if (clean_(q.code, 40).toLowerCase() !== code) { Utilities.sleep(1000); throw new Error('That code is not correct. It is in the Settings tab of your spreadsheet.'); }
  return { ok: true };
}

function join_(q) {
  const ses = session_(q.pin), name = clean_(q.team, 40), players = (Array.isArray(q.members) ? q.members : []).slice(0, 6).map(x => clean_(x, 30)).filter(String);
  if (!name || !players.length) throw new Error('Add a team name and at least one player.');
  return lock_(() => {
    const L = rows_('team').filter(r => String(r[1]) === ses.pin);
    if (L.some(r => String(r[2]).toLowerCase() === name.toLowerCase())) throw new Error('That team name is taken in this session. Choose another, or use your team code.');
    if (L.length >= 40) throw new Error('This session is full.');
    const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', used = rows_('team').map(r => r[4]);
    let code; do { code = Array.from({ length: 5 }, () => abc[Math.floor(Math.random() * abc.length)]).join(''); } while (used.indexOf(code) >= 0);
    const id = 'T' + Utilities.getUuid().slice(0, 8), token = Utilities.getUuid(), now = new Date(), r = HEAD.team.map(() => '');
    const put = (k, v) => { r[col('team', k) - 1] = v; };
    put('Team ID', id); put('PIN', ses.pin); put('Team', safe_(name)); put('Players', safe_(players.join(', '))); put('Team code', code); put('Mission', 1);
    ['Total', 'Game points', 'Trainer points', 'Evidence', 'Accepted', 'Needs work', 'Minutes'].forEach(k => put(k, 0));
    put('Mercators', 1000); put('Joined', now); put('Last seen', now); put('Token', token);
    const s = sheetOf('team'), n = s.getLastRow() + 1;
    s.getRange(n, 1, 1, 5).setNumberFormat('@');
    s.getRange(n, 1, 1, r.length).setValues([r]);
    return { ok: true, id: id, token: token, code: code, team: name, air: ses.air };
  });
}

function resume_(q) {
  const ses = session_(q.pin), code = String(q.code || '').toUpperCase(), r = rows_('team').find(x => String(x[1]) === ses.pin && String(x[4]) === code);
  if (!r) throw new Error('No team with that code in this session.');
  return { ok: true, id: String(r[0]), token: r[col('team', 'Token') - 1], code: code, state: r[col('team', 'State') - 1] };
}

function code_(q) {
  const t = team_(q), ses = session_(t.row[1], true);
  return { ok: true, value: { S: ses.sdg, A: ses.airPin }[q.company] || '' };
}

function sync_(q) {
  return lock_(() => { const t = team_(q); saveProgress_(t, q); return { ok: true, rev: totals_(t.row[0], t) }; });
}

function evidence_(q) {
  const t0 = team_(q);
  if (!/^[a-z]{2,12}$/.test(q.key || '')) throw new Error('Unknown evidence.');
  const files = (Array.isArray(q.files) ? q.files : []).slice(0, 6), ids = files.map((f, i) => f.id ? String(f.id) : upload_(f, t0.row, q, i));
  return lock_(() => {
    const t = team_(q), s = sheetOf('ev'), L = rows_('ev'), i = L.findIndex(r => String(r[0]) === String(t.row[0]) && r[col('ev', 'Key') - 1] === q.key), old = i >= 0 ? L[i] : null;
    const mine = String(old ? old[col('ev', 'File IDs') - 1] : '').split(','), keep = ids.filter((x, k) => !files[k].id || mine.indexOf(x) >= 0);
    const g = k => old ? old[col('ev', k) - 1] : '';
    const total = q.total === '' || q.total == null || isNaN(q.total) ? '' : Number(q.total), again = old && g('Decision') === 'Needs work';
    const r = [t.row[0], new Date(), t.row[1], safe_(t.row[2]), clean_(q.code, 4), clean_(q.title, 60), safe_(clean_(q.by, 30)), safe_(clean_(q.summary, 4000)), safe_(clean_(q.msg, 4000)), safe_(clean_(q.ref, 60)), total, check_(q.key, total), '', !old || again ? 'To review' : g('Decision'), old ? g('Trainer points') : '', old ? safe_(g('Comment for the team')) : '', (Number(g('Times sent')) || 0) + 1, q.key, keep.join(',')];
    const n = old ? i + 2 : s.getLastRow() + 1;
    s.getRange(n, 1, 1, r.length).setValues([r]).setVerticalAlignment('top');
    s.getRange(n, col('ev', 'What they filled in'), 1, 2).setWrap(true);
    if (keep.length) {
      const text = keep.map((x, k) => 'Open file ' + (k + 1)).join('\n'), rich = SpreadsheetApp.newRichTextValue().setText(text);
      let p = 0; keep.forEach((x, k) => { const len = ('Open file ' + (k + 1)).length; rich.setLinkUrl(p, p + len, 'https://drive.google.com/file/d/' + x + '/view'); p += len + 1; });
      s.getRange(n, col('ev', 'Proof')).setRichTextValue(rich.build());
    }
    saveProgress_(t, q);
    return { ok: true, files: ids, rev: totals_(t.row[0], t) };
  });
}

/* Public data for the leaderboard: team names and points only, never player names. */
function board_(q) {
  const pin = String(q.pin || ''), cache = CacheService.getScriptCache(), hit = cache.get('b' + pin);
  if (hit) return JSON.parse(hit);
  const ses = session_(pin, true), c = k => col('team', k) - 1;
  const out = { ok: true, session: ses.name, open: ses.open, points: ses.points, missions: 11, review: reviewPoints_(), teams: rows_('team').filter(r => String(r[1]) === ses.pin).map(r => ({ id: String(r[0]), team: String(r[2]), step: Number(r[c('Mission')]) || 1, score: ses.points ? Number(r[c('Total')]) || 0 : null, m: Number(r[c('Mercators')]) || 0, ev: Number(r[c('Evidence')]) || 0, ok: Number(r[c('Accepted')]) || 0, no: Number(r[c('Needs work')]) || 0, min: Number(r[c('Minutes')]) || 0 })) };
  cache.put('b' + pin, JSON.stringify(out), 5);
  return out;
}

/* ---------- helpers ---------- */
function saveProgress_(t, q) {
  const s = sheetOf('team'), r = t.row, put = (k, v) => { r[col('team', k) - 1] = v; };
  const num = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));
  put('Mission', num(q.step, 1, 11)); put('Game points', num(q.score, 0, 1000)); put('Mercators', num(q.m, 0, 5000)); put('Minutes', num(q.sec / 60, 0, 9999)); put('Last seen', new Date()); put('Reflection', safe_(clean_(q.refl, 2000)));
  (Array.isArray(q.parts) ? q.parts : []).slice(0, PARTS.length).forEach((v, i) => put(PARTS[i], num(v, 0, 200)));
  const st = String(q.state || ''); if (st.charAt(0) === '{' && st.length < 49000) put('State', st);
}

/* Adds the review points and the trainer code to a spreadsheet that does not have them yet. */
function reviewSettings_() {
  const s = sheetOf('set'), have = rows_('set').map(r => r[0]);
  Object.keys(REVIEW).forEach(d => { if (have.indexOf(REVIEW[d][0]) < 0) s.getRange(s.getLastRow() + 1, 1, 1, 3).setValues([[REVIEW[d][0], REVIEW[d][1], 'Added to the total for each piece of evidence marked ' + d + '. Use 0 to switch it off.']]); });
  if (have.indexOf(TRAINER) < 0) {
    const n = s.getLastRow() + 1, abc = 'abcdefghjkmnpqrstuvwxyz23456789';
    s.getRange(n, 2).setNumberFormat('@');
    s.getRange(n, 1, 1, 3).setValues([[TRAINER, Array.from({ length: 8 }, () => abc[Math.floor(Math.random() * abc.length)]).join(''), 'Opens Trainer access on the game page. Change it whenever you like. Do not give it to students.']]);
  }
}
function reviewPoints_() {
  const out = {};
  Object.keys(REVIEW).forEach(d => { const v = setting_(REVIEW[d][0]); out[d] = v === '' || isNaN(v) ? REVIEW[d][1] : Number(v); });
  return out;
}

/* Adds up the review of one team, writes its row and returns the feedback for the students. */
function totals_(id, t) {
  const c = k => col('ev', k) - 1, L = rows_('ev').filter(r => String(r[0]) === String(id)), rev = {}, worth = reviewPoints_();
  let pts = 0, ok = 0, no = 0;
  L.forEach(r => { const d = r[c('Decision')], p = (Number(r[c('Trainer points')]) || 0) + (worth[d] || 0); pts += p; if (d === 'Accepted') ok++; if (d === 'Needs work') no++; rev[r[c('Key')]] = { d: d, c: String(r[c('Comment for the team')] || ''), p: p }; });
  const s = sheetOf('team'), put = (k, v) => { t.row[col('team', k) - 1] = v; };
  put('Trainer points', pts); put('Evidence', L.length); put('Accepted', ok); put('Needs work', no); put('Total', (Number(t.row[col('team', 'Game points') - 1]) || 0) + pts);
  t.row[2] = safe_(t.row[2]); t.row[3] = safe_(t.row[3]); t.row[col('team', 'Reflection') - 1] = safe_(t.row[col('team', 'Reflection') - 1]);
  s.getRange(t.n, 1, 1, t.row.length).setValues([t.row]);
  return rev;
}

/* Runs by itself when the trainer edits the Evidence tab. */
function onEdit(e) {
  const s = e.range.getSheet(); if (s.getName() !== TAB.ev || e.range.getLastRow() < 2) return;
  const a = Math.max(2, e.range.getRow()), ids = {};
  s.getRange(a, 1, e.range.getLastRow() - a + 1, 1).getValues().forEach(r => { if (r[0]) ids[r[0]] = 1; });
  recalc_(Object.keys(ids));
}
function recalcAll() { reviewSettings_(); recalc_(rows_('team').map(r => String(r[0]))); }
function recalc_(ids) { lock_(() => rows_('team').forEach((r, i) => { if (ids.indexOf(String(r[0])) >= 0) totals_(r[0], { row: r, n: i + 2 }); })); }

function check_(key, total) {
  const n = { sea: 'SDG Lines reference €', air: 'SDG Airlines reference €', road: 'Play Haulier reference €' }[key], ref = n && Number(setting_(n));
  if (!ref || total === '') return '';
  return Math.abs(total - ref) <= 1 ? 'Matches the reference' : 'Different: reference is ' + ref;
}

function upload_(f, row, q, i) {
  const m = /^data:(image\/jpeg|image\/png|application\/pdf);base64,(.+)$/.exec(String(f.data || ''));
  if (!m) throw new Error('Only images and PDF files are accepted.');
  if (m[2].length > 7e6) throw new Error('That file is too large.');
  const root = DriveApp.getFolderById(String(setting_('Evidence folder ID'))), dir = sub_(sub_(root, 'Session ' + row[1]), String(row[2]) + ' (' + row[0] + ')');
  const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'application/pdf': '.pdf' }[m[1]];
  return dir.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], clean_(q.code, 4) + ' ' + clean_(q.title, 60) + ' ' + (i + 1) + ext)).getId();
}
function sub_(p, name) { const it = p.getFoldersByName(name); return it.hasNext() ? it.next() : p.createFolder(name); }

function session_(pin, any) {
  const r = rows_('ses').find(x => String(x[0]) === String(pin || '')); if (!r) throw new Error('That PIN does not exist. Check it with your trainer.');
  const c = k => r[col('ses', k) - 1], open = c('Open') === true; if (!any && !open) throw new Error('This session is closed.');
  return { pin: String(r[0]), name: String(c('Session')), open: open, points: c('Show points') === true, air: c('Include air quotation') === true, sdg: String(c('SDG Lines course code') || ''), airPin: String(c('SDG Airlines PIN') || '') };
}
function team_(q) {
  const L = rows_('team'), i = L.findIndex(r => String(r[0]) === String(q.id)); if (i < 0 || !q.token || L[i][col('team', 'Token') - 1] !== q.token) throw new Error('This team is not registered. Ask your trainer.');
  return { row: L[i], n: i + 2 };
}
function rows_(k) { const s = sheetOf(k), n = s.getLastRow(); return n < 2 ? [] : s.getRange(2, 1, n - 1, HEAD[k].length).getValues(); }
function setting_(name) { const r = rows_('set').find(x => x[0] === name); return r ? r[1] : ''; }
function clean_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0009\u000B-\u001F]/g, ' ').trim().slice(0, n); }
function safe_(v) { v = String(v == null ? '' : v); return /^[=+\-@]/.test(v) ? "'" + v : v; }
function lock_(f) { const l = LockService.getScriptLock(); l.waitLock(25000); try { const r = f(); SpreadsheetApp.flush(); return r; } finally { l.releaseLock(); } }
function guard_(f) { try { return f(); } catch (e) { return { ok: false, error: String((e && e.message) || e) }; } }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
