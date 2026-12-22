const { isAuthed } = require('./_auth');
const { parseCSV, rowsToEntries } = require('./_csv');
// Sheet ID server-side only (env override possible). Never sent to client.
const SHEET_ID = process.env.DFR_SHEET_ID || '1UGugTaImKDevWtaBWzRA1yFHG4j7n6l2e3VFEU9pHy0';
module.exports = async (req,res)=>{
  if(!isAuthed(req)){ res.status(401).json({error:'Login karo pehle.'}); return; }
  if(req.method==='GET'){
    try{
      const url=`https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=Sheet1&_=${Date.now()}`;
      const r=await fetch(url,{headers:{'Cache-Control':'no-cache'}});
      if(!r.ok) throw new Error('sheet fetch '+r.status);
      const text=await r.text();
      const entries=rowsToEntries(parseCSV(text));
      res.setHeader('Cache-Control','no-store');
      res.status(200).json({entries, sheetWrite: !!(process.env.APPS_SCRIPT_URL && process.env.APPS_SCRIPT_SECRET), asOf:new Date().toISOString()});
    }catch(e){ res.status(502).json({error:'Sheet se data nahi aaya. Sheet sharing check karo.'}); }
    return;
  }
  if(req.method==='POST'){
    const url=process.env.APPS_SCRIPT_URL, secret=process.env.APPS_SCRIPT_SECRET;
    if(!url || !secret){ res.status(501).json({error:'Sheet write abhi connected nahi hai.'}); return; }
    let body=req.body;
    if(typeof body==='string'){ try{body=JSON.parse(body);}catch(e){body={};} }
    const e=(body&&body.entry)||{};
    const row=[e.date,e.topic,e.contentType,e.role,e.pages,e.action,e.facebook,e.twitter,e.youtube].map(v=>String(v||'').trim());
    if(!row[1]){ res.status(400).json({error:'Topic zaroori hai.'}); return; }
    try{
      const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret,row})});
      const t=await r.text();
      if(!r.ok || !/ok/i.test(t)) throw new Error('apps script failed');
      res.status(200).json({ok:true});
    }catch(err){ res.status(502).json({error:'Sheet me entry nahi gayi.'}); }
    return;
  }
  res.status(405).json({error:'Method not allowed'});
};
