// 只统计勾选的年报，游戏范围限于历年榜单。
const ReplayStories=(()=>{
 const key=g=>g.appid||'name:'+g.name;
 function facts(rows){
  const titles=new Map(),leaders=[];
  for(const row of rows){
   (row.ranking||[]).forEach((g,j)=>{
    const id=key(g),item=titles.get(id)||{game:g,score:0,years:new Set()};
    item.years.add(row.year);item.score+=g.seconds||g.estimatedSeconds||0;
    titles.set(id,item);
    if(!j){
     const pct=g.percent??(/^\d+(?:\.\d+)?%$/.test(g.share)?parseFloat(g.share):null);
     if(pct>0)leaders.push({g,pct,row});
    }
   });
  }
  const games=[...titles.values()].sort((a,b)=>b.score-a.score||b.years.size-a.years.size);
  const total=rows.length&&rows.every(r=>r.seconds>0)?rows.reduce((s,r)=>s+r.seconds,0):0;
  const best=total&&rows.every(r=>r.peak?.seconds>0&&r.peak.seconds<=r.seconds)?rows.reduce((a,b)=>a.peak.seconds>=b.peak.seconds?a:b):null;
  const leader=leaders.sort((a,b)=>b.pct-a.pct)[0];
  return {games,leader,best,total,available:{dna:!!leader,peak:!!best,evolution:!!total&&rows.length>1,wall:!!games.length,yearbook:true}};
 }
 function render({d,rows,story,info,moment,mode,peakGame,yearArt,sample,player,image,crop,duration}){
  const {games,best,total}=info,n=rows.length,H=d.canvas.height/2,offset=(H-1350)*.12,extra=H-1350-2*offset;
  const paper=mode===2,neon=mode===1;
  const [bg,ink,muted,accent,line]=paper?['#f5efd9','#182b23','#48594e','#af341d','#c7bfaa']:neon?['#100a21','#fff8ff','#d9cdea','#79ffe1','#413650']:['#10131b','#fffdf4','#d2d4dd','#ffbc48','#393c47'];
  const setFont=(s,w,type)=>{d.font=`${w} ${s}px ${type==='mono'?'Menlo, monospace':type==='title'?(paper?'Georgia, serif':'Impact, "Arial Black", Arial, sans-serif'):'Arial, sans-serif'}`};
  function txt(value,x,y,s,color=ink,max=948,type='',align='left',w=700){
   let v=String(value);setFont(s,w,type);d.textAlign=align;d.fillStyle=color;
   const width=d.measureText(v).width;
   if(width>max)setFont(Math.max(Math.min(28,s),Math.floor(s*max/width)),w,type);
   if(d.measureText(v).width>max*1.35){const chars=Array.from(v);while(chars.length>1&&d.measureText(chars.join('')+'…').width>max*1.35)chars.pop();v=chars.join('')+'…'}
   d.fillText(v,x,y,max);
  }
  function box(x,y,w,h,c){d.fillStyle=c;d.fillRect(x,y,w,h)}
  function star(x,y,r,c){d.save();d.translate(x,y);d.rotate(.25);for(let i=0;i<8;i++){box(-r,-r*.09,r*2,r*.18,c);d.rotate(Math.PI/8)}d.restore()}
  const span=rows.map(r=>r.year).join(' / ');
  const {title,value,label,subject,line:quip}=moment;
  const tag=tr({dna:'Gaming DNA',peak:'Peak month',evolution:'Evolution',wall:'Cover wall'}[story]).toUpperCase();
  let caption='';d.save();d.scale(2,2);box(0,0,1080,H,bg);
  function hero(g,seed){
   const h=730+extra,im=g&&image(g);
   const strip=story==='peak'&&!g?yearArt.map(image).filter(Boolean):[];
   if(strip.length){
    const width=1080/strip.length;
    strip.forEach((img,i)=>crop(img,i*width,130,width,h-130,sample));
    box(0,130,1080,62,bg);txt(best.year+'  /  '+say('YEARLY TOP GAMES','年度热门游戏','年度熱門遊戲','年間トップゲーム'),66,173,30,ink,948,'mono');
   }else if(im){
    if(!sample&&im.height>im.width){
     const visible=h-130,sh=im.width*visible/1080;
     if(sh<=im.height)d.drawImage(im,0,(im.height-sh)*.10,im.width,sh,0,130,1080,visible);
     else crop(im,0,130,1080,visible);
    }else crop(im,0,0,1080,h,sample);
   }else{
    const grad=d.createLinearGradient(0,0,980,h);grad.addColorStop(0,bg);grad.addColorStop(1,accent);box(0,0,1080,h,grad);
    d.save();d.translate(760,h*.48);d.rotate(seed*.23);
    for(let j=0;j<24;j++){d.rotate(.11);d.strokeStyle=j%2?ink+'88':bg+'77';d.lineWidth=5;d.strokeRect(-420+j*10,-420+j*10,840-j*20,840-j*20)}d.restore();
   }
   const fade=d.createLinearGradient(0,0,0,h);fade.addColorStop(0,bg+'ff');fade.addColorStop(.28,bg+'08');fade.addColorStop(.52,bg+'12');fade.addColorStop(.86,bg+'f5');fade.addColorStop(1,bg);box(0,0,1080,h,fade);
  }
  d.save();d.translate(0,offset);
  if(story==='dna'){
   hero(moment.game,rows[0].year);txt(tr('MY GAMING TYPE'),66,565+extra,32,ink,850,'mono');
   txt(title,60,700+extra,122,ink,960,'title');
   box(66,753+extra,948,3,line);txt(value,55,946+extra,192,accent,948,'title');
   txt(label,66,1022+extra,46,muted);txt(subject,64,1110+extra,74,ink);
   txt(quip,66,1184+extra,40,ink);
   caption=`${title} · ${subject}\n${label}: ${value}\n${quip}`;
  }else if(story==='peak'){
   const p=best.peak,ratio=p.seconds/total;
   const percent=ratio<.01?'<1%':ratio<1&&ratio>=.995?'>99%':Math.round(ratio*100)+'%';
   hero(peakGame,p.month);txt(title,66,534+extra,58,ink,944,'title');
   txt(label.toUpperCase(),58,704+extra,145,ink,963,'title');
   txt(value,57,917+extra,185,accent,945,'title');
   txt(quip,66,1014+extra,48,ink,944);
   for(let i=0;i<50;i++)box(66+i*19,1070+extra,13,47,i<Math.round(ratio*50)?accent:line);
   const stat=percent+say(' of selected playtime',' · 所选年份总时长占比',' · 所選年份時數佔比',' · 選択期間の総プレイ時間に占める割合');
   const detail=peakGame&&moment.key==='solo'&&quip!==moment.stat?peakGame.name+' · '+stat:stat;
   txt(detail,66,1187+extra,43,muted);
   caption=`${title} · ${label} · ${value}\n${quip}\n${detail}`;
  }else if(story==='evolution'){
   const high=rows.reduce((a,b)=>a.seconds>=b.seconds?a:b);
   star(918,257+extra*.27,104,accent);txt(title,60,260+extra*.27,95,ink,720,'title');
   txt(value,53,459+extra*.42,184,accent,945,'title');
   txt(label,66,537+extra*.42,48,ink);txt(quip,66,608+extra*.42,42,muted);
   const width=948/n,base=1095+extra;
   rows.forEach((r,i)=>{
    const x=66+i*width,h=(365+extra*.45)*r.seconds/high.seconds,c=r.seconds===high.seconds?accent:muted;
    box(x+10,base-h,width-20,h,c);txt(duration(r.seconds),x+width/2,base-h-25,40,c,width-15,'','center');
    txt(r.year,x+width/2,base+76,43,ink,width-12,'mono','center');
   });
   caption=`${title} · ${value}\n${label}\n${quip}\n${rows.map(r=>r.year+': '+duration(r.seconds)).join(' · ')}`;
  }else{
   txt(title,60,240,110,ink,960,'title');txt(quip,66,321,44,muted);
   const count=games.length,top=382,space=810+extra;
   function tile(item,x,y,w,h,i){
    const g=item.game,im=image(g);d.save();d.beginPath();d.rect(x,y,w,h);d.clip();
    if(im){const scale=Math.min(w/2,h/3),tw=2*scale,th=3*scale;crop(im,x+(w-tw)/2,y+(h-th)/2,tw,th,sample)}
    else{box(x,y,w,h,line);star(x+w/2,y+h*.36,Math.min(w,h)*.18,accent);txt(g.name,x+w/2,y+h*.78,Math.min(44,w*.15),ink,w-20,'','center')}
    if(im&&sample){box(x,y+h-58,w,58,bg);txt(g.name,x+w/2,y+h-16,32,ink,w-8,'','center')}
    d.restore();
   }
   const feature=count>=4,cols=feature?Math.ceil(Math.sqrt((count+3)*1.5*948/space)):Math.min(count,3);
   const gridRows=Math.ceil((count+(feature?3:0))/cols),gap=12;
   const w=Math.min((948-gap*(cols-1))/cols,(space-gap*(gridRows-1))/gridRows/1.5),h=w*1.5;
   const x=540-(cols*(w+gap)-gap)/2,y=top+(space-gridRows*(h+gap)+gap)/2;
   let cell=0;
   games.forEach((item,i)=>{if(!i&&feature){tile(item,x,y,2*w+gap,2*h+gap,i);return}
    while(feature&&Math.floor(cell/cols)<2&&cell%cols<2)cell++;
    tile(item,x+cell%cols*(w+gap),y+Math.floor(cell/cols)*(h+gap),w,h,i);cell++});
   const picks=games.slice(0,3).map(x=>x.game.name).join(locale==='en'?', ':'、');
   caption=`${title} · ${label}: ${value}\n${quip}\n${span} · ${picks}`;
  }
  d.restore();
  box(0,0,1080,130+offset,bg);box(66,50+offset,18,34,accent);box(91,50+offset,9,34,accent);
  txt((sample?tr('Sample').toUpperCase()+' / ':'')+tag,124,80+offset,34,ink,596,'mono');txt('STEAM REPLAY',1014,80+offset,30,muted,279,'mono','right');
  box(66,H-122-offset,948,2,line);
  if(player.avatar){d.save();d.beginPath();d.arc(100,H-63-offset,34,0,Math.PI*2);d.clip();crop(player.avatar,66,H-97-offset,68,68,sample);d.restore()}
  txt(player.name||tr('MY REPLAY'),player.avatar?152:66,H-51-offset,35,ink,player.avatar?310:390);
  txt(span,1014,H-51-offset,28,muted,525,'mono','right');d.restore();
  return (sample?tr('Sample')+': ':'')+caption;
 }
 return {facts,render};
})();
