(() => {
'use strict';
const data = [
 [46,155,21,11,'Orbit Run','Glass Tower','Tidepool'],[72,312,39,26,'Evergreen','Orbit Run','Harbor Lights'],[58,221,28,17,'City Circuit','Daybreak','Evergreen'],[93,503,47,42,'Northbound','Frostline','Last Train'],[81,286,35,29,'Ember Keep','Northbound','Starline']
].map(([games,achievements,newGames,rare,...names],i)=>{
 const seconds=[248,350,310,480,415][i]*3600;
 const ranking=names.map((name,j)=>{const pct=[[23,18,12],[36,22,8],[31,21,10],[19,15,13],[42,19,8]][i][j];return {name,share:pct+'%',seconds:seconds*pct/100}});
 return {year:2022+i,games,seconds,peak:{month:[3,11,9,6,4][i],seconds:[44,71,54,109,87][i]*3600},achievements,newGames,rare,ranking,top:names[0],share:ranking[0].share,status:'ok'};
});
const statusText={unavailable:'Not public / missing',unsupported:'Unreadable',network:'Connection error',limited:'Try later'};
const errors={invalid:'Paste the full Steam profile or Replay link, or a 17-digit SteamID64. Links with /my/ need to be opened in Steam first.',profile:'Could not resolve this profile. Try its numeric SteamID64 or a shared Replay URL.',network:'Steam could not be reached. Check the connection and retry.',limited:'Steam is limiting requests. Please try again later.',busy:'Another import is running. Please wait a moment.',unavailable:'This profile is unavailable. Try a numeric SteamID64.'};
const art=$('#art'),d=art.getContext('2d'),themes=all('#themes button');
let reports=data,chosen=new Set(data.map(x=>x.year)),mode=0,pending=false;
const demo=()=>reports===data;
const identity=$('#showPlayer'),wall=$('#showCovers');
let player={name:'PixelPilot'},covers=new Map();
identity.onchange=()=>draw();
async function decodeArt(uri){
 if(!/^data:image\/(jpeg|png|webp);base64,/.test(uri))return null;
 const img=new Image();img.src=uri;
 try{await img.decode();return img.naturalWidth&&img.naturalHeight?img:null}catch{return null}
}
async function cloudAvatar(player){
 const hash=player?.avatarHash;
 if(!/^[a-f0-9]{40}$/i.test(hash))return decodeArt(player?.avatar);
 for(const host of ['avatars.fastly.steamstatic.com','avatars.steamstatic.com']){
  try{
   const res=await fetch(`https://${host}/${hash}_full.jpg`,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(4000)});
   if(!res.ok)continue;
   const blob=await res.blob();
   if(blob.size<=850000&&/^image\/(jpeg|png|webp)$/.test(blob.type))return await createImageBitmap(blob);
  }catch{}
 }
 return null;
}
async function loadArt(body){
 const imgs=await Promise.all(Object.entries(body.covers||{}).map(async ([key,uri])=>[key,await decodeArt(uri)]));
 covers=new Map(imgs.filter(([,image])=>image));
 player={name:body.player?.name||'',avatar:await decodeArt(body.player?.avatar)};
}
function crop(img,x,y,w,h,illustration=false){
 const height=illustration?870:img.height,ratio=Math.max(w/img.width,h/height),sw=w/ratio,sh=h/ratio;
 d.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h);
}
const active=()=>reports.filter(r=>r.status==='ok'&&chosen.has(r.year));
const editMode=manual=>{
 document.body.classList.toggle('manual',manual);
 $('#automatic').setAttribute('aria-pressed',!manual);$('#manual').setAttribute('aria-pressed',manual);
 $('#how').onclick=()=>$(manual?'#guide':'#instructions').showModal();
};
$('#automatic').onclick=()=>editMode(false);
$('#fallback').onclick=$('#manual').onclick=()=>editMode(true);
window.addEventListener('drop',e=>{if(e.dataTransfer.files.length&&!$('dialog[open]'))editMode(true)},true);
editMode(false);
const offline=location.protocol==='file:';
$('#fileInfo').hidden=!offline;
function text(value,x,y,size,ink,maxWidth,align='center',weight=700){
 d.fillStyle=ink;d.textAlign=align;d.font=`${weight} ${size}px ${mode===2?'Georgia':'Arial'}, sans-serif`;
 let s=String(value);
 if(d.measureText(s).width>maxWidth*1.35){let chars=Array.from(s);while(chars.length>1&&d.measureText(chars.join('')+'…').width>maxWidth*1.35)chars.pop();s=chars.join('')+'…'}
 d.fillText(s,x,y,maxWidth);
}
function rect(x,y,w,h,color){d.fillStyle=color;d.fillRect(x,y,w,h)}
function duration(seconds){
 const min=say(' min',' 分钟',' 分鐘',' 分');
 if(seconds<60)return '<1'+min;
 if(seconds<3600)return Math.floor(seconds/60)+min;
 return (seconds/3600).toLocaleString(locale,{maximumFractionDigits:1})+say(' h',' 小时',' 小時',' 時間');
}
function gameTime({seconds,estimatedSeconds}){
 if(Number.isFinite(seconds)&&seconds>0)return duration(seconds);
 if(Number.isFinite(estimatedSeconds)&&estimatedSeconds>0)return '≈'+duration(estimatedSeconds);
 return null;
}
let story='dna',ratio='post',caption='',wantCovers=wall.checked;
let importedSource='',retrying=false,retryError='';
wall.onchange=()=>{wantCovers=wall.checked;draw();if(wantCovers&&!retryButton.hidden)retryCovers()};
const coverNote=document.createElement('span');
coverNote.id='coverNote';coverNote.setAttribute('role','status');
const retryButton=document.createElement('button');
retryButton.type='button';retryButton.className='link';retryButton.textContent='Retry covers';retryButton.onclick=retryCovers;
wall.parentElement.after(coverNote,retryButton);wall.setAttribute('aria-describedby',coverNote.id);
async function retryCovers(){
 if(retrying||pending||!importedSource)return;
 retrying=true;retryError='';generate.disabled=$('#readPages').disabled=true;wantCovers=true;draw();
 try{
  if(staticSite)return await savedArt(reports,covers);
  const body=await requestReports(importedSource);
  if(body.error)throw Error();
  // 保留原报告和已经成功加载的图片。
  await Promise.all(Object.entries(body.covers||{}).map(async ([id,uri])=>{
   if(covers.has(id))return;
   const img=await decodeArt(uri);if(img)covers.set(id,img);
  }));
 }catch{retryError=' Retry failed.'}
 finally{retrying=false;generate.disabled=$('#readPages').disabled=false;draw()}
}
const sampleTitles=[...new Set(data.flatMap(r=>r.ranking.map(g=>g.name)))];
function coverFor(game){
 if(!game)return null;
 return demo()?examples[sampleTitles.indexOf(game.name)%5]?.img:covers.get(String(game.appid));
}
const storyButtons=all('#stories button'),ratioButtons=all('#ratios button');
storyButtons.forEach(b=>b.onclick=()=>{story=b.dataset.story;draw()});
ratioButtons.forEach(b=>b.onclick=()=>{ratio=b.dataset.ratio;draw()});
const picker=$('#moment'),nextMoment=$('#nextMoment'),tones=all('#tones button');
let selected={},tone=0,sourceRows=null;
picker.onchange=()=>{selected[story]=picker.value;draw()};
nextMoment.onclick=()=>{picker.selectedIndex=(picker.selectedIndex+1)%picker.length;picker.onchange()};
tones.forEach((b,i)=>b.onclick=()=>{tone=i;draw()});
function chooseMoment(rows,info){
 if(sourceRows!==reports){selected={};sourceRows=reports}
 const options=ReplayInsights.matches(story,rows,info,duration);
 $('#storyOptions').hidden=!options.length;
 if(!options.length)return;
 const chosen=options.find(o=>o.key===selected[story])||options[0];
 const dna=story==='dna';
 picker.setAttribute('aria-label',dna?say('Your gaming types','匹配的称号','符合的稱號','ゲームタイプ'):say('Your stories','匹配的故事','符合的故事','ストーリー'));
 picker.replaceChildren(...options.map((o,i)=>new Option(`${i+1}/${options.length} · ${o.title}`,o.key)));
 picker.value=selected[story]=chosen.key;
 nextMoment.hidden=options.length<2;
 nextMoment.textContent=dna?say('Next type','换个称号','換個稱號','次のタイプ'):say('Next story','换个故事','換個故事','次の話');
 $('#tones').setAttribute('aria-label',say('Tone','文案风格','文案風格','文体'));
 const labels=[say('Funny','幽默','幽默','ユーモア'),say('Heartfelt','感性','感性','しみじみ'),say('Stats','数据','數據','データ')];
 tones.forEach((b,i)=>{b.textContent=labels[i];b.setAttribute('aria-pressed',i===tone)});
 return {...chosen,line:chosen.lines[tone]};
}
function draw(){
 const rows=active(),n=rows.length,paper=mode===2,neon=mode===1;
 const info=ReplayStories.facts(rows);
 if(n&&!info.available[story])story=Object.keys(info.available).find(k=>info.available[k]);
 storyButtons.forEach(b=>{const k=b.dataset.story;b.disabled=!n||!info.available[k];b.title=!b.disabled?'':tr({evolution:'Select two or more years with playtime',peak:'Monthly totals required for each year',wall:'Game rankings required',dna:'Top game share required'}[k]||'Select a year');b.setAttribute('aria-pressed',story===k)});
 const book=story==='yearbook',tall=!book&&ratio==='story';
 $('#ratios').hidden=book;ratioButtons.forEach(b=>b.setAttribute('aria-pressed',ratio===b.dataset.ratio));
 $('#showBreakdown').parentElement.hidden=!book;wall.parentElement.hidden=story==='evolution';
 $('#sheet').classList.toggle('portrait',!book);$('#sheet').classList.toggle('tall',tall);
 const w=book?3200:2160,h=book?1800:tall?3840:2700;
 if(art.width!==w)art.width=w;if(art.height!==h)art.height=h;
 $('#shareStatus').textContent='';all('#shareTools button').forEach(b=>b.disabled=!n);
 caption='';
 const ink=paper?'#162038':'#ffffff',bg=paper?'#f5f1e5':neon?'#090a13':'#101321';
 $('#exportArt').disabled=$('#large').disabled=art.hidden=!n;$('#blank').hidden=!!n;
 $('#kind').textContent=pending?tr('Checking'):demo()?tr('Sample'):n?`${n} / 5 `+say('years','年','年','年'):tr('No selection');
 $('#legend').textContent=n?`${w} × ${h} px · ${tr(demo()?'Illustrative stats':'Public reports only')}`:tr('Select an available year to export.');
 $('#blank').textContent=tr(pending?'Looking up public Steam reports…':reports.some(r=>r.status==='ok')?'Select at least one year.':'No poster yet. Try another link or use screenshots.');
 identity.disabled=!n||!(player.avatar||player.name);
 // 开关只对本卡实际能画出的素材生效，不改变用户在其他卡上的选择。
 const peakGame=info.best?.peak?.appid?info.games.find(x=>String(x.game.appid)===String(info.best.peak.appid))?.game:null;
 const moment=chooseMoment(rows,info);
 const featured=story==='dna'?moment?.game:peakGame;
 const useYearArt=story==='peak'&&!info.best?.peak?.appid;
 const yearArt=useYearArt?(info.best?.ranking||[]).filter(coverFor):[];
 const slots=book?rows.flatMap(r=>(r.ranking||[]).slice(0,3)):[];
 const loaded=slots.filter(coverFor).length;
 const hasArt=book?loaded>0:story==='dna'||story==='peak'?!!coverFor(featured)||yearArt.length>0:info.games.some(x=>coverFor(x.game));
 wall.disabled=!n||!hasArt||wall.parentElement.hidden;
 wall.checked=wantCovers&&!wall.disabled;
 const y=info.best?.year;
 coverNote.textContent=!n||wall.parentElement.hidden?'':!hasArt?tr('No cover available for this card.'):useYearArt&&wall.checked?say(`Showing ${y} top games, not a monthly ranking.`,`${y} 年度榜单，非月榜。`,`${y} 年度榜單，非月榜。`,`${y} 年の年間ランキングです。`):'';
 retryButton.hidden=!book||!importedSource||loaded===slots.length||!n;
 retryButton.disabled=retrying;retryButton.textContent=tr(retrying?'Retrying…':'Retry covers');
 if(book&&slots.length){
  const state=wall.checked?say('covers shown','张封面已显示','張封面已顯示','枚表示中'):loaded?say('covers loaded · hidden','张封面已隐藏','張封面已隱藏','枚非表示'):say('covers loaded','张封面已加载','張封面已載入','枚取得済み');
  coverNote.textContent=`${loaded}/${slots.length} ${state}`+(loaded<slots.length&&retryError?' '+tr('Retry failed.'):'');
 }
 coverNote.hidden=!coverNote.textContent;
 rect(0,0,w,h,bg);if(!n){art.removeAttribute('aria-label');return}
 if(!book){
  const visible=identity.checked&&!identity.disabled;
  const image=g=>wall.checked?coverFor(g):null;
  caption=ReplayStories.render({d,rows,story,info,moment,mode,peakGame,yearArt,sample:demo(),player:visible?{name:player.name,avatar:demo()?examples[2].img:player.avatar}:{},image,crop,duration});
  art.setAttribute('aria-label',caption);return;
 }
 caption=(demo()?tr('Sample')+': ':'')+say('My Steam yearbook: ','我的 Steam 年鉴：','我的 Steam 年鑑：','私の Steam 年鑑：')+rows.map(r=>r.year).join(', ')+(info.total?' · '+duration(info.total):'');
 const fmt=v=>v.toLocaleString(locale);
 const muted=paper?'#4f565f':'#c3ccdf',rule=paper?'#c7c2b4':'#35394c';
 const listFor=r=>r.ranking??(r.top&&r.share?[{name:r.top,share:r.share}]:[]);
 art.setAttribute('aria-label',rows.map(r=>[r.year,r.seconds>0?duration(r.seconds):null,...[['Games',r.games],['New games',r.newGames],['Achievements',r.achievements],['Rare achievements',r.rare]].filter(([,v])=>v!=null).map(([k,v])=>tr(k)+' '+v),...listFor(r).map(game=>`${game.name} ${gameTime(game)??game.share}`)].filter(Boolean).join(', ')).join('; '));
 const heading=(demo()?tr('Sample').toUpperCase()+'   /   ':'')+'STEAM REPLAY';
 if(identity.checked&&!identity.disabled){
  const avatar=demo()?examples[2].img:player.avatar;
  if(avatar){d.save();d.beginPath();d.arc(145,102,71,0,Math.PI*2);d.clip();crop(avatar,74,31,142,142,demo());d.restore()}
  const tx=avatar?251:72;
  text(heading,tx,75,42,muted,1030,'left',650);
  text(player.name||tr('Steam player'),tx,157,78,ink,1030,'left',800);
 }else text(heading,72,136,84,ink,1190,'left',800);
 // 汇总只包含勾选的年份。缺一年就不报合计，不将每年游玩的游戏数相加。
 const summary=n>1?[n+say(' years',' 年',' 年',' 年')]:[];
 if(n>1){
  if(rows.every(r=>r.seconds>0))summary.push(duration(rows.reduce((a,r)=>a+r.seconds,0)));
  if(rows.every(r=>r.achievements!=null))summary.push(`${fmt(rows.reduce((a,r)=>a+r.achievements,0))} ${say('achievements','项成就','項成就','実績')}`);
 }
 text(summary.join('    /    ')||rows.map(r=>r.year).join('   ·   '),3128,126,53,muted,1800,'right',600);
 const gap=24,width=(3056-(n-1)*gap)/n;
 const showWall=wall.checked&&!wall.disabled;
 const detailed=$('#showBreakdown').checked;
 // 为长标题预留两行空间，时长独立靠右。
 function gameTitle(name,x,y,room){
  const size=n>3?45:56;
  d.font=`650 ${size}px ${paper?'Georgia':'Arial'}, sans-serif`;
  if(d.measureText(name).width<=room*1.08){text(name,x,y,size,ink,room,'left',650);return}
  const chars=Array.from(name);let cut=1,best=Infinity;
  for(let i=1;i<chars.length;i++){
   const a=chars.slice(0,i).join(''),b=chars.slice(i).join('');
   const penalty=/^[：:，,。.!?、）)]/.test(b.trimStart())?room: /[a-z0-9]$/i.test(a)&&/^[a-z0-9]/i.test(b)?room*.4:0;
   const score=Math.max(d.measureText(a).width,d.measureText(b).width)+penalty;
   if(score<best){best=score;cut=i}
  }
  const lines=[chars.slice(0,cut).join('').trim(),chars.slice(cut).join('').trim()];
  const small=Math.max(26,Math.min(38,Math.floor(size*room/Math.max(...lines.map(s=>d.measureText(s).width)))));
  lines.forEach((s,i)=>text(s,x,y-30+42*i,small,ink,room,'left',650));
 }
 rows.forEach((r,i)=>{
  const x=72+i*(width+gap),cx=x+width/2,k=r.year-2022;
  const color=paper?['#993420','#006956','#694795','#285ea4','#a0274a'][k]:['#ffad72','#55eaca','#df98ff','#7ecaff','#ff806d'][k];
  const pad=n>3?32:52,left=x+pad,right=x+width-pad,usable=right-left;
  const panel=paper?'#eae6d9':neon?'#141520':'#0a0e1b';
  const rank=listFor(r).slice(0,3);
  // 附属指标只在有值时出现，固定游戏数和成就数的基线。
  const metrics=[['Games',r.games,r.newGames,'new'],['Achievements',r.achievements,r.rare,'rare']].filter(([,v,extra])=>v!=null||extra!=null);
  d.save();d.beginPath();d.rect(x,202,width,1534);d.clip();
  rect(x,202,width,1534,panel);
  const base=showWall&&n<=2?800:640;
  const tiles=rank.map(coverFor);
  const gallery=showWall&&tiles.length>0;
  if(gallery){
   const gutter=n<=2?20:12;
   const tileWidth=Math.floor(Math.min((width-2*gutter)/3,(base-354)*2/3));
   const h=tileWidth*1.5,top=base-h;
   const start=cx-(tiles.length*tileWidth+(tiles.length-1)*gutter)/2;
   rect(x,202,width,top-202,neon?'#212037':panel);
   tiles.forEach((image,j)=>{
    const tx=start+j*(tileWidth+gutter);
    d.save();d.beginPath();d.rect(tx,top,tileWidth,h);d.clip();
    if(image){
     // 单次等比绘制。优先竖图，横图仅裁边，无蒙版或重复背景。
     crop(image,tx,top,tileWidth,h,demo());
    }else{
     const fill=d.createLinearGradient(tx,top,tx+tileWidth,base);
     fill.addColorStop(0,color+'55');fill.addColorStop(1,color+'12');
     rect(tx,top,tileWidth,h,fill);
     text('0'+(j+1),tx+tileWidth/2,top+h*.46,64,color,tileWidth-20);
     text(rank[j].name,tx+tileWidth/2,top+h*.68,31,ink,tileWidth-18);
    }
    d.restore();
   });
  }else if(neon){
   const glow=d.createRadialGradient(cx,405,2,cx,405,440);glow.addColorStop(0,color+'60');glow.addColorStop(1,color+'00');rect(x,202,width,438,glow);
   for(let j=0;j<11;j++){d.strokeStyle=color;d.lineWidth=4;d.beginPath();d.ellipse(cx,410,Math.min(420,width*.44),44+j*10,.032*j,0,Math.PI*2);d.stroke()}
  }else{
   const high=Math.max(1,...rows.map(s=>s.games));
   for(let j=0;j<18;j++)rect(left+j*usable/18,270,usable/18-6,74,j<Math.round(18*r.games/high)?color:rule);
  }
  rect(x,202,width,10,color);
  const showTime=Number.isFinite(r.seconds)&&r.seconds>0;
  text(r.year,left,gallery?321:base-42,gallery?106:141,ink,showTime?usable*.54:usable,'left',800);
  if(showTime)text(duration(r.seconds),right,gallery?311:base-54,n>3?50:60,gallery?color:ink,usable*.43,'right');
  else if(gallery)text('TOP '+rank.length,right,312,40,color,usable*.35,'right');
  const mid=(base+1030)/2;
  metrics.forEach(([label,value,extra,unit],j)=>{
   const span=usable/metrics.length,xx=left+span*(j+.5),primary=value??extra;
   const caption=tr(value==null?(unit==='rare'?'Rare achievements':'New games'):label);
   const secondary=value!=null&&extra!=null?`${fmt(extra)} `+(unit==='rare'?say('rare','稀有','稀有','レア'):say('new','新游戏','新遊戲','新規')):'';
   text(fmt(primary),xx,mid+3,n>3?80:91,ink,span-20,'center',720);
   if(n>2){
    text(caption,xx,mid+58,36,muted,span-18,'center',500);
    if(secondary)text(secondary,xx,mid+106,32,muted,span-18,'center',400);
   }else text(caption+(secondary?' · '+secondary:''),xx,mid+61,41,muted,span-18,'center',500);
  });
  if(rank.length){
   rect(left,1030,usable,2,rule);
   text(tr('MOST PLAYED'),left,1130,40,color,usable*.78,'left',650);
   rank.forEach((game,j)=>{
    const {name,share}=game,time=gameTime(game);
    const y=1250+j*177,hasTime=time!==null;
    const value=time??share;
    const size=n>3?40:49;
    d.font=`600 ${size}px ${paper?'Georgia':'Arial'}, sans-serif`;
    const valueWidth=value?Math.min(usable*.36,Math.ceil(d.measureText(value).width)+4):0;
    gameTitle(name,left,y,usable-valueWidth-26);
    if(value)text(value,right,y,size,muted,valueWidth,'right',600);
    if(detailed&&share){
     const part=parseFloat(share.replace('<',''));
     const w=hasTime?usable-115:usable;
     rect(left,y+47,w,9,rule);
     if(Number.isFinite(part)&&!share.startsWith('<'))rect(left,y+47,w*Math.min(part/100,1),9,color);
     if(hasTime)text(share,right,y+63,33,color,100,'right',600);
    }
   });
  }
  d.restore();
 });
}
function update(){
 const root=$('#years');root.replaceChildren();
 reports.forEach(r=>{
  const b=document.createElement('button'),label=document.createElement('span');b.disabled=r.status!=='ok';
  b.textContent=r.year;b.append(label);
  function refresh(){const on=chosen.has(r.year);b.setAttribute('aria-pressed',on);label.textContent=b.disabled?tr(statusText[r.status]||'Unavailable'):`${on?'✓ ':''}${r.games} ${say(r.games===1?'game':'games','款游戏','款遊戲','本')}`}
  b.onclick=()=>{if(chosen.has(r.year))chosen.delete(r.year);else chosen.add(r.year);refresh();draw()};refresh();root.append(b);
 });draw();
}
$('#showBreakdown').onchange=draw;
themes.forEach((b,i)=>b.onclick=()=>{mode=i;themes.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));draw()});
$('#large').onclick=art.onclick=()=>{if(active().length){$('#big img').src=art.toDataURL();$('#big').showModal()}};
const status=$('#shareStatus');
const filenameFor=rows=>`steam-${story}-${demo()?'sample-':''}${rows.map(r=>r.year).join('-')}.png`;
const png=()=>new Promise((resolve,reject)=>art.toBlob(b=>b?resolve(b):reject(Error()),'image/png'));
$('#shareCard').hidden=!navigator.share||!navigator.canShare?.({files:[new File(['x'],'test.png',{type:'image/png'})]});
$('#copyCard').hidden=!navigator.clipboard?.write||!window.ClipboardItem;
$('#copyCaption').hidden=!navigator.clipboard?.writeText;
$('#copyCaption').onclick=async()=>{try{await navigator.clipboard.writeText(caption);status.textContent=tr('Caption copied.')}catch{status.textContent=caption}};
$('#copyCard').onclick=async()=>{try{await navigator.clipboard.write([new ClipboardItem({'image/png':png()})]);status.textContent=tr('Image copied.')}catch{status.textContent=tr('Clipboard unavailable. Download the PNG instead.')}};
$('#shareCard').onclick=async()=>{const text=caption,name=filenameFor(active());try{const file=new File([await png()],name,{type:'image/png'});await navigator.share({files:[file],text})}catch(e){if(e.name!=='AbortError')status.textContent=tr('Sharing unavailable. Download the PNG instead.')}};
$('#exportArt').onclick=()=>{
 const rows=active();if(!rows.length)return;
 const filename=filenameFor(rows);
 art.toBlob(blob=>{if(!blob)return toast('Could not create the PNG.');const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)},'image/png');
};
const msg=$('#msg'),input=$('#source'),generate=$('#generate');
async function requestReports(source){
 const response=await fetch('/api/replays',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({source}),signal:AbortSignal.timeout(45000)});
 return response.json();
}
let message=()=>'';
function refresh(){
 msg.textContent=message();generate.textContent=pending?tr('Checking…'):tr('Make my cards')+' →';update();
}
function result(n,trouble,files){
 if(!n)return trouble?tr(errors.network):say('No public reports found. Check Replay visibility or use screenshots.','没有公开年报，请检查可见性或使用截图。','找不到公開回顧，請確認公開設定或使用截圖。','公開リプレイがありません。公開設定を確認するかスクショを使ってください。');
 return say(`Imported ${n} public ${n===1?'report':'reports'}.`,`已导入 ${n} 份公开年报。`,`已匯入 ${n} 份公開回顧。`,`公開リプレイを ${n} 件読み込みました。`)+(trouble?say(' Some years failed. Try again later.','部分年份读取失败，请稍后重试。','部分年份讀取失敗，請稍後重試。','一部の年は後で再試行してください。'):!files&&n<5?say(' Missing or private years skipped.','已跳过缺失或未公开的年份。','已略過缺少或未公開的年份。','非公開または未作成の年は除外しました。'):'');
}
const invalidFile=()=>say('Choose 1 to 5 public English Steam Replay HTML files (2022–2026, max 8 MB each).','请选择 1 至 5 份英文公开年报 HTML（2022 至 2026 年，每份最多 8 MB）。','請選擇 1 至 5 份英文公開回顧 HTML（2022 至 2026 年，每份最多 8 MB）。','英語の公開リプレイ HTML を 1～5 件選択してください（2022～2026 年、各 8 MB 以下）。');
async function importData(source){
 if(pending||retrying)return;
 if(offline){$('#fileInfo').scrollIntoView({block:'center'});message=()=>tr('Open the local app to import your Steam link.');refresh();return}
 pending=true;generate.disabled=input.readOnly=$('#readPages').disabled=true;
 const files=Array.isArray(source);
 msg.dataset.ok='false';message=()=>files?tr('Looking up public Steam reports…'):tr('Checking public reports from 2022 to 2026…');refresh();
 try{
  const body=files?await savedReports(source):staticSite?await cloudReports(source):await requestReports(source);
  if(body.error){message=body.error==='files'?invalidFile:body.error==='mixed'?()=>say('Use one account, one file per year.','请使用同一账号，每年一份文件。','請使用同一帳號，每年一份檔案。','同じアカウントで各年 1 件を選択してください。'):()=>tr(errors[body.error]||errors.network);return}
  if(!Array.isArray(body.reports))throw Error();
  if(staticSite){
   const cache=new Map();
   const [avatar]=await Promise.all([cloudAvatar(body.player),savedArt(body.reports,cache)]);
   covers=cache;player={name:body.player?.name||'',avatar};
  }else await loadArt(body);
  reports=body.reports;importedSource=files?'saved':source;retryError='';$('#big img').removeAttribute('src');
  chosen=new Set(reports.filter(r=>r.status==='ok').map(r=>r.year));
  const n=chosen.size;msg.dataset.ok=String(n>0);
  const trouble=reports.some(r=>['network','limited','unsupported'].includes(r.status));
  message=()=>result(n,trouble,files);
 }catch{message=files?invalidFile:()=>tr(staticSite?errors.network:'The local service did not respond. Start ReplayKit again and retry.')}
 finally{pending=false;generate.disabled=input.readOnly=$('#readPages').disabled=false;refresh()}
}
$('#lookup').onsubmit=event=>{event.preventDefault();return importData(input.value.trim())};
$('#readPages').onclick=()=>$('#pages').click();
$('#pages').onchange=e=>{const files=[...e.target.files];e.target.value='';if(files.length&&staticSite)return importData(files)};
bindLanguage(refresh);
})();
