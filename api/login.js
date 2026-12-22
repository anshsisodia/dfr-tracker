const { makeCookie, timingSafeEqualStr } = require('./_auth');
const attempts = new Map(); // ip -> {count, reset}
function rateLimited(ip){
  const now = Date.now();
  const rec = attempts.get(ip);
  if(!rec || rec.reset < now){ attempts.set(ip,{count:1,reset:now+10*60*1000}); return false; }
  rec.count++;
  return rec.count > 10;
}
module.exports = async (req,res)=>{
  if(req.method!=='POST'){ res.status(405).json({error:'Method not allowed'}); return; }
  const ip = (req.headers['x-forwarded-for']||'').split(',')[0].trim() || 'unknown';
  if(rateLimited(ip)){ res.status(429).json({error:'Bahut zyada try. 10 minute baad phir try karo.'}); return; }
  let body = req.body;
  if(typeof body==='string'){ try{ body=JSON.parse(body); }catch(e){ body={}; } }
  const password = (body && body.password) || '';
  const expected = process.env.DFR_PASSWORD || '';
  if(!expected || !process.env.DFR_SECRET){ res.status(500).json({error:'Server setup adhura hai (env vars).'}); return; }
  if(!timingSafeEqualStr(password, expected)){ res.status(401).json({error:'Password galat hai.'}); return; }
  attempts.delete(ip);
  res.setHeader('Set-Cookie', makeCookie());
  res.status(200).json({ok:true});
};
