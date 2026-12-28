'use strict';
// An entry in the concordance is a reference, not necessarily a separate human being.
function makeAtlas(base,witnesses,names,epochs,anchors) {
 const cast=base.concat(witnesses), byId=Object.fromEntries(cast.map(n=>[n.id,n]));
 const registry=[],graph=new Map(),records=cast.slice();

 for(const n of cast){
   if(n.t>=258)n.t=+(255+(n.t-258)*.8).toFixed(3);
   if(n.id==='moses')n.t=128.85;
   if(n.id==='gen_gomer')n.t=82.105;
   if(n.id==='gen_japheth_2')n.t=82.11;
   if(n.id==='mary')n.desc='마리아는 갈릴리 나사렛에서 천사의 소식을 들었습니다. 엘리사벳의 친족이며, 다윗 가문의 요셉과 약혼했습니다.';
   if(n.id==='cain')n.desc='가인은 아벨을 죽인 뒤 놋 땅에 살며 에녹을 낳았습니다. 가인의 사망 시점은 기록되지 않았습니다.';
   n.kind='person';n.entries=[];
 }
 const actTimes=[0,31,75,85,115,129,135,150,163,181,233,255];
 for(let i=0;i<names.length;i++){
   const [name,eng,ref,book]=names[i],[t,key,kind,links,era]=epochs[i];
   if(key&&!byId[key])throw Error('Unknown cast id '+key);
   let node=byId[key];
   if(!node){
     node={id:'r'+i,name,ref,t,kind,era,act:actTimes.filter(v=>v<=t).length,group:'entry',entries:[],
       desc:era+' · '+({symbol:'본문의 호칭 또는 상징',alias:'같은 인물의 다른 이름',parable:'비유 속 인물',uncertain:'연대 미상 · 본문에 따른 배치'}[kind]||'성경에 기록된 장면')};
     byId[node.id]=node;records.push(node);
   }
   const entry={name,eng,ref,book,i,t:node.t,id:node.id,kind,links,era};
   registry.push(entry);node.entries.push(i);node.era??=era;
 }
 const connect=(a,b,rel,ref,level,source=null)=>{
   if(!a||!b||a===b)return;
   if(!graph.has(a))graph.set(a,new Map());
   const row=graph.get(a),old=row.get(b);
   if(!old||old.level<level)row.set(b,{node:b,rel,ref,level,source});
 };
 for(const e of registry){
   for(const [idx,rel] of e.links){
     const other=registry[idx];
     if(other)connect(byId[e.id],byId[other.id],rel,other.ref,2);
   }
 }
 for(const n of records){
   if(!n.parent||n.id==='jesus')continue;
   const p=byId[n.parent];
   connect(n,p,'윗대',n.ref,1);connect(p,n,'다음 세대',n.ref,1);
 }
 const pairs=[...anchors,['heli','joseph','누가의 계보','눅 3:23'],['neri','shealtiel','누가의 계보','눅 3:27'],
  ['joseph','jesus','가족 · 요셉의 돌봄','마 1:20–25'],['mary','jesus','어머니와 아들','마 1:16'],
  ['nt_elizabeth','mary','친족','눅 1:36'],['joseph','mary','약혼','눅 1:27']];
 for(const n of records)if(n.group==='heal')pairs.push(['jesus',n.id,'만남',n.ref]);
 for(const [left,right,rel,ref] of pairs){
   const a=byId[left],b=byId[right]; if(!a||!b)continue;
   connect(a,b,rel,ref,3,a);connect(b,a,rel,ref,3,a)
 }
 for(const n of records){
   n.kin=[...(graph.get(n)?.values()||[])].sort((a,b)=>b.level-a.level||Math.abs(a.node.t-n.t)-Math.abs(b.node.t-n.t));
   if(n.kind==='symbol'||n.kind==='alias'||n.kind==='parable')n.annotation=true;
 }
 const byTime=(a,b)=>a.t-b.t;
 records.sort(byTime);cast.sort(byTime);
 return {records,cast,registry,byId,actTimes,anchors:pairs};
}

// Internal times are the original film cues. The year readout is separate from world distance.
function lineageClock(people){
 const lives=people.filter(n=>n.from!=null&&n.to!=null).sort((a,b)=>a.from-b.from);
 const keys=lives.map(n=>[n.t,n.from]).concat([
  [41.2,930],[44.3,987],[75,1648],[75.5,1651],[76,1656],[81.9,1657],
  [95.7,2006],[109,2158],[112.6,2183],[115,2244],[119,2315]
 ]).sort((a,b)=>a[0]-b[0]);
 function at(x,k){
   let i=keys.findIndex(row=>row[k]>=x);
   if(i<0)return keys.at(-1)[1-k];if(!i)return keys[0][1-k];
   const a=keys[i-1],b=keys[i];
   return a[1-k]+(x-a[k])/(b[k]-a[k])*(b[1-k]-a[1-k]);
 }
 const raw=t=>at(t,0),year=t=>Math.floor(raw(t)+1e-8),time=y=>at(y,1);
 const alive=t=>lives.filter(n=>n.t<=t&&year(t)<n.to);
 return {lives,raw,year,time,alive};
}
