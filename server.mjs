// 浏览器仅复用文本解析器。Node.js 依赖只在本机服务启动时加载。
const isNode=typeof process!=='undefined'&&process.release?.name==='node'&&typeof WebSocketPair==='undefined';
const readFile=async url=>(await import('node:fs/promises')).readFile(url);
const port=41739, host=`127.0.0.1:${port}`, origin=`http://${host}`;
const years=[2022,2023,2024,2025,2026];
const assets=new Map([['/','text/html'],['/index.html','text/html'],['/i18n.js','text/javascript'],['/saved.js','text/javascript'],['/generator.js','text/javascript'],['/stories.js','text/javascript'],['/dna-copy.js','text/javascript'],['/story-copy.js','text/javascript'],['/insights.js','text/javascript'],['/generator.css','text/css'],
 ['/favicon.svg','image/svg+xml'],['/replaykit-icon.png','image/png']]);
const id64=s=>/^76561\d{12}$/.test(s)&&BigInt(s)>76561197960265728n&&BigInt(s)<=76561202255233023n;
export function parseInput(s){
 if(typeof s!=='string'||s.length>400)return null;
 s=s.trim();if(id64(s))return {id:s};
 if(!/^(?:https?:\/\/)?(?:store\.steampowered\.com|steamcommunity\.com)\//i.test(s))return null;
 let u;try{u=new URL(/^https?:/i.test(s)?s:'https://'+s)}catch{return null}
 const p=u.pathname.replace(/\/+$/,'');
 if(u.hostname==='steamcommunity.com'){
  const vanity=p.match(/^\/id\/([a-zA-Z0-9_-]{1,64})$/);if(vanity)return {vanity:vanity[1]};
  const id=p.match(/^\/profiles\/(\d{17})$/)?.[1];return id64(id)?{id}:null;
 }
 const id=p.match(/^\/replay\/(\d{17})(?:\/20\d\d)?$/)?.[1];return id64(id)?{id}:null;
}
// 只读取固定域名的公开页面。登录跳转不跟随，响应内容不落盘。
export async function page(url){
 const r=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(8000),headers:{'accept-language':'en-US,en;q=0.9','user-agent':'ReplayKit/2.1 (+https://github.com/brictao/replaykit)'}});
 if(!r.ok){await r.body?.cancel();const login=/^(?:https:\/\/store\.steampowered\.com)?\/login[/?]/.test(r.headers.get('location')||'');return {status:login||r.status===404?'unavailable':r.status===429?'limited':'network'}}
 const chunks=[];let size=0;
 for await(const chunk of r.body){size+=chunk.length;if(size>8*1024*1024)throw Error('size');chunks.push(chunk)}
 return {html:Buffer.concat(chunks).toString('utf8')};
}
function decode(s){return s.replace(/&(amp|apos|quot|lt|gt|nbsp|#x[\da-f]+|#\d+);/gi,(raw,key)=>{if(key[0]!=='#')return ({amp:'&',apos:"'",quot:'"',lt:'<',gt:'>',nbsp:' '})[key]??raw;const v=Number(key.slice(1).replace(/^x/i,'0x'));return v<=1114111?String.fromCodePoint(v):''})}
export function parseReport(html,year,id){
 const unavailable={year,status:'unavailable'},unknown={year,status:'unsupported'};
 const embedded=html.match(/privacy_state\\?":(\d+),\\?"stats\\?":\{\\?"account_id\\?":(\d+),\\?"year\\?":(\d+)/);
 if(embedded){if(embedded[1]!=='3')return unavailable;if(Number(embedded[3])!==year||BigInt(embedded[2])+76561197960265728n!==BigInt(id))return unknown}
 const text=html.replace(/<!--.*?-->/gs,'').replace(/<(script|style)\b[^>]*>.*?<\/\1>/gis,'').replace(/<[^>]+>/g,'\n').split('\n').map(x=>decode(x).trim().replace(/\s+/g,' ')).filter(Boolean);
 const at=text.findIndex((s,i)=>/^Games? Played$/i.test(s)&&/^[\d,]+$/.test(text[i-1]));
 if(at<0)return text.some(s=>/this (?:steam )?replay is private|not available to you/i.test(s))?unavailable:unknown;
 const title=text.slice(Math.max(0,at-15),at).join(' ');
 if(!new RegExp(`(?:STEAM REPLAY|STEAM YEAR IN REVIEW|YOUR YEAR IN REVIEW) ${year}\\b`,'i').test(title)&&!embedded)return unknown;
 const fields=text.slice(at-1,at+65);
 function number(label){let i=fields.findIndex(s=>label.test(s));const raw=fields[i-1];return /^[\d,]+$/.test(raw)?Number(raw.replaceAll(',','')):null}
 const games=number(/^Games? Played$/i);if(!Number.isSafeInteger(games))return unknown;
 // 仅看年度摘要，避免把社区对比或后续月份的游戏当作年度排名。
 const ranking=[];
 // 仅使用紧邻游戏标题的图片路径确认应用编号，不根据名称搜索。
 const identifiers=new Map();
 const markup=html.replace(/<script\b[^>]*>.*?<\/script>/gis,'');
 for(const m of markup.matchAll(/\/steam\/apps\/(\d{1,10})\/(?:[\da-f]+\/)?library_hero[^\s<>"()]{0,240}\)[^<>]{0,100}><\/div>\s*<div\b[^>]*>([^<]{1,400})<\/div>/gi)){
  const title=decode(m[2]).trim().replace(/\s+/g,' ');
  identifiers.set(title,identifiers.has(title)&&identifiers.get(title)!==m[1]?null:m[1]);
 }
 const capsules=new Map(),portraits=new Map();
 for(const m of markup.matchAll(/\/steam\/apps\/(\d{1,10})\/((?:[\da-f]+\/)?(?:capsule_616x353|header)\.(?:jpg|png|webp))\b/gi))capsules.set(m[1],m[2]);
 // 同一应用条目中的名称和竖图路径可以补足没有 library_hero 的报告。
 const catalog=html.replaceAll('\\"','"').replaceAll('\\/','/');
 for(const match of catalog.matchAll(/"info"\s*:\s*\{\s*"item_type"\s*:\s*0\s*,\s*"id"\s*:\s*(\d{1,10})\b/g)){
  const id=match[1],part=catalog.slice(match.index,match.index+12000).split(/,\s*"info"\s*:\s*\{|\],\s*\[\d+,\s*\{\s*"appid"/)[0];
  if(!part.includes(`"appid":${id},`))continue;
  const title=part.match(/"name"\s*:\s*"([^"\\]{1,160})"/)?.[1]?.trim().replace(/\s+/g,' ');
  if(title&&!identifiers.has(title))identifiers.set(title,id);
  const path=part.match(/"library_capsule"\s*:\s*"((?:[a-f0-9]{16,64}\/)?library_(?:600x900|capsule)\.(?:jpg|png|webp))"/i)?.[1];
  if(path)portraits.set(id,path);
 }
 for(let j=2;j<fields.length&&ranking.length<3;j++){
  if(/^How .* Compares$|^Steam Median\b|^Here.s how .*stacks up/i.test(fields[j]))break;
  if(!/^of Play ?Time$/i.test(fields[j]))continue;
  const share=fields[j-1],name=fields[j-2].slice(0,160);
  if(!/^<?\s*\d+(?:\.\d+)?%$/.test(share)||parseFloat(share.replace('<',''))>100)continue;
  const sessions=/^Sessions? Played$/i.test(fields[j+2])&&/^[\d,]+$/.test(fields[j+1])?Number(fields[j+1].replaceAll(',','')):null;
  const appid=identifiers.has(name)?identifiers.get(name):(/^雀魂麻[将將](?:\s*[（(]MahjongSoul[）)])?$/i.test(name)?'1329410':undefined);
  ranking.push({name,share,sessions,appid,portrait:portraits.get(appid),asset:capsules.get(appid)});
 }
 const first=ranking[0];
 const timing=embedded?yearlyPlaytime(catalog,year,embedded[2],ranking):null;
 return {year,status:'ok',games,seconds:timing?.seconds??null,peak:timing?.peak??null,achievements:number(/^Achievements? Unlocked$/i),newGames:number(/^New Games?$/i),rare:number(/^Rare Achievements?$/i),ranking,top:first?.name??null,share:first?.share??null};
}
// 只汇总月度 stats 的原始秒数，不能再叠加 relative_game_stats 中的重复记录。
function yearlyPlaytime(source,year,account,ranking){
 const marker=`"account_id":${account},"year":${year},"playtime_stats":`;
 const at=source.indexOf(marker);if(at<0)return null;
 const start=at+marker.length;
 if(source[start]!=='{')return null;
 let depth=0,quoted=false,stats;
 for(let i=start;i<source.length;i++){
  const c=source[i];
  if(quoted&&c==='\\'){i++;continue}
  if(c==='"')quoted=!quoted;
  if(quoted)continue;
  if(c==='{')depth++;
  if(c==='}'&&--depth===0){try{stats=JSON.parse(source.slice(start,i+1))}catch{return null}break}
 }
 if(!Array.isArray(stats?.months)||!stats.months.length||stats.months.length>12)return null;
 const valid=v=>Number.isSafeInteger(v)&&v>=0;
 const months=new Set(),totals=new Map();let seconds=0,count=0;
 for(const m of stats.months){
  const date=new Date(m?.rtime_month*1000),month=date.getUTCMonth();
  if(date.getUTCFullYear()!==year||months.has(month)||!valid(m.stats?.total_playtime_seconds)||!valid(m.stats?.total_sessions))return null;
  // 月度总秒数独立于可能缺项的游戏明细。
  months.add(month);seconds+=m.stats.total_playtime_seconds;count+=m.stats.total_sessions;
  if(!Array.isArray(m.appid))continue;
  const ids=new Set();
  for(const g of m.appid){
   if(!valid(g?.appid))continue;
   const t=g.stats,entry=totals.get(g.appid)??{seconds:0,count:0,invalid:false};
   totals.set(g.appid,entry);
   if(ids.has(g.appid)||!valid(t?.total_playtime_seconds)||!valid(t?.total_sessions)||t.total_playtime_seconds>m.stats.total_playtime_seconds||t.total_sessions>m.stats.total_sessions){entry.invalid=true;continue}
   ids.add(g.appid);entry.seconds+=t.total_playtime_seconds;entry.count+=t.total_sessions;
  }
 }
 if(!valid(seconds)||!seconds||!valid(count)||count!==stats.total_stats?.total_sessions)return null;
 // 月度秒数和场次都能对上，才把整个月归给一款游戏。
 const best=stats.months.reduce((a,b)=>a.stats.total_playtime_seconds>=b.stats.total_playtime_seconds?a:b);
 const peak={month:new Date(best.rtime_month*1000).getUTCMonth()+1,seconds:best.stats.total_playtime_seconds};
 const only=best.appid?.length===1?best.appid[0]:null;
 if(valid(only?.appid)&&only.stats?.total_playtime_seconds===peak.seconds&&only.stats.total_sessions===best.stats.total_sessions)peak.appid=String(only.appid);
 if(!Array.isArray(stats.games))return {seconds,peak};
 for(const game of ranking){
  const id=Number(game.appid),entry=totals.get(id),annual=stats.games.find(g=>g?.appid===id)?.stats;
  const pct=annual?.total_playtime_percentagex100;
  if(!valid(pct)||pct>10000)continue;
  game.percent=pct/100;
  if(entry&&!entry.invalid&&entry.seconds>0&&entry.seconds<=seconds&&entry.count===annual.total_sessions&&Math.abs(10000*entry.seconds/seconds-pct)<=1){
   game.seconds=entry.seconds;
  }else if(pct>0){
   // 只用年度万分比估算，和实测秒数分开存放。
   game.estimatedSeconds=seconds*pct/10000;
  }
 }
 return {seconds,peak};
}
// 由本地服务在内存中获取缩略图。地址由已校验的编号和哈希构造，不接受任意外部 URL。
async function picture(url,signal){
 try{
  const response=await fetch(url,{signal:AbortSignal.any([signal,AbortSignal.timeout(3800)]),redirect:'error'});
  const type=response.headers.get('content-type')?.split(';')[0];
  if(!response.ok||!['image/jpeg','image/png','image/webp'].includes(type)){await response.body?.cancel();return null}
  let length=0;const chunks=[];
  for await(const chunk of response.body){length+=chunk.length;if(length>850000)return null;chunks.push(chunk)}
  return `data:${type};base64,${Buffer.concat(chunks).toString('base64')}`;
 }catch{return null}
}
export async function publicPlayer(xml,id,clientFetch=false){
 const player={};
 if(xml.includes(`<steamID64>${id}</steamID64>`)){
  const field=key=>{const str=xml.match(new RegExp(`<${key}>([\\s\\S]*?)</${key}>`))?.[1]||'';return str.startsWith('<![CDATA[')?str.slice(9,-3):decode(str)};
  player.name=field('steamID').trim().replace(/[\u0000-\u001f‪-‮⁦-⁩]/g,'').slice(0,80);
  const hash=field('avatarFull').match(/^https:\/\/avatars(?:\.[a-z0-9-]+)?\.steamstatic\.com\/(?:[\da-f]{2}\/)?([\da-f]{40})_full\.jpg$/i)?.[1];
  if(hash&&clientFetch)player.avatarHash=hash;
  else if(hash)player.avatar=await picture(`https://avatars.fastly.steamstatic.com/${hash}_full.jpg`,AbortSignal.timeout(3800));
 }
 return player;
}
async function artwork(reports,profilePage,id){
 const covers={},jobs=[];
 const profile=await profilePage;
 const playerTask=publicPlayer(profile?.html||'',id);
 const signal=AbortSignal.timeout(12000);
 const artById=new Map();
 for(const game of reports.flatMap(r=>r.ranking||[])){
  const {appid,portrait,asset}=game;delete game.portrait;delete game.asset;
  if(!appid)continue;
  const art=artById.get(appid)||{};
  art.portrait??=portrait;art.asset??=asset;artById.set(appid,art);
 }
 // 先让每款游戏尝试一次，再重试队尾的备用图片。
 for(const [appid,{portrait,asset}] of artById){
  const root=`https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/`;
  const candidates=[...new Set([portrait,'library_600x900.jpg',asset,'header.jpg'].filter(Boolean))];
  async function next(){
   const image=await picture(root+candidates.shift(),signal);
   if(image)covers[appid]=image;
   else if(candidates.length&&!signal.aborted)jobs.push(next);
  }
  jobs.push(next);
 }
 await Promise.all(Array.from({length:4},async()=>{while(jobs.length&&!signal.aborted)await jobs.shift()()}));
 return {player:await playerTask,covers};
}
export async function lookup(input){
 const key=parseInput(input);if(!key)return {error:'invalid'};
 let {id}=key;
 const profilePage=page(`https://steamcommunity.com/${id?'profiles/'+id:'id/'+key.vanity}/?xml=1`).catch(()=>({status:'network'}));
 if(!id){const r=await profilePage;if(r.status)return {error:r.status};id=r.html.match(/<steamID64>\s*(\d{17})\s*<\/steamID64>/)?.[1];if(!id64(id))return {error:'profile'}}
 const queue=[...years].reverse(),reports=[];let stop=false;
 async function worker(){while(queue.length){const year=queue.shift();if(stop){reports.push({year,status:'limited'});continue}
  try{const r=await page(`https://store.steampowered.com/replay/${id}/${year}?l=english`);if(r.status==='limited')stop=true;reports.push(r.status?{year,status:r.status}:parseReport(r.html,year,id))}catch{reports.push({year,status:'network'})}
 }}
 await Promise.all([worker(),worker()]);reports.sort((a,b)=>a.year-b.year);
 if(!reports.some(r=>r.status==='ok'))return {reports};
 return {reports,...await artwork(reports,profilePage,id)};
}
let running=false;
async function handle(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');
 const json=(data,code=200)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(data))};
 if(req.headers.host!==host)return json({},403);
 if(req.method==='GET')req.url=req.url.split('?')[0];
 if(req.method==='GET'&&assets.has(req.url)){
  const data=await readFile(new URL(req.url==='/'?'index.html':req.url.slice(1),import.meta.url));
  const type=assets.get(req.url);
  res.writeHead(200,{'Content-Type':type.startsWith('text/')?type+'; charset=utf-8':type});return res.end(data)
 }
 if(req.method!=='POST'||req.url!=='/api/replays')return json({},404);
 if(req.headers.origin!==origin||req.headers['content-type']!=='application/json')return json({},403);
 if(running)return json({error:'busy'},429);
 let raw='';req.setEncoding('utf8');for await(const part of req){raw+=part;if(raw.length>2048)return json({error:'invalid'},400)}
 let input;try{input=JSON.parse(raw).source}catch{return json({error:'invalid'},400)}
 if(running)return json({error:'busy'},429);running=true;
 try{json(await lookup(input))}catch{json({error:'network'},502)}finally{running=false}
}
if(isNode&&process.argv[1]&&import.meta.url===(await import('node:url')).pathToFileURL(process.argv[1]).href){
 const http=await import('node:http'),{execFile}=await import('node:child_process');
 const server=http.createServer((req,res)=>handle(req,res).catch(()=>res.destroy()));
 server.on('error',e=>{console.error(e.code==='EADDRINUSE'?`端口已占用。如果已启动 ReplayKit，请打开 ${origin}/`:'启动失败：'+e.message);process.exitCode=1});
 server.listen(port,'127.0.0.1',()=>{console.log(`ReplayKit 本机地址：${origin}/  按 Control+C 停止。`);if(process.argv.includes('--open'))execFile('/usr/bin/open',[origin+'/'])});
}
