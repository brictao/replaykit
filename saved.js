'use strict';
const staticSite=location.protocol.startsWith('http')&&location.origin!=='http://127.0.0.1:41739';
if(staticSite){
 $('#lookup').hidden=$('.helper').hidden=true;$('#saved').hidden=false;
 $('#automatic').textContent='Steam reports';
 const steps=all('#instructions li');
 steps[0].textContent='Open a public Steam Replay in English for each year you want.';
 steps[1].textContent='Save each page with Ctrl+S or ⌘S as HTML only. Choose those files together here.';
 steps[2].textContent='Choose your years, theme and language. Download the PNG or copy the caption.';
}
// 仅以字符串解析保存的网页，不插入 DOM，不执行其中的脚本。
async function savedReports(files){
 if(files.length>5)return {error:'files'};
 const {parseReport}=await import('./server.mjs');
 const reports=[];let account;
 for(const file of files){
  if(file.size>8388608||!file.name.match(/\.html?$/i))return {error:'files'};
  const html=await file.text();
  const marker=html.replaceAll('\\"','"').match(/privacy_state":3,"stats":\{"account_id":(\d{1,10}),"year":(202[2-6])/);
  if(!marker)return {error:'files'};
  const [,user,year]=marker;
  if((account&&user!==account)||reports.some(r=>r.year===+year))return {error:'mixed'};
  account=user;
  const report=parseReport(html,+year,String(BigInt(user)+76561197960265728n));
  if(report.status!=='ok')return {error:'files'};
  reports.push(report);
 }
 return {reports:reports.sort((a,b)=>a.year-b.year)};
}
async function savedArt(rows,cache){
 const queue=[...new Map(rows.flatMap(r=>r.ranking).filter(g=>g.appid&&!cache.has(g.appid)).map(g=>[g.appid,g])).values()];
 const signal=AbortSignal.timeout(12000);
 async function worker(){
  while(queue.length&&!signal.aborted){
   const g=queue.shift();
   for(const path of new Set([g.portrait,'library_600x900.jpg',g.asset,'header.jpg'])){
    if(!path||signal.aborted)continue;
    try{
     const res=await fetch(`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${g.appid}/${path}`,{credentials:'omit',referrerPolicy:'no-referrer',signal,redirect:'error'});
     if(!res.ok)continue;
     const blob=await res.blob();if(blob.size>1500000||!/^image\/(png|jpeg|webp)$/.test(blob.type))continue;
     const image=await createImageBitmap(blob);cache.set(g.appid,image);break;
    }catch{}
   }
  }
 }
 await Promise.all(Array.from({length:4},worker));
}
