// 只使用勾选的报告。游戏范围限于各年榜单，不代表完整 Steam 库。
const ReplayStories=(()=>{
 const key=g=>g.appid||'name:'+g.name;
 function facts(rows){
  const titles=new Map(),leaders=[];
  for(const row of rows){
   const games=row.ranking||[];
   games.forEach((g,j)=>{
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
 function render({d,rows,story,info,mode,peakGame,yearArt,sample,player,image,crop,duration}){
  const {games,leader,best,total}=info,n=rows.length,H=d.canvas.height/2,offset=(H-1350)*.12,extra=H-1350-2*offset;
  const paper=mode===2,neon=mode===1;
  const [bg,ink,muted,accent,line]=paper?['#f5efd9','#182b23','#48594e','#af341d','#c7bfaa']:neon?['#100a21','#fff8ff','#d9cdea','#79ffe1','#413650']:['#10131b','#fffdf4','#d2d4dd','#ffbc48','#393c47'];
  const setFont=(s,w,type)=>{d.font=`${w} ${s}px ${type==='mono'?'Menlo, monospace':type==='title'?(paper?'Georgia, serif':'Impact, "Arial Black", Arial, sans-serif'):'Arial, sans-serif'}`};
  function txt(value,x,y,s,color=ink,max=948,type='',align='left',w=700){
   let v=String(value);setFont(s,w,type);d.textAlign=align;d.fillStyle=color;
   if(d.measureText(v).width>max*1.35){const chars=Array.from(v);while(chars.length>1&&d.measureText(chars.join('')+'…').width>max*1.35)chars.pop();v=chars.join('')+'…'}
   d.fillText(v,x,y,max);
  }
  function box(x,y,w,h,c){d.fillStyle=c;d.fillRect(x,y,w,h)}
  function star(x,y,r,c){d.save();d.translate(x,y);d.rotate(.25);for(let i=0;i<8;i++){box(-r,-r*.09,r*2,r*.18,c);d.rotate(Math.PI/8)}d.restore()}
  const span=rows.map(r=>r.year).join(' / '),period=n===1?rows[0].year+say('',' 年',' 年',' 年'):n+say(' Steam Replays',' 年',' 年',' 年間');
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
    // 竖版封面的主体多在上半部，避开下方标题，给顶部栏留出空间。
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
   const {row,pct,g}=leader,year=row.year;
   const repeat=games.find(x=>key(x.game)===key(g)).years.size;
   const [title,lineKey]=pct>=90?['ONE-TRACK MIND','My Steam library is a launcher for one game.']:pct>=60?['THE SPECIALIST','Other games had to share the leftovers.']:repeat>=3?['THE LOYALIST',`This one made my top three in ${repeat} Replays.`]:row.games>=20&&pct<25?['THE EXPLORER','Too many worlds to stay in just one.']:['THE REGULAR','There’s always time for one more round.'];
   const quip=title==='THE LOYALIST'?say(lineKey,`有 ${repeat} 年，它都在我的前三名里。`,`有 ${repeat} 年，它都在我的前三名裡。`,`${repeat} 年分のトップ 3 にランクイン。`):tr(lineKey);
   hero(g,year);txt(tr('MY GAMING TYPE'),66,565+extra,32,ink,850,'mono');
   txt(tr(title),60,700+extra,122,ink,960,'title');
   box(66,753+extra,948,3,line);txt(pct+'%',55,956+extra,213,accent,948,'title');
   txt(say(`of my ${year} playtime went to`,`${year} 年，我把这么多时间给了`,`${year} 年，我把這麼多時間給了`,`${year} 年、これだけの時間を費やしたのは`) ,66,1024+extra,47,muted,940,'','left',500);
   txt(g.name,64,1112+extra,79);txt(quip,66,1184+extra,39,ink,944,'','left',500);
   caption=say(`${pct}% of my ${year} Steam playtime went to ${g.name}. ${quip} What’s your most played game?`,`${year} 年，我把 ${pct}% 的 Steam 时间给了《${g.name}》。${quip}你玩得最多的是什么？`,`${year} 年，我把 ${pct}% 的 Steam 時間給了《${g.name}》。${quip}你玩得最多的是什麼？`,`${year} 年、Steam のプレイ時間の ${pct}% は『${g.name}』。${quip}一番遊んだゲームは何？`);
  }else if(story==='peak'){
   const p=best.peak,month=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][p.month-1];
   const game=peakGame;
   const when=locale==='en'?`${month} ${best.year}`:`${best.year}年${p.month}月`,ratio=p.seconds/total;
   const percent=ratio<.01?'<1%':ratio<1&&ratio>=.995?'>99%':Math.round(ratio*100)+'%';
   hero(game,p.month);txt(say('WHAT HAPPENED IN','这个月发生了什么？','這個月發生了什麼？','この月に何があった？'),66,534+extra,51,ink,944,'mono');
   txt(when.toUpperCase()+(locale==='en'?'?':''),58,704+extra,locale==='en'?179:140,ink,963,'title');
   const time=duration(p.seconds);
   txt(time,57,930+extra,locale==='en'?208:176,accent,945,'title');
   const detail=game?say(`One month. One game. ${game.name}.`,`整个月，只玩了《${game.name}》。`,`整個月，只玩了《${game.name}》。`,`この月は『${game.name}』だけ。`):say('All in a single month.','全在这一个月。','全在這一個月。','たったひと月で。');
   txt(detail,66,1014+extra,51,ink,944);
   for(let i=0;i<50;i++)box(66+i*19,1070+extra,13,47,i<Math.round(ratio*50)?accent:line);
   const stat=say(`${percent} of my playtime across ${period}.`,`占这 ${period} 游玩总时长的 ${percent}。`,`佔這 ${period} 遊玩總時數的 ${percent}。`,`${period}の総プレイ時間の ${percent}。`);
   txt(stat,66,1187+extra,45,ink,948,'','left',500);
   caption=say(`What happened in ${when}? I spent ${time} ${game?'playing '+game.name:'on Steam'} that month. That’s ${stat} Who was online with me?`,`${when}，我在 Steam 玩了 ${time}。${game?detail:''}${stat}当时谁和我一起在线？`,`${when}，我在 Steam 玩了 ${time}。${game?detail:''}${stat}當時誰和我一起在線上？`,`${when}、Steam で ${time}も遊んだ。${game?detail:''}${stat}一緒に遊んでた人、いる？`);
  }else if(story==='evolution'){
   const high=rows.reduce((a,b)=>a.seconds>=b.seconds?a:b),low=rows.reduce((a,b)=>a.seconds<=b.seconds?a:b);
   const flat=high.seconds===low.seconds,ratio=high.seconds/low.seconds;
   const title=flat?'STEADY PLAY':high===rows[n-1]?'LEVELING UP':high===rows[0]?'THROWBACK':'MY PEAK YEAR';
   star(918,269+extra*.27,118,accent);txt(tr(title),60,270+extra*.27,99,ink,710,'title');
   txt(flat?duration(total):high.year,53,480+extra*.42,220,accent,945,'title');
   const multiple=ratio.toLocaleString(locale,{maximumFractionDigits:1}),play=duration(high.seconds);
   const phrase=flat?say(`Across ${period}`,`${period}合计`,`${period}合計`,`${period}の合計`):ratio>=1.1?say(`${play}. ${multiple}× my ${low.year} playtime.`,`${play}，是 ${low.year} 年的 ${multiple} 倍。`,`${play}，是 ${low.year} 年的 ${multiple} 倍。`,`${play}、${low.year} 年の ${multiple} 倍。`):say(`${play} on Steam.`,`共玩了 ${play}。`,`共玩了 ${play}。`,`${play}プレイ。`);
   txt(phrase,66,560+extra*.42,47,ink);
   const width=948/n,base=1095+extra;
   rows.forEach((r,i)=>{
    const x=66+i*width,h=(365+extra*.45)*r.seconds/high.seconds,c=r.seconds===high.seconds?accent:muted;
    box(x+10,base-h,width-20,h,c);txt(duration(r.seconds),x+width/2,base-h-25,40,c,width-15,'','center');
    txt(r.year,x+width/2,base+76,43,ink,width-12,'mono','center');
   });
   caption=flat?`${phrase} ${duration(total)}. `+say('A dead heat.','每年一样多。','每年一樣多。','毎年同じ時間。'):say(`My busiest Steam Replay was ${high.year}: ${play}. In ${low.year} I played ${duration(low.seconds)}. What was your peak year?`,`我玩得最多的是 ${high.year} 年，${play}。${low.year} 年只玩了 ${duration(low.seconds)}。你呢？`,`我玩得最多的是 ${high.year} 年，${play}。${low.year} 年只玩了 ${duration(low.seconds)}。你呢？`,`一番遊んだのは ${high.year} 年の ${play}。${low.year} 年は ${duration(low.seconds)}。あなたは？`);
  }else{
   txt(tr('IN ROTATION'),60,260,132,ink,960,'title');
   txt(say(`${games.length} ${games.length===1?'game':'games'} from my yearly Top 3`,`历年上榜前三的 ${games.length} 款游戏`,`歷年上榜前三的 ${games.length} 款遊戲`,`各年のトップ 3 に入った ${games.length} 本`),66,327,41,muted);
   const count=games.length,top=382,space=810+extra;
   function tile(item,x,y,w,h,i){
    const g=item.game,im=image(g);d.save();d.beginPath();d.rect(x,y,w,h);d.clip();
    if(im){const scale=Math.min(w/2,h/3),tw=2*scale,th=3*scale;crop(im,x+(w-tw)/2,y+(h-th)/2,tw,th,sample)}
    else{box(x,y,w,h,line);star(x+w/2,y+h*.36,Math.min(w,h)*.18,accent);txt(g.name,x+w/2,y+h*.78,Math.min(44,w*.15),ink,w-20,'','center')}
    if(im&&sample){box(x,y+h-58,w,58,bg);txt(g.name,x+w/2,y+h-16,32,ink,w-8,'','center')}
    d.restore();
   }
   // 按上榜记录累计时长排序，首位占两列两行，其余封面等比排列。
   const feature=count>=4,cols=feature?Math.ceil(Math.sqrt((count+3)*1.5*948/space)):Math.min(count,3);
   const gridRows=Math.ceil((count+(feature?3:0))/cols),gap=12;
   const w=Math.min((948-gap*(cols-1))/cols,(space-gap*(gridRows-1))/gridRows/1.5),h=w*1.5;
   const x=540-(cols*(w+gap)-gap)/2,y=top+(space-gridRows*(h+gap)+gap)/2;
   let cell=0;
   games.forEach((item,i)=>{if(!i&&feature){tile(item,x,y,2*w+gap,2*h+gap,i);return}
    while(feature&&Math.floor(cell/cols)<2&&cell%cols<2)cell++;
    tile(item,x+cell%cols*(w+gap),y+Math.floor(cell/cols)*(h+gap),w,h,i);cell++});
   const picks=games.slice(0,3).map(x=>x.game.name).join(locale==='en'?', ':'、');
   caption=say(`My Steam top picks from ${span}: ${picks}. Which one would you play again?`,`${span} 我在 Steam 常玩的是：${picks}。你想重玩哪一款？`,`${span} 我在 Steam 常玩的是：${picks}。你想重玩哪一款？`,`${span} に Steam でよく遊んだのは ${picks}。もう一度遊ぶならどれ？`);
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
