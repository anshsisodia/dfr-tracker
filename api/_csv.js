function parseCSV(text){
  const rows=[]; let row=[], cur='', inQ=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(inQ){
      if(c==='"'){ if(text[i+1]==='"'){cur+='"';i++;} else inQ=false; }
      else cur+=c;
    } else {
      if(c==='"') inQ=true;
      else if(c===','){ row.push(cur); cur=''; }
      else if(c==='\n'){ row.push(cur); rows.push(row); row=[]; cur=''; }
      else if(c!=='\r') cur+=c;
    }
  }
  if(cur!==''||row.length){ row.push(cur); rows.push(row); }
  return rows;
}
const COLS=['date','topic','contentType','role','pages','action','facebook','twitter','youtube'];
function rowsToEntries(rows){
  if(!rows.length) return [];
  const start = /date/i.test(rows[0][0]||'') ? 1 : 0;
  const seen=new Set(), out=[];
  for(let i=start;i<rows.length;i++){
    const r=rows[i];
    if(!r || r.every(c=>!String(c||'').trim())) continue;
    const e={};
    COLS.forEach((k,idx)=>{ e[k]=String(r[idx]||'').trim(); });
    if(!e.topic && !e.date) continue;
    const key=COLS.map(k=>e[k].toLowerCase()).join('|');
    if(seen.has(key)) continue;
    seen.add(key); out.push(e);
  }
  return out;
}
module.exports={parseCSV, rowsToEntries, COLS};
