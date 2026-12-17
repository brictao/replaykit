'use strict';
// 每条规则只保留一个有证据的代表例，重新选年份后重新计算。数值不从展示文本反推时长。
const ReplayInsights=(()=>{
 const hour=3600,id=g=>g.appid||'name:'+g.name;
 const pct=g=>g?.percent??(/^\d+(?:\.\d+)?%$/.test(g?.share)?parseFloat(g.share):null);
 const top=r=>r.ranking?.[0];
 const ratio=v=>v>0&&v<.001?'<0.1%':v<1&&v>=.9995?'>99.9%':Number((100*v).toFixed(1))+'%';
 const pick=(rows,score)=>rows.reduce((a,b)=>!a||score(b)>score(a)?b:a,null);
 const consecutive=rs=>rs.every((r,i)=>!i||r.year===rs[i-1].year+1);
 const range=rs=>rs[0].year+' → '+rs.at(-1).year;
 function matches(story,rows,info,duration,now=new Date().getUTCFullYear()){
  if(!rows.length||story==='yearbook')return [];
  const {games,leader,best,total}=info,n=rows.length,list=[];
  const add=(key,value,label,subject,stat,game)=>{
   const copy=(story==='dna'?dnaCopy:storyCopy)[key];
   const [title,fun,warm]=copy.map(s=>say(...s.split('|')));
   list.push({key,title,value,label,subject,stat,game,lines:[fun,warm,stat]});
  };
  const highest=pick(rows,r=>r.seconds),lowest=pick(rows,r=>-r.seconds),last=rows.at(-1);
  const mean=total/n,cv=total?Math.sqrt(rows.reduce((s,r)=>s+(r.seconds-mean)**2,0)/n)/mean:Infinity;
  const pairs=rows.slice(1).map((r,i)=>[rows[i],r]).filter(consecutive);
  const years=say('reports','份年报','份回顧','年分'),time=r=>duration(r.seconds);
  const span=range(rows),gameCount=r=>r.games+say(' games',' 款游戏',' 款遊戲',' 本');
  const series=rs=>rs.map(r=>r.year).join(' / ');
  const atMonth=r=>locale==='en'?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][r.peak.month-1]+' '+r.year:`${r.year}年${r.peak.month}月`;
  const annual=(r,label)=>r.year+' · '+label;
  const peakShare=r=>ratio(r.peak.seconds/r.seconds);
  const delta=(a,b)=>`${a.year}: ${time(a)} → ${b.year}: ${time(b)}`;
  const spreads=()=>say('Variation: ','时长变异系数：','時數變異係數：','変動係数：')+ratio(cv);
  if(story==='dna'){
   const shareLabel=say('of annual playtime','年度时长占比','年度時數佔比','年間プレイ時間の割合');
   const inChart=say('annual Top 3','年度前三','年度前三','年間トップ3');
   const single=(key,r,g=top(r))=>add(key,pct(g)+'%',annual(r,shareLabel),g.name,gameCount(r)+' · '+say('No. 1 by time','时长排名第一','時數排名第一','プレイ時間1位'),g);
   const most=(test,score)=>pick(rows.filter(test),score);
   if(leader?.pct>=90)single('one',leader.row);
   const regular=most(r=>pct(top(r))>=60&&pct(top(r))<90,r=>pct(top(r)));
   if(regular)single('specialist',regular);
   const ranked=pick(games,x=>x.years.size);
   if(ranked?.years.size>=3){
    const {years:ys,game}=ranked;
    add(ys.size>=5?'eternal':'loyal',ys.size+' / '+n,inChart,game.name,[...ys].join(' · '),game);
   }
   const wins=games.map(x=>({g:x.game,rs:rows.filter(r=>top(r)&&id(top(r))===id(x.game))}));
   const champion=pick(wins,x=>x.rs.length);
   if(champion?.rs.length>=2)add('crown',champion.rs.length+' / '+n,say('Annual No. 1','年度第一','年度第一','年間1位'),champion.g.name,series(champion.rs),champion.g);
   const yearFact=(key,r,value,label,stat)=>add(key,value,annual(r,label),say('Steam Replay ','Steam 年报 ','Steam 回顧 ','Steam リプレイ ')+r.year,stat,top(r));
   for(const [key,field,min,label] of [['rare','rare',100,say('rare achievements','稀有成就','稀有成就','レア実績')],['hunter','achievements',500,say('achievements','解锁成就','解鎖成就','解除した実績')]]){
    const r=most(r=>r[field]>=min,r=>r[field]);if(r)yearFact(key,r,r[field],label,gameCount(r));
   }
   const burst=most(r=>r.peak?.seconds>=200*hour&&r.peak.seconds<=r.seconds,r=>r.peak.seconds);
   if(burst)add('binge',time(burst.peak),say('Peak month','巅峰月份','巔峰月份','ピーク月'),atMonth(burst),peakShare(burst)+' · '+shareLabel,top(burst));
   const season=most(r=>r.seconds>0&&r.peak?.seconds>=r.seconds*.6&&r.peak.seconds<=r.seconds,r=>r.peak.seconds/r.seconds);
   if(season)add('seasonal',peakShare(season),shareLabel,atMonth(season),time(season.peak)+' / '+time(season),top(season));
   if(highest.seconds>=1000*hour)yearFact('marathon',highest,time(highest),say('playtime','游戏时长','遊戲時數','プレイ時間'),gameCount(highest));
   const quiet=most(r=>r.seconds>0&&r.seconds<10*hour,r=>-r.seconds);
   if(quiet)yearFact('tourist',quiet,time(quiet),say('playtime','游戏时长','遊戲時數','プレイ時間'),gameCount(quiet));
   const prior=rows.filter(r=>r.year===now-2||r.year===now-1),past=most(r=>r.year<now-2&&r.seconds>0,r=>r.seconds);
   if(past&&prior.length===2&&prior.every(r=>r.seconds>0&&r.seconds<=past.seconds*.1))add('retired','≤10%',say(`of ${past.year} playtime`,`${past.year} 年时长的比例`,`${past.year} 年時數的比例`,`${past.year}年との比較`),range(prior),prior.map(r=>`${r.year}: ${time(r)}`).join(' · '),top(past));
   const back=pick(pairs.filter(([a,b])=>a.seconds>0&&b.seconds>=a.seconds*4&&b.seconds-a.seconds>=50*hour&&a.seconds<50*hour),([a,b])=>b.seconds/a.seconds);
   if(back)add('comeback',Number((back[1].seconds/back[0].seconds).toFixed(1))+'×',say('Playtime rebound','时长回升','時數回升','プレイ時間の回復'),range(back),delta(...back),top(back[1]));
   const trio=rows.map((r,i)=>rows.slice(i,i+3)).find(rs=>rs.length===3&&consecutive(rs)&&rs.every(r=>r.seconds>0&&r.seconds<50*hour));
   if(trio)add('casual','<'+duration(50*hour),say('Each year','每年游玩','每年遊玩','毎年のプレイ時間'),range(trio),trio.map(time).join(' · '),top(trio[2]));
   if(n>=3&&cv<.10)add('steady',time({seconds:mean}),say('Average per report','所选年均时长','所選年均時數','年平均'),span,spreads(),top(highest));
   for(const [key,count,limit] of [['hopper',50,15],['explorer',20,25]]){
    const r=most(r=>r.games>=count&&pct(top(r))>0&&pct(top(r))<limit,r=>r.games);
    if(r)yearFact(key,r,r.games,say('games played','玩过的游戏','玩過的遊戲','プレイしたゲーム'),say('Top game: ','第一名占比：','第一名佔比：','1位の割合：')+pct(top(r))+'%');
   }
   for(const key of ['nostalgia','fresh']){
    const r=most(r=>Number.isInteger(r.newGames)&&r.newGames>=0&&r.newGames<=r.games&&(key==='fresh'?r.games>=20&&r.newGames>.9*r.games:r.games>=10&&r.newGames<.1*r.games),r=>r.games);
    if(r)yearFact(key,r,ratio(r.newGames/r.games),say('new to me','新玩游戏占比','新玩遊戲佔比','初プレイの割合'),`${r.newGames} / ${gameCount(r)}`);
   }
   const dual=most(r=>{const [a,b]=(r.ranking||[]).map(pct);return a>30&&b>30&&a+b>90&&a+b<=100},r=>pct(top(r))+pct(r.ranking[1]));
   if(dual){const [a,b]=dual.ranking;add('duo',Number((pct(a)+pct(b)).toFixed(2))+'%',annual(dual,say('Top 2 combined','前两名合计','前兩名合計','上位2本の合計')),a.name+' + '+b.name,`${pct(a)}% + ${pct(b)}%`,a)}
   const even=most(r=>{const p=(r.ranking||[]).map(pct);return p.length===3&&p.every(x=>x>0)&&Math.max(...p)-Math.min(...p)<=3},r=>pct(top(r)));
   if(even)yearFact('balance',even,even.ranking.map(g=>pct(g)+'%').join(' / '),inChart,say('Spread ≤ 3 percentage points','时长占比相差不超过 3 个百分点','時數佔比相差不超過 3 個百分點','プレイ時間の差は3ポイント以内'));
   const sessions=rows.flatMap(r=>(r.ranking||[]).filter(g=>g.seconds>0&&g.sessions>=10).map(g=>({r,g,avg:g.seconds/g.sessions})));
   for(const key of ['longplay','quick']){
    const hit=pick(sessions.filter(x=>key==='quick'?x.avg<1200:x.avg>=10800),x=>key==='quick'?-x.avg:x.avg);
    if(hit)add(key,duration(hit.avg),annual(hit.r,say('Average per session','单次平均时长','每次平均時數','1回の平均')),hit.g.name,say('Total: ','累计：','累計：','合計：')+time(hit.g),hit.g);
   }
   if(leader&&!list.some(x=>['one','specialist','loyal','eternal','explorer'].includes(x.key)))single('regular',leader.row);
  }else if(story==='peak'&&best){
   const p=best.peak,when=atMonth(best),part=ratio(p.seconds/total),annualPart=peakShare(best);
   const game=p.appid&&games.find(x=>String(x.game.appid)===String(p.appid))?.game;
   const put=(key,stat)=>add(key,time(p),when,game?.name||'Steam',stat,game);
   const yearLine=`${best.year} · ${annualPart} ${say('of annual playtime','年度时长','年度時數','年間プレイ時間')}`;
   const totalLine=`${part} · ${n} ${years} · ${duration(total)}`;
   if(n>1&&p.seconds>total-best.seconds)put('record',say('All other years: ','其余年份合计：','其餘年份合計：','他の年の合計：')+duration(total-best.seconds));
   if(game)put('solo',game.name+' · 100%');
   if(p.seconds>=.45*total&&p.seconds<=.55*total)put('half',totalLine);
   if(p.seconds>=.6*best.seconds)put('packed',yearLine);
   if(p.seconds>=200*hour)put('epic',say('Daily average: ','当月日均：','當月日均：','1日平均：')+duration(p.seconds/new Date(Date.UTC(best.year,p.month,0)).getUTCDate()));
   if(p.seconds<10*hour)put('light',yearLine);
   if(p.month===1)put('jan',yearLine);
   if(p.month===12)put('dec',yearLine);
   if(p.month>=6&&p.month<=8)put('summer',yearLine);
   put('month',totalLine);
  }else if(story==='evolution'&&total&&n>1){
   const put=(key,value,label,stat)=>add(key,value,label,span,stat);
   const trend=rows.slice(1).map((r,i)=>Math.sign(r.seconds-rows[i].seconds));
   const counts=`${n} ${years} · ${duration(total)}`;
   const route=(key,rs)=>put(key,range(rs),delta(rs[0],rs.at(-1)),counts);
   if(cv<.1)put('flat',duration(mean),say('Annual average','年均时长','年均時數','年平均'),spreads());
   if(consecutive(rows)&&trend.every(x=>x>0))route('rise',rows);
   if(consecutive(rows)&&trend.every(x=>x<0))route('fall',rows);
   const turn=rows.find((r,i)=>i&&i<n-1&&consecutive(rows.slice(i-1,i+2))&&trend[i-1]<0&&trend[i]>0);
   if(turn){const next=rows[rows.indexOf(turn)+1];put('bounce',next.year,delta(turn,next),say('Rebound: +','回升：+','回升：+','増加：+')+duration(next.seconds-turn.seconds))}
   if(lowest.seconds<Math.min(rows[0].seconds,last.seconds))put('valley',lowest.year,time(lowest),delta(rows[0],last));
   if(trend.filter((x,i)=>x*trend[i-1]<0).length>=2)put('wave',duration(total),`${n} ${years}`,delta(lowest,highest).replace('→','/'));
   for(const key of ['jump','drop']){
    const pair=pick(pairs.filter(([a,b])=>key==='jump'?b.seconds>=2*a.seconds:b.seconds<=.5*a.seconds),([a,b])=>Math.abs(b.seconds-a.seconds));
    if(pair)put(key,pair[1].year,delta(...pair),say('Change: ','时长变化：','時數變化：','変化：')+(key==='jump'?'+':'−')+ratio(Math.abs(pair[1].seconds/pair[0].seconds-1)));
   }
   if(rows.filter(r=>r.seconds===highest.seconds).length===1){
    const extra=highest.seconds>=1.1*lowest.seconds?`${Number((highest.seconds/lowest.seconds).toFixed(1))}× ${say('my ','','','')}${lowest.year}${say(' playtime',' 年的时长',' 年的時數','年のプレイ時間')}`:counts;
    put(highest===last?'latest':highest===rows[0]?'early':'middle',highest.year,time(highest),extra);
   }
   put('journey',duration(total),`${n} ${years}`,say('Annual average: ','年均：','年均：','年平均：')+duration(mean));
  }else if(story==='wall'&&games.length){
   const size=games.length,common=pick(games,x=>x.years.size),hits=rows.reduce((sum,r)=>sum+(r.ranking?.length||0),0);
   const put=(key,stat)=>add(key,size,say('Unique Top 3 games','历年上榜游戏','歷年上榜遊戲','トップ3に入ったゲーム'),span,stat);
   const repeated=common.game.name+` · ${common.years.size}/${n} `+years;
   if(size===1)put('only',common.game.name);
   if(n>1&&common.years.size===n)put('repeat',repeated);
   if(n>1&&hits===size&&rows.every(r=>r.ranking?.length===Math.min(3,r.games)))put('change',`${n} ${years} · `+say('No repeats','没有重复上榜','沒有重複上榜','重複なし'));
   if(size>=10)put('many',`${size} / ${hits} `+say('unique picks','个上榜席位，按游戏去重','個上榜席位，按遊戲去重','枠で重複を除いた本数'));
   if(common.years.size>1)put('again',repeated);
   put('wall',`${n} ${years} · ${size} `+say(size===1?'title':'titles','款上榜游戏','款上榜遊戲','本'));
  }
  return list;
 }
 return {matches};
})();
