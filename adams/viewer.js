'use strict';
async function loadChart(){
 const read=async file=>{const r=await fetch(file,{cache:'no-cache'});if(!r.ok)throw Error(file);return r.json()};
 const [chart,ko]=await Promise.all([read('layout.json'),read('ko.json')]);
 const keys=chart.labels.map(l=>l[4]);
 const clean=s=>s.replace(/\s+/g,' ').trim();
 // Keep hand-set line breaks unless an editor changes the translation.
 chart.labels.forEach(l=>{
  const t=ko['표기'][l[4]]||l[7].join(' ');
  if(clean(t).replace(/ /g,'')!==clean(l[7].join('')).replace(/ /g,'')){
   const size=Math.max(3,Math.min(l[6],Math.sqrt(.71*(l[2]-2)*l[3]/Math.max(1,t.length))));
   const lines=[],max=Math.max(1,Math.floor((l[2]-2)/size));
   let line='';
   for(const word of clean(t).split(' ')){
    if(line&&(line+' '+word).length>max){lines.push(line);line=''}
    line=line?line+' '+word:word
   }
   if(line)lines.push(line);
   l[7]=lines;l[6]=Math.min(size,l[3]/lines.length/1.21)
  }
  l[4]=t
 });
 chart.notes=chart.tiles.map((_,i)=>{
  const key=String(Math.floor(i/6)+1).padStart(2,'0')+String.fromCharCode(65+i%6);
  const row=ko['해설'][key];return [row['제목'],row['본문']]
 });
 return {chart,keys};
}
function runChart({chart,keys}){
const files=null;
const $=id=>document.getElementById(id),cv=$('stage'),mini=$('minimap'),ctx=cv.getContext('2d',{alpha:false}),mc=mini.getContext('2d'),{names,labels,tiles,notes,edges,short}=chart;
const H=5347/4,W=50195/4,clamp=(n,l,h)=>Math.max(l,Math.min(n,h)),map=new Map(),pin=new Map(),fmt=i=>String(i+1).padStart(2,'0');
let u=0,v=0,dpr=1,mw=0,mh=0,cx=0,cy=0,s=1,ko=true,selected=-1,reading=-1,hover=-1,visible=[],pending=0,tick=0,active=-2,moved=false,start=null,gesture=null,hashTimer,zoomFull=false,loaded=false;
const full=()=>Math.min(u/W,v/H), panel=x=>x>=W?9:clamp(edges.findIndex(z=>z>x)-1,0,9);
const tileAt=(x,y)=>{let i=panel(x);return i*6+2*clamp(Math.floor(y/446),0,2)+(x>=edges[i]+626?1:0)};
const grouped=Array.from({length:60},()=>[]);
labels.forEach(([x,y],j)=>grouped[tileAt(x,y)].push(j));
for(const arr of grouped)arr.sort((a,b)=>Math.floor(labels[a][1]/12)-Math.floor(labels[b][1]/12)||labels[a][0]-labels[b][0]);
const at=(x,y)=>[cx+(x-u/2)/s,cy+(y-v/2)/s];
const xy=e=>{let b=cv.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
function schedule(){if(!pending)pending=requestAnimationFrame(paint)}
function bounded(){
 s=clamp(s,full(),12);
 let a=Math.min(u/2/s,W/2),b=Math.min(v/2/s,H/2);
 cx=clamp(cx,a,W-a);cy=clamp(cy,b,H-b);
}
function fragment(){
 let parts=[Math.round(cx),Math.round(cy),s.toFixed(4),+ko];
 if(reading>=0){parts.push(reading);if(selected>=0)parts.push(keys[selected])}
 return parts.join('/')
}
function change(){bounded();schedule();clearTimeout(hashTimer);hashTimer=setTimeout(()=>{
 const h=fragment();
 try{history.replaceState(null,'','#'+h)}catch{}
},350)}
function get(id){
 const old=map.get(id);if(old){old.time=performance.now();return old.ready?old.img:null}
 const img=new Image(),r={img,ready:false,time:performance.now()};map.set(id,r);
 if(id.startsWith('p')&&id!=='p0')img.fetchPriority='low';img.decoding='async';img.onload=()=>{r.ready=true;loaded=true;schedule()};
 img.onerror=()=>{
  if(!r.retried){r.retried=true;setTimeout(()=>{img.src='maps/'+id+'.webp?retry=1'},1000);return}
  r.failed=true;schedule()
 };
 img.src=files?files[id]:'maps/'+id+'.webp';return null;
}
function navCurrent(idx,scroll=false){
 if(active===idx&&!scroll)return;
 active=idx;const el=$('nav');
 for(let [j,b] of [...el.children].entries())b.setAttribute('aria-current',j-1===idx?'true':'false');
 const on=el.children[idx+1];if(!on)return;
 if(on.offsetLeft+on.offsetWidth>el.scrollLeft+el.offsetWidth||on.offsetLeft<el.scrollLeft)
  el.scrollTo({left:on.offsetLeft-el.clientWidth/2+on.offsetWidth/2,behavior:'instant'});
}
function resize(){
 const r=cv.getBoundingClientRect(),m=mini.getBoundingClientRect();dpr=Math.min(2.5,window.devicePixelRatio||1);
 u=r.width;v=r.height;mw=m.width;mh=m.height;
 if(!u||!v)return;
 for(let [can,w,h] of [[cv,u,v],[mini,mw,mh]]){
  can.width=Math.round(w*dpr);can.height=Math.round(h*dpr)
 }
 if(zoomFull)s=full();
 change()
}
function drawMini(l,t,r,b){
 mc.setTransform(dpr,0,0,dpr,0,0);mc.fillStyle='#8c774a';mc.fillRect(0,0,mw,mh);
 for(let i=0;i<10;i++){
  let im=get('p'+i);if(im)mc.drawImage(im,0,30,im.width,im.height-60,i*mw/10,0,mw/10+.4,mh)
 }
 let a=clamp(l/W*mw,0,mw),y=clamp(t/H*mh,0,mh),w=Math.max(3,Math.min(mw,r/W*mw)-a),h=Math.max(3,Math.min(mh,b/H*mh)-y);
 mc.fillStyle='rgba(12,31,23,.55)';mc.beginPath();mc.rect(0,0,mw,mh);mc.rect(a,y,w,h);mc.fill('evenodd');mc.lineWidth=2;mc.strokeStyle='#fff8ce';mc.strokeRect(a+1,y+1,Math.max(2,w-2),Math.max(2,h-2));
}
function paint(){
 pending=0;if(!u||!v)return;
 const [l,t]=at(0,0),[r,b]=at(u,v),z=s*dpr,area=tileAt(cx,cy),p=panel(cx);
 navCurrent(s<=full()*1.01?-1:p);
 $('zoomValue').textContent=Math.max(1,Math.round(s*25))+'%';
 $('chapter').innerHTML='<i>'+fmt(p)+String.fromCharCode(65+area%6)+'</i>'+short[p]+' · 해설';
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#202d27';ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(z,0,0,z,-l*z,-t*z);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 let failed=false,wait=0;
 for(let i=0;i<10;i++){
  if(edges[i+1]<=l||edges[i]>=r)continue;
  let im=get('p'+i);
  if(im)ctx.drawImage(im,edges[i],0,edges[i+1]-edges[i]+.45/z,H);
 }
 if(z>=.67 && (r-l)<4600){
  for(let [id,x,y,w,h] of tiles){
   if(x+w<=l||x>=r||y+h<=t||y>=b)continue;
   let im=get(id);
   if(im)ctx.drawImage(im,x,y,w+.38/z,h+.38/z);
   else if(map.get(id).failed)failed=true;else wait++
  }
 }
 let keep=14;
 if(map.size>keep+10){
  const all=[...map].filter(([id,e])=>id.length===3&&e.ready).sort((a,b)=>b[1].time-a[1].time);
  for(let [id,val] of all.slice(keep))if(performance.now()-val.time>300)map.delete(id)
 }
 $('status').hidden=loaded&&!failed;
 if(failed)$('status').textContent='고해상도 조각을 불러올 수 없어 미리보기를 표시합니다.';
 visible=[];
 if(ko&&s>=.45){
  ctx.textAlign='center';ctx.textBaseline='alphabetic';
  for(let j=0;j<labels.length;j++){
   const [x,y,w,h,txt,f,sz,lines,bg]=labels[j];
   if(x+w/2<l||x-w/2>r||y+h/2<t||y-h/2>b)continue;
   visible.push(j);
   ctx.fillStyle='#'+bg;ctx.fillRect(x-w/2,y-h/2,w,h);
   ctx.fillStyle='#21180f';
   ctx.font=(f==='B'?'700 ':'500 ')+sz+'px Adams, AppleMyungjo, Batang, serif';
   for(let m=0;m<lines.length;m++)ctx.fillText(lines[m],x,y+(m-(lines.length-1)/2)*sz*1.21+sz*.342,w-2);
   if(j===selected||j===hover){
    ctx.strokeStyle=j===selected?'#9b3114':'#355542';ctx.lineWidth=2/s;ctx.strokeRect(x-w/2,y-h/2,w,h);
   }
  }
 }
 if(ko&&s<.45){
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const tw=(edges[1]-edges[0])*s,step=Math.max(1,Math.ceil(83/tw));
  const off=clamp((-t*s)-31,6,Math.max(6,v-32));
  ctx.font='700 15px Adams, serif';ctx.textAlign='center';ctx.textBaseline='middle';
  for(let i=0;i<10;i+=step){
   const center=((edges[i]+edges[i+1])/2-l)*s;
   if(center<0||center>u)continue;
   const label=fmt(i)+' '+short[i],bw=Math.min(tw*step-4,104);
   const anchor=clamp(center,bw/2+4,u-bw/2-4);
   ctx.fillStyle='rgba(21,59,49,.94)';ctx.fillRect(anchor-bw/2,off,bw,26);
   ctx.fillStyle='#fff2ca';ctx.fillText(label,anchor,off+13,bw-8)
  }
 }
 drawMini(l,t,r,b);
}
function find(x,y){
 let [a,b]=at(x,y);for(let i of visible){let [l,t,w,h]=labels[i];if(Math.abs(l-a)<=w/2&&Math.abs(t-b)<=h/2)return i}return -1
}
function go(x,y,z,all=false){zoomFull=all;cx=x;cy=y;s=z;hover=-1;change()}
function zoom(q,x=u/2,y=v/2){let [a,b]=at(x,y),m=clamp(q*s,full(),12);go(a-(x-u/2)/m,b-(y-v/2)/m,m)}
function closeRead(){reading=-1;selected=-1;$('reading').hidden=true;$('read').setAttribute('aria-expanded','false');change()}
function section(n,point=-1){
 reading=clamp(n,0,59);selected=point;let p=Math.floor(reading/6);
 $('chName').textContent=fmt(p)+String.fromCharCode(65+reading%6)+'  /  '+names[p];
 $('tileName').textContent=notes[reading][0];$('quote').textContent=selected>=0?labels[selected][4]:'';
 $('explain').textContent=notes[reading][1];
 $('reading').hidden=false;$('reading').scrollTop=0;$('read').setAttribute('aria-expanded','true');
 const bucket=grouped[reading];
 $('catalog').open=false;
 $('catalogTitle').textContent='한글 모아 읽기  ·  '+bucket.length+'곳';
 $('entries').replaceChildren();
 for(const j of bucket){
  const entry=document.createElement('button');
  entry.textContent=labels[j][4];entry.onclick=()=>centerMatch(j);
  $('entries').append(entry)
 }
 $('before').disabled=reading===0;$('after').disabled=reading===59;change()
}
function goTile(id,explain=false){
 const [,x,y,w,h]=tiles[id],z=clamp(Math.min(u/(w*1.03),v/(h*1.03)),Math.max(.53,v/840,u/2420),4);
 go(x+w/2,y+h/2,z);if(explain)section(id);else closeRead()
}
function centerMatch(j){
 const [x,y,w,h,txt,f,sz]=labels[j];koMode(true);const narrow=u<=720;
 const cover=narrow?0:Math.min(415,u*.53);let z=clamp(Math.min((u-cover-48)/(w+9),v*.65/(h+9),Math.max(3.45,21/sz)),.56,7);
 go(x-cover/(2*z),y+(narrow?v*.22/z:0),z);section(tileAt(x,y),j);
}
function startView(){
 closeRead();let z=Math.min(u/701,v/441);z=clamp(z,.98,3.4);
 go(u/(2*z)+57,Math.max(275,v/2/z+27),z)
}
function jump(i){
 closeRead();if(i===-1)go(W/2,H/2,full(),true);
 else {const xs=[397,1697,3205,4130,5520,6978,7905,9242,10850,11798],ys=[280,300,383,350,373,355,348,620,532,428];
 go(xs[i],ys[i],clamp(Math.min(u/915,v/592),.79,2.5))}
 navCurrent(i,true)
}
function koMode(val){ko=val;$('ko').setAttribute('aria-pressed',String(ko));$('en').setAttribute('aria-pressed',String(!ko));if(!ko)closeRead();change()}
for(let i=-1;i<10;i++){
 const el=document.createElement('button');el.innerHTML='<b>'+(i<0?'1881':fmt(i))+'</b>'+(i<0?'전체 보기':short[i]);
 el.title=i<0?'전체 연대표':names[i];el.onclick=()=>jump(i);$('nav').append(el)
}
$('ko').onclick=()=>koMode(true);$('en').onclick=()=>koMode(false);
$('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(1/1.4);
$('home').onclick=startView;$('close').onclick=closeRead;
$('chapter').onclick=$('read').onclick=()=>reading<0?section(tileAt(cx,cy)):closeRead();
$('before').onclick=()=>goTile(reading-1,true);$('after').onclick=()=>goTile(reading+1,true);
$('return').onclick=()=>{if(selected<0)goTile(reading);else{let [x,y,w,h]=labels[selected];go(x,y,Math.min(5,u/(w+28),v/(h+25)));closeRead()}};
$('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('app').requestFullscreen()}catch{$('app').classList.toggle('wide');resize()}};
$('guide').onclick=()=>$('help').showModal();$('dismiss').onclick=()=>$('help').close();
$('scope').textContent='1881년판 인쇄본에 한글 표기 '+labels.length.toLocaleString('ko-KR')+'곳과 구역 해설 60편을 더했습니다. 원문 중 긴 설명은 축약하고 일부 작은 글씨와 연도는 영문 그대로 두었습니다. 한글 표기는 확대했을 때 나타납니다.';
cv.addEventListener('wheel',e=>{e.preventDefault();let [x,y]=xy(e);zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?.045:e.ctrlKey?.012:.0017),-.55,.55)),x,y)},{passive:false});
cv.addEventListener('pointerdown',e=>{
 if(e.button>0)return;cv.setPointerCapture(e.pointerId);pin.set(e.pointerId,xy(e));hover=-1;
 if(pin.size===1){start=[...xy(e),cx,cy];moved=false;gesture=null}
 if(pin.size===2){let [[a,b],[c,d]]=[...pin.values()];gesture=[Math.max(1,Math.hypot(c-a,d-b)),s,...at((a+c)/2,(b+d)/2)];moved=true}
});
cv.addEventListener('pointermove',e=>{
 let [x,y]=xy(e);if(!pin.has(e.pointerId)){if(e.pointerType==='mouse'){let j=find(x,y);if(j!==hover){hover=j;cv.style.cursor=j<0?'grab':'pointer';schedule()}}return}
 pin.set(e.pointerId,[x,y]);
 if(pin.size===2&&gesture){
  let [[a,b],[c,d]]=[...pin.values()];let z=clamp(gesture[1]*Math.hypot(c-a,d-b)/gesture[0],full(),12);go(gesture[2]-((a+c-u)/2)/z,gesture[3]-((b+d-v)/2)/z,z);
 }else if(pin.size===1&&start){
  if(Math.hypot(x-start[0],y-start[1])>4)moved=true;
  if(moved)go(start[2]-(x-start[0])/s,start[3]-(y-start[1])/s,s);
 }
});
function up(e){
 if(!pin.has(e.pointerId))return;pin.delete(e.pointerId);
 if(pin.size===1){start=[...[...pin.values()][0],cx,cy];gesture=null;return}
 if(!moved&&e.type==='pointerup'){
  const [x,y]=xy(e);const j=find(x,y);
  if(j>=0)section(tileAt(labels[j][0],labels[j][1]),j);
  else if(reading>=0)closeRead();
  else if(s<.46){let [a,b]=at(x,y);go(a,b,clamp(u/808,.74,2.1))}
 }
 start=null;gesture=null
}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('dblclick',e=>{closeRead();zoom(1.75,...xy(e))});
function seek(e){
 const rect=mini.getBoundingClientRect();let x=(e.clientX-rect.left)/mw*W,y=(e.clientY-rect.top)/mh*H;
 go(x,y,Math.max(s,.89));closeRead()
}
mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);seek(e)};
mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))seek(e)};
const alias={'아담':'아담','하와':'하와','이브':'하와','adam':'아담','noah':'노아','abraham':'아브라함','jesus':'예수','moses':'모세','솔로몬왕':'솔로몬','아브람':'아브라','바벨론':'바빌론','여호수아':'여호수아','앗수르':'아시리아','바벨탑':'바벨탑','다윗왕':'다윗','이집트':'이집트','애굽':'이집트','예수님':'예수','느부갓네살왕':'느부갓네살'};
const norm=x=>x.toLowerCase().replace(/[\s,·.·\-]/g,'');
const index=labels.map((l,j)=>[norm(l[4]),j]);let q=$('query'),res=$('results');
function search(){
 const key=norm(q.value);res.replaceChildren();res.hidden=!key;if(!key)return;
 let val=Object.prototype.hasOwnProperty.call(alias,key)?alias[key]:key;
 let list=index.filter(([a])=>a.includes(val)||a.includes(key)).sort((a,b)=>(a[0].startsWith(val)?0:1000)+a[0].length-(b[0].startsWith(val)?0:1000)-b[0].length);
 function item(title,txt,fn){
  let el=document.createElement('button'),sm=document.createElement('small');sm.textContent=title;el.append(sm,document.createTextNode(txt.length>86?txt.slice(0,86)+'…':txt));el.onclick=()=>{res.hidden=true;q.blur();fn()};res.append(el)
 }
 notes.forEach(([title,txt],i)=>{if(norm(title).includes(val)||norm(txt).includes(val))item('구역 해설  ·  '+names[Math.floor(i/6)],title,()=>goTile(i,true))});
 list.forEach(([,j])=>{let is=labels[j][9];item(fmt(is)+'  ·  '+names[is],labels[j][4],()=>centerMatch(j))});
 if(!res.childElementCount){let el=document.createElement('p');el.textContent='한글 표기에 일치하는 결과가 없습니다. 이름을 더 짧게 입력해 보세요.';res.append(el)}
 res.scrollTop=0
}
q.oninput=search;q.onfocus=search;
$('search').onkeydown=e=>{if(e.isComposing)return;let cur=document.activeElement;if(e.key==='Enter'&&cur===q){e.preventDefault();res.querySelector('button')?.click()}if(e.key==='ArrowDown'){e.preventDefault();(cur===q?res.firstElementChild:cur.nextElementSibling)?.focus()}if(e.key==='ArrowUp'){e.preventDefault();(cur.previousElementSibling?.tagName==='BUTTON'?cur.previousElementSibling:q).focus()}if(e.key==='Escape'){res.hidden=true;q.blur()}};
document.addEventListener('pointerdown',e=>{if(!$('search').contains(e.target))res.hidden=true});
window.addEventListener('keydown',e=>{
 if($('search').contains(e.target)||e.metaKey||e.altKey||e.ctrlKey||$('help').open||$('links').open)return;
 const actions={ArrowLeft:()=>go(cx-u*.23/s,cy,s),ArrowRight:()=>go(cx+u*.23/s,cy,s),ArrowUp:()=>go(cx,cy-v*.23/s,s),ArrowDown:()=>go(cx,cy+v*.23/s,s),'+':()=>zoom(1.4),'=':()=>zoom(1.4),'-':()=>zoom(1/1.4),k:()=>koMode(!ko),K:()=>koMode(!ko),Home:startView,Escape:()=>{res.hidden=true;closeRead()}};
 if(Object.prototype.hasOwnProperty.call(actions,e.key)){e.preventDefault();actions[e.key]()}
});
resize();const parts=location.hash.slice(1).split('/'),h=parts.slice(0,4).map(Number);
if(h.length===4&&h.every(Number.isFinite)&&h[2]>0){go(...h.slice(0,3));koMode(h[3]!==0);
 const n=Number(parts[4]),j=keys.indexOf(parts[5]);
 if(Number.isInteger(n)&&n>=0&&n<notes.length)section(n,ko?j:-1);
}else startView();
$('share').onclick=()=>{
 const base=location.origin+location.pathname;
 const n=reading>=0?reading:tileAt(cx,cy);
 $('positionName').textContent='현재 위치  ·  '+fmt(Math.floor(n/6))+String.fromCharCode(65+n%6)+'  '+notes[n][0];
 $('position').value=base+'#'+fragment();$('beginning').value=base;
 $('notice').textContent='';$('links').showModal()
};
$('leave').onclick=()=>$('links').close();
for(const [button,field] of [['copyHere','position'],['copyStart','beginning']]){
 $(button).onclick=async()=>{
  const input=$(field);
  try{await navigator.clipboard.writeText(input.value);$('notice').textContent=field==='position'?'현재 위치 링크를 복사했습니다.':'시작 링크를 복사했습니다.'}
  catch{input.focus();input.select();$('notice').textContent='선택된 주소를 직접 복사해 주세요.'}
 };
 $(field).onclick=()=>$(field).select()
}
new ResizeObserver(resize).observe(cv);window.addEventListener('resize',resize);
Promise.all([document.fonts.load('500 16px Adams','아담'),document.fonts.load('700 16px Adams','성경')]).then(schedule).catch(schedule);
}
loadChart().then(runChart).catch(error=>{
 const status=document.getElementById('status');status.hidden=false;
 status.textContent='연대표를 불러오지 못했습니다. 새로 고침해 주세요.';
 console.error(error);
});
