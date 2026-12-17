import {page,parseInput,parseReport,publicPlayer} from './server.mjs';
const site='https://brictao.github.io';
const headers={
 'Access-Control-Allow-Origin':site,'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'3600',
 'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'
};
const reply=(data,status=200)=>Response.json(data,{status,headers});
async function readInput(req){
 if(!req.body||Number(req.headers.get('Content-Length'))>2048)return null;
 const decoder=new TextDecoder();let size=0,value='';
 for await(const chunk of req.body){
  if((size+=chunk.byteLength)>2048)return null;
  value+=decoder.decode(chunk,{stream:true});
 }
 return JSON.parse(value+decoder.decode());
}
export default {
 async fetch(req,env){
  const url=new URL(req.url);
  if(url.pathname!=='/api/replays'||url.search)return new Response(null,{status:404});
  if(req.headers.get('Origin')!==site)return new Response(null,{status:403});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return reply({error:'invalid'},405);
  if(req.headers.get('Content-Type')!=='application/json')return reply({error:'invalid'},415);
  let input;try{input=await readInput(req)}catch{}
  const key=parseInput(input?.source),year=input?.year;
  if(!key||year!==undefined&&(!key.id||!Number.isInteger(year)||year<2022||year>2026))return reply({error:'invalid'},400);
  try{
   const {success}=await env.LOOKUPS.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'});
   if(!success)return reply({error:'limited'},429);
   // 固定上游地址，不转发浏览器的 Cookie、请求头或查询参数。
   if(year===undefined){
    const path=key.id?'profiles/'+key.id:'id/'+key.vanity;
    const r=await page(`https://steamcommunity.com/${path}/?xml=1`);
    if(r.status)return reply({error:r.status});
    const id=r.html.match(/<steamID64>\s*(\d{17})\s*<\/steamID64>/)?.[1];
    if(!parseInput(id)||key.id&&id!==key.id)return reply({error:'profile'});
    return reply({id,player:await publicPlayer(r.html,id,true)});
   }
   const r=await page(`https://store.steampowered.com/replay/${key.id}/${year}?l=english`);
   if(r.status)return reply({year,status:r.status});
   // 公开版只接受带有公开标记、账号与年份一致的页面。
   const marker=r.html.match(/privacy_state\\?":(\d+),\\?"stats\\?":\{\\?"account_id\\?":(\d+),\\?"year\\?":(\d+)/);
   if(!marker||marker[1]!=='3')return reply({year,status:marker?'unavailable':'unsupported'});
   return reply(parseReport(r.html,year,key.id));
  }catch{return reply({error:'network'},502)}
 }
};
