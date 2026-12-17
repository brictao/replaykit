import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const files=['stories','dna-copy','story-copy','insights'];
const source=files.map(f=>readFileSync(new URL(f+'.js',import.meta.url),'utf8')).join('\n');
const ctx={locale:'en',say:(...args)=>args[['en','zh-CN','zh-TW','ja'].indexOf(ctx.locale)]};
const {ReplayStories:S,ReplayInsights:I,dnaCopy,storyCopy}=runInNewContext(source+';({ReplayStories,ReplayInsights,dnaCopy,storyCopy})',ctx);
const keys=Object.keys({...dnaCopy,...storyCopy});assert.equal(keys.length,52);
for(const entry of Object.values({...dnaCopy,...storyCopy})){
 assert.equal(entry.length,3);for(const s of entry){assert.equal(s.split('|').length,4);assert(s.split('|').every(x=>x.trim()))}
}
const row=(year,h=120,shares=[40,20,14],extra={})=>({year,seconds:h*3600,games:12,ranking:shares.map((percent,i)=>({appid:String(i+1),name:'Game '+i,percent})),peak:{month:3,seconds:h*900},...extra});
const series=(...times)=>times.map((h,i)=>row(2022+i,h));
const options=(story,rows)=>I.matches(story,rows,S.facts(rows),s=>s/3600+' h',2026);
const scenarios=[series(100,99,101),series(2,12,3,1,100),series(1,2,4,8),series(9,5,2),series(1000,400,10,20),[row(2023,300,[96,2,1],{peak:{month:12,seconds:240*3600,appid:'1'},achievements:500,rare:100}),row(2024,90,[70,20,10])],[row(2024,1,[100],{peak:{month:1,seconds:360},games:1})],[row(2024,100,[51,41,8],{peak:{month:8,seconds:50*3600}})],[row(2024,50,[20,19,18],{games:21,newGames:20})],[row(2024,40,[14,9,8],{games:60,newGames:0})],series(10,20,30),series(20,80,20)];
const unique=series(90,50,100,60);for(const r of unique)for(const g of r.ranking)g.appid=r.year+g.appid;scenarios.push(unique);
const visits=row(2024);Object.assign(visits.ranking[0],{seconds:108000,sessions:10});Object.assign(visits.ranking[1],{seconds:1800,sessions:10});scenarios.push([visits]);
for(const lang of ['en','zh-CN','zh-TW','ja']){
 ctx.locale=lang;const found=new Set();
 for(const rows of scenarios)for(const story of ['dna','peak','evolution','wall']){
  const list=options(story,rows);assert.equal(list.length>0,S.facts(rows).available[story]);
  for(const o of list){found.add(o.key);assert.equal(new Set(o.lines).size,3);assert(!/undefined|NaN|Infinity|null/.test(JSON.stringify(o)),JSON.stringify(o));}
 }
 assert.deepEqual(keys.filter(k=>!found.has(k)),[]);console.log(lang,found.size,'种情景通过');
}
const gap=[row(2022,1),row(2024,100),row(2026,150)];
assert(!options('evolution',gap).some(o=>['jump','rise'].includes(o.key)));
assert(!options('dna',gap).some(o=>o.key==='comeback'));
const missing=[row(2023,30,[40],{seconds:null,newGames:null})];
assert(!options('dna',missing).some(o=>['tourist','nostalgia'].includes(o.key)));
assert.equal(options('yearbook',gap).length,0);
assert(!options('peak',[row(2024)]).some(o=>o.key==='solo'));
assert(!options('dna',[row(2024,60,[89.99])]).some(o=>o.key==='one'));
assert(options('dna',[row(2024,60,[90])]).some(o=>o.key==='one'));
