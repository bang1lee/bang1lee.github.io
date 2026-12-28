'use strict';
(async()=>{
 const $=id=>document.getElementById(id), end=289.9, sky=$('sky'),panel=$('drawer'),box=$('box');
 const [people,compare]=await Promise.all(['people','compare'].map(async f=>{let r=await fetch(f+'.json');if(!r.ok)throw Error(f);return r.json()}));
 const draw=makeScene(sky,people),byId=Object.fromEntries(people.map(n=>[n.id,n]));
 const acts=[
  [0,'아담과 그의 자손',207,316],[31,'겹쳐 사는 세대',1390,373],[75,'노아와 방주',3368,584],
  [85,'아브라함의 별',4172,289],[115,'야곱의 열두 아들',4480,250],[129,'바다를 건너다',4929,243],
  [135,'룻에서 다윗으로',5919,254],[150,'무너지는 성전',6580,340],[163,'포로에서 돌아온 뒤',6921,496],
  [181,'예수님을 만난 사람들',8080,215],[233,'십자가와 부활',8014,439],[258,'아담에서 그리스도까지',6274,668]
 ];
 const lines=[
 [0,'아담부터 예수님까지','모두가 한 사람을 기다렸다'],
 [5,'흙으로 돌아갈 사람, 아담','창세기 3:19'],
 [10,'가인과 아벨, 그리고 다시 주신 아들 셋','창세기 4:1–12, 25'],
 [16,'여자의 후손에 대한 약속','창세기 3:15'],
 [22,'이름 하나에 한 생애가 담겨 있습니다','창세기 5:1–20'],
 [27,'그 한 사람은 언제 올까요?','창세기 5:21–24'],
 [31,'여덟 세대가 같은 시대를 살았습니다','아담에서 므두셀라까지  ·  창세기 5장'],
 [38.5,'라멕이 태어날 때 아담은 살아 있었습니다','두 생애가 겹치는 56년  ·  창세기 5장'],
 [41.2,'아담은 930세에 죽었습니다','창세기 5:5'],
 [44.3,'하나님과 동행한 에녹을 하나님이 데려가셨습니다','창세기 5:24  ·  히브리서 11:5'],
 [47.6,'라멕은 아들의 이름을 노아라고 지었습니다','수고로운 삶에 찾아올 위로를 기다리며  ·  창세기 5:28–29'],
 [54,'한 세대가 가고, 그 다음 세대가 남습니다','창세기 5:6–20'],
 [60,'땅에 폭력이 가득했습니다','창세기 6:11–13'],
 [66.6,'노아의 아들 셈이 태어났습니다','창세기 5:32  ·  11:10'],
 [71,'노아는 말씀하신 대로 방주를 지었습니다','창세기 6:14–22'],
 [75,'홍수 속에 살아남은 여덟 사람','노아와 그의 가족  ·  창세기 7:13  ·  베드로전서 3:20'],
 [82,'물이 줄고, 한 가족의 이야기가 이어집니다','창세기 8:13–19  ·  11:10–12'],
 [85,'셈의 자손이 아브람에게 이어집니다','창세기 11:10–26'],
 [92,'아브람은 고향과 친척을 떠났습니다','창세기 12:1–5'],
 [97,'별을 셀 수 있겠느냐','하나님이 아브람에게 보여 주신 하늘  ·  창세기 15:5–6'],
 [101.3,'약속하신 아들 이삭이 태어났습니다','창세기 21:1–5'],
 [105,'모리아 땅에서 이삭을 대신한 숫양','창세기 22:9–14'],
 [110.5,'이삭의 아들 야곱, 훗날 이스라엘이라 불린 사람','창세기 25:24–26  ·  32:28'],
 [115,'야곱의 열두 아들 가운데 유다를 따라갑니다','창세기 35:22–26  ·  마태복음 1:2–3'],
 [119.5,'마태는 베레스 곁에 그의 어머니 다말을 기록합니다','창세기 38장  ·  마태복음 1:3'],
 [124,'헤스론에서 람으로','여기부터 선의 간격은 이야기의 순서입니다  ·  룻기 4:18–19'],
 [129,'바다가 갈라지고 마른 땅이 드러났습니다','모세와 이스라엘 자손  ·  출애굽기 14:21–22'],
 [135,'라합과 룻, 다윗의 계보에 기록된 두 여인','룻기 4:13–22  ·  마태복음 1:5'],
 [141,'오벳에게서 이새가, 이새에게서 다윗이 태어납니다','룻기 4:21–22'],
 [144.8,'다윗의 두 아들, 솔로몬과 나단','마태복음 1:6  ·  누가복음 3:31'],
 [150,'왕국은 둘로 갈라졌습니다','열왕기상 12장'],
 [153,'이사야는 한 아이의 탄생을 예고했습니다','이사야 9:6–7'],
 [157,'예루살렘이 함락되고 성전이 불탔습니다','기원전 586년경  ·  열왕기하 25:8–11'],
 [163,'두 기록에 다시 등장하는 스알디엘과 스룹바벨','마태복음 1:12–13  ·  누가복음 3:27'],
 [168,'마태는 아비훗으로, 누가는 레사로 이어갑니다','두 복음서에 기록된 이름을 비교해 보세요'],
 [174,'요셉의 이름 곁에, 서로 다른 두 이름','마태는 야곱을, 누가는 헬리를 기록합니다  ·  마 1:16  ·  눅 3:23'],
 [179,'마리아에게서 예수님이 태어나셨습니다','마태복음 1:16, 18–25'],
 [181,'베들레헴에서 나신 예수님','마태복음 2:1  ·  누가복음 2:4–7'],
 [189,'요단강에서 침례를 받으신 예수님','마태복음 3:13–17'],
 [195,'예수님께 나아온 사람들','마태복음 4:23–24'],
 ...people.filter(n=>n.group==='heal').map(n=>[n.t,n.name,n.ref]),
 [220,'보지 못하던 이가 예수님을 따라 길을 나섭니다','마가복음 10:46–52'],
 [230,'제자들은 모두 예수님을 떠났습니다','마가복음 14:50'],
 [233,'다 이루었다','요한복음 19:30'],
 [237.7,'우리가 죄인이었을 때, 우리를 위해 죽으신 그리스도','로마서 5:8'],
 [244,'안식 후 첫날, 아직 어두울 때','요한복음 20:1'],
 [248,'그분은 살아나셨습니다','누가복음 24:5–6'],
 [253,'제자들이 보는 가운데 하늘로 들리셨습니다','사도행전 1:9'],
 [258,'나는 부활이요 생명이니','요한복음 11:25'],
 [263,'아담 안에서 모든 사람이 죽은 것 같이','고린도전서 15:22'],
 [273,'한 사람에게서 시작된 수많은 이름','누가복음 3:23–38'],
 [281,'그리스도 안에서 모든 사람이 삶을 얻으리라','고린도전서 15:22']
 ].sort((a,b)=>a[0]-b[0]);
 const years=people.filter(n=>n.from!=null).map(n=>[n.t,n.from]).concat([[41.2,930],[44.3,987],[75,1648],[76,1656],[81.9,1656],[115,2244]]).sort((a,b)=>a[0]-b[0]);
 function atYear(t){let k=years.findIndex(([s])=>s>=t);if(k<=0)return 0;let [a,y]=years[k-1],[b,z]=years[k];return Math.round(y+(z-y)*(t-a)/(b-a))}
 const time=s=>{let a=s>=end?290:Math.floor(s);return Math.floor(a/60)+':'+String(a%60).padStart(2,'0')};
 const chapter=t=>acts.reduce((a,[s],i)=>s>t?a:i,0);
 let t=0,play=false,w,h,yaw=0,pitch=0,zoom=1,focus=null,hits=[],last=0,awake=0,raf=0,stamp='';
 const clean=v=>String(v).replace(/[&<>"]/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[a]));
 const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
 const reset=()=>{yaw=pitch=0;zoom=1};
 const mark=()=>{if(panel.open)return;let key=focus?'p/'+focus.id:t?'t/'+t.toFixed(1):'';try{history.replaceState(null,'',location.pathname+location.search+(key?'#'+key:''))}catch{}};
 function update(){
  let i=chapter(t),a=acts[i],l=lines.reduce((v,b)=>b[0]<=t?b:v,lines[0]);
  const k=[i,l[0],focus?.id,play,t>=end].join('/');
  if(k!==stamp){
    stamp=k;
    set('num',String(i+1).padStart(2,'0')+' / 12');set('era',a[1]);
    set('title',focus?focus.name:l[1]);
    let life=focus?.to!=null?' · '+(focus.to-focus.from)+'세'+(focus.id==='enoch'?'에 옮겨짐':''):'';
    set('desc',focus?focus.desc+'  '+focus.ref+life:l[2]);
    $('caption').className=focus?'person':l[0]===0?'intro':'';
    $('back').hidden=!focus;
    $('key').hidden=!(t>=144.8&&t<181&&(focus||t<151||t>162));
    $('atlas').href='index.html#'+a[2]+'/'+a[3]+'/'+(i===11?'0.05':'1.75')+'/1';
    $('symbol').setAttribute('d',play?'M6 4h4v16H6z M14 4h4v16h-4z':'M6 4L20 12 6 20Z');
    let verb=play?'일시정지':t>=end?'처음부터 다시 재생':'재생';
    $('play').title=verb+' (Space)';$('play').setAttribute('aria-label',verb);
    $('next').disabled=i===11;$('prev').disabled=t===0&&!focus;
    set('helper',focus?'드래그로 회전 · 휠로 확대':play?'화면을 누르면 일시정지':t===0?'이름을 누르면 인물 소개가 열립니다':'드래그로 회전 · 휠로 확대');
  }
  set('year',t<115?'아담 후 '+(focus?focus.from==null?'연도 미상':focus.from.toLocaleString('ko')+'년':atYear(t).toLocaleString('ko')+'년'):'');
  $('theater').classList.toggle('black',t>=241&&t<244);
  $('seek').value=t;$('rail').style.setProperty('--progress',(t/end*100)+'%');set('position',time(t));
  hits=draw(t,w,h,yaw,pitch,zoom,focus?.id);
 }
 function wake(){$('theater').classList.remove('quiet');awake=performance.now()}
 function stop(){play=false;wake();cancelAnimationFrame(raf);mark();update()}
 function go(sec,n,keep=false){focus=n||null;t=Math.max(0,Math.min(end,sec));reset();wake();if(keep&&play)update();else stop()}
 function loop(ms){
   if(!play)return;
   t=Math.min(end,t+Math.min(250,ms-last)/1000*Number($('speed').value));last=ms;
   if(t>=end){stop();return}
   if(ms-awake>3100&&document.activeElement!==$('speed'))$('theater').classList.add('quiet');
   update();raf=requestAnimationFrame(loop)
 }
 function toggle(){if(play){stop();return}focus=null;if(t>=end)t=0;reset();play=true;wake();last=performance.now();update();raf=requestAnimationFrame(loop)}
 function size(){
   const dpr=Math.min(2,devicePixelRatio||1,2400/Math.max(1,sky.clientWidth));w=sky.clientWidth;h=sky.clientHeight;
   sky.width=Math.round(w*dpr);sky.height=Math.round(h*dpr);
   sky.getContext('2d').setTransform(dpr,0,0,dpr,0,0);update()
 }
 function jump(delta){let i=chapter(t);go(acts[Math.max(0,Math.min(11,i+delta))][0],null,true)}
 for(const [s] of acts.slice(1)){let tick=document.createElement('i');tick.style.left=(100*s/end)+'%';$('rail').insertBefore(tick,$('seek'))}
 const toScene=(i)=>{panel.close();go(acts[i][0])};
 function show(mode){
  stop();panel.classList.toggle('wide',mode==='compare');box.replaceChildren();
  if(mode==='chapters'){
   set('drawerTitle','열두 장면');box.innerHTML=acts.map(([s,name],i)=>'<button data-a="'+i+'" aria-current="'+(i===chapter(t))+'"><em>'+String(i+1).padStart(2,'0')+'</em><b>'+name+'</b><span>'+time(s)+'</span></button>').join('')+'<p class="small">아담 이후의 연수는 창세기 5장과 11장에 근거한 전통 계산을 따릅니다. 유다 이후에는 장면 순서를 따라갑니다. 선의 길이는 실제 수명에 비례하지 않습니다. 건축물은 상징적으로 그렸습니다.</p>';
  }else if(mode==='people'){
   set('drawerTitle','인물 찾기 · '+people.length+'명');box.innerHTML='<input type="search" placeholder="이름, 성경 구절, 사건 검색" aria-label="인물 검색" id="q"><p class="small">다윗 이후 하늘색은 마태, 금색은 누가의 기록입니다. 분홍색은 계보에 등장하는 여인들, 청록색은 예수님이 만나 고치거나 살리신 사람들입니다. 두 기록에 함께 나오는 이름은 같은 점에 놓았습니다. 두 계보가 다른 이유는 단정하지 않았습니다.</p><div id="count"></div><div id="list"></div>';
   function list(){let query=$('q').value.trim().replace(/\s/g,'');let rows=people.filter(n=>(n.name+n.ref+n.desc+acts[n.act-1][1]+(n.group==='matt'?'마태':n.group==='luke'?'누가':'')).replace(/\s/g,'').includes(query));
   set('count',rows.length+' / '+people.length+'명');$('list').innerHTML=rows.map(n=>'<button data-id="'+n.id+'"><em>'+n.act+'막</em><b>'+clean(n.name)+'</b><span>'+clean(n.ref)+'</span></button>').join('')||'<p>다른 이름이나 구절로 찾아보세요.</p>'}
   $('q').oninput=list;list()
  }else{
   set('drawerTitle','성경과 한국·세계의 연대');box.innerHTML='<p>애덤스의 1881년판과 지금의 기록을 나란히 읽는 열여섯 가지 질문입니다.</p><p class="small">기독교복음침례회와 관련된 권신찬 목사의 강해, 성경 교재, 《글소리》는 글마다 따로 표시했습니다. 개별 발언의 수치를 교단 전체가 확정한 연도로 보기는 어렵습니다.</p>'+
    compare.map((r,i)=>'<details id="topic'+i+'"><summary><em>'+String(i+1).padStart(2,'0')+'</em>'+clean(r.title)+'</summary><p><b>애덤스 연대표</b>'+clean(r.adams)+'</p><p><b>성경과 강해</b>'+clean(r.reading)+'</p><p><b>다른 기록과 대조하면</b>'+clean(r.history)+'</p><p class="finding">'+clean(r.insight)+'</p><details><summary>출처 보기</summary>'+r.links.map(([label,url])=>'<a href="'+clean(url)+'" target="_blank" rel="noopener noreferrer">'+clean(label)+' ↗</a>').join('')+'</details><button data-a="'+(r.act-1)+'">'+r.act+'막  ·  '+acts[r.act-1][1]+' 보기 →</button></details>').join('')
  }
  if(!panel.open)panel.showModal();panel.scrollTop=0;
  if(mode==='people'&&w>720)$('q').focus();
  try{history.replaceState(null,'','#'+mode)}catch{}
 }
 box.onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.id){let n=byId[b.dataset.id];panel.close();go(n.t,n)}else if(b.dataset.a!=null)toScene(+b.dataset.a)};
 panel.onclose=()=>{mark()};panel.onclick=e=>{if(e.clientX<panel.getBoundingClientRect().left)panel.close()};
 $('close').onclick=()=>panel.close();
 for(let v of ['people','chapters','compare'])$(v).onclick=()=>show(v);
 $('home').onclick=()=>go(0);$('play').onclick=toggle;$('prev').onclick=()=>jump(-1);$('next').onclick=()=>jump(1);$('back').onclick=()=>go(t);
 $('seek').oninput=e=>go(+e.target.value,null,true);$('reset').onclick=()=>{reset();wake();update()};
 $('screen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw 0}catch{$('theater').classList.toggle('quiet')}};
 addEventListener('resize',size);
 addEventListener('pointermove',wake);addEventListener('focusin',wake);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&play)stop()});
 const ptr=new Map();let start,dragged=false;
 function distance(){let [a,b]=[...ptr.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 const scale=f=>zoom=Math.min(3.4,Math.max(.36,zoom*f));
 sky.onpointerdown=e=>{
   wake();sky.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptr.size===1){start=[e.clientX,e.clientY];dragged=false}else dragged=true
 };
 sky.onpointermove=e=>{
   let p=ptr.get(e.pointerId);if(!p)return;
   const x=e.clientX,y=e.clientY,d=ptr.size===2?distance():0;
   if(!dragged&&Math.hypot(x-start[0],y-start[1])<5)return;
   dragged=true;ptr.set(e.pointerId,{x,y});
   if(d>0)scale(distance()/d);
   else{yaw=Math.min(1.4,Math.max(-1.4,yaw+(x-p.x)*.006));pitch=Math.min(1.2,Math.max(-1.2,pitch+(y-p.y)*.006))}
   if(play)stop();else update()
 };
 sky.onpointerup=e=>{
   ptr.delete(e.pointerId);if(dragged||ptr.size)return;
   let hit=hits.find(n=>Math.abs(n.x-e.clientX)<(n.width||16)/2+6&&Math.abs(n.y-e.clientY)<14);
   if(hit){let f=byId[hit.id];go(f.t,f)}else if($('theater').classList.contains('quiet'))wake();else toggle()
 };
 sky.onpointercancel=e=>{dragged=true;ptr.delete(e.pointerId)};
 sky.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.0013));if(play)stop();else update()};
 addEventListener('keydown',e=>{
   if(panel.open||e.altKey||e.ctrlKey||e.metaKey||/INPUT|SELECT/.test(e.target.tagName))return;
   if(e.code==='Space'){e.preventDefault();toggle()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(t+(e.key==='ArrowRight'?5:-5),null,true)}
   else if(e.key==='Escape'){wake();if(focus)go(t);else if(play)stop()}
   else if(e.key.toLowerCase()==='f')$('screen').click()
 });
 function route(){
   let [key,arg]=location.hash.slice(1).split('/');
   if(panel.open)panel.close();
   if(key==='p'&&Object.hasOwn(byId,arg))go(byId[arg].t,byId[arg]);
   else if(key==='t'&&Number.isFinite(+arg))go(+arg);
   else if(['people','compare','chapters'].includes(key))show(key);
   else if(key==='play'){go(0);toggle()}else go(0)
 }
 addEventListener('hashchange',route);size();route();document.fonts.ready.then(update)
})().catch(e=>{console.error(e);document.getElementById('desc').textContent='화면을 불러오지 못했습니다. 새로고침해 주세요.'});
