const crypto = require('crypto');
const COOKIE = 'dfr_session';
function secret(){ return process.env.DFR_SECRET || ''; }
function sign(payload){ return crypto.createHmac('sha256', secret()).update(payload).digest('hex'); }
function makeCookie(){
  const exp = Date.now() + 30*24*60*60*1000;
  const payload = 'ok.' + exp;
  return `${COOKIE}=${payload}.${sign(payload)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${30*24*60*60}`;
}
function isAuthed(req){
  if(!secret()) return false;
  const raw = (req.headers && req.headers.cookie) || '';
  const m = raw.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='));
  if(!m) return false;
  const val = m.slice(COOKIE.length+1);
  const parts = val.split('.');
  if(parts.length!==3) return false;
  const payload = parts[0]+'.'+parts[1];
  if(Number(parts[1]) < Date.now()) return false;
  const expected = sign(payload);
  const a = Buffer.from(expected), b = Buffer.from(parts[2]);
  return a.length===b.length && crypto.timingSafeEqual(a,b);
}
function timingSafeEqualStr(a,b){
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha,hb);
}
module.exports = { makeCookie, isAuthed, timingSafeEqualStr, COOKIE };
