const { isAuthed } = require('./_auth');
module.exports = (req,res)=>{
  if(!isAuthed(req)){ res.status(401).json({error:'Login required'}); return; }
  const id = process.env.DFR_SHEET_ID || '1UGugTaImKDevWtaBWzRA1yFHG4j7n6l2e3VFEU9pHy0';
  res.writeHead(302,{Location:`https://docs.google.com/spreadsheets/d/${id}/edit`});
  res.end();
};
