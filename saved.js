'use strict';
const staticSite=location.protocol.startsWith('http')&&location.origin!=='http://127.0.0.1:41739';
$('#fileFallback').hidden=!staticSite;
const cloudApi='https://replaykit-steam-api.brictao.workers.dev/api/replays';
async function cloudReports(raw){
 const {parseInput}=await import('./server.mjs');
 const key=parseInput(raw);if(!key)return {error:'invalid'};
 // 只发送已校验的数字 ID 或自定义主页名，不传链接中的其他参数。
 async function query(source,year){
  try{
   const res=await fetch(cloudApi,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',body:JSON.stringify({source,year}),signal:AbortSignal.timeout(16000)});
   if(res.status===429)return {error:'limited'};
   if(!res.ok)return {error:'network'};
   return await res.json();
  }catch{return {error:'network'}}
 }
 const profile=query(key.id||'steamcommunity.com/id/'+key.vanity);
 const id=key.id||(await profile).id;
 if(!id)return await profile;
 const reports=[],queue=[2026,2025,2024,2023,2022];let limited=false;
 async function load(){
  while(queue.length){
   const year=queue.shift();
   const r=limited?{error:'limited'}:await query(id,year);
   if(r.error==='limited'||r.status==='limited')limited=true;
   reports.push(r.year===year&&r.status?r:{year,status:r.error||'network'});
  }
 }
 await Promise.all([load(),load()]);
 if(limited&&!reports.some(r=>r.status==='ok'))return {error:'limited'};
 return {reports:reports.sort((a,b)=>a.year-b.year),player:(await profile).player};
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
 const queue=[...new Map(rows.flatMap(r=>r.ranking||[]).filter(g=>g.appid&&!cache.has(g.appid)).map(g=>[g.appid,g])).values()];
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
