'use strict';
(async()=>{
 const $=id=>document.getElementById(id), end=289.9, sky=$('sky'),panel=$('drawer'),box=$('box');
 const [base,compare,witnesses,reg]=await Promise.all(['people','compare','witnesses','names'].map(async f=>{let r=await fetch(f+'.json');if(!r.ok)throw Error(f);return r.json()}));
 const people=base.concat(witnesses).sort((a,b)=>a.t-b.t);
 const registry=reg.map(([name,eng,ref,book],i)=>({name,eng,ref,book,i}));
 const draw=makeScene(sky,people),byId=Object.fromEntries(people.map(n=>[n.id,n]));
 const acts=[
  [0,'아담과 그의 자손',207,316],[31,'겹쳐 사는 세대',1390,373],[75,'노아와 방주',3368,584],
  [85,'아브라함의 별',4172,289],[115,'야곱의 열두 아들',4480,250],[129,'바다를 건너다',4929,243],
  [135,'룻에서 다윗으로',5919,254],[150,'무너지는 성전',6580,340],[163,'포로에서 돌아온 뒤',6921,496],
  [181,'예수님을 만난 사람들',8080,215],[233,'십자가와 부활',8014,439],[258,'아담에서 그리스도까지',6274,668]
 ];
 const lines=[
 [0,'아담부터 예수님까지','한 사람에게서 시작된 수많은 삶  ·  사도행전 17:26'],
 [2.2,'아담은 아내의 이름을 하와라고 불렀습니다','모든 산 자의 어머니  ·  창세기 3:20'],
 [5.4,'첫아들 가인이 태어났습니다','창세기 4:1  ·  출생 연도는 전해지지 않습니다'],
 [6.8,'가인은 땅을 일구고 아벨은 양을 쳤습니다','창세기 4:2–8'],
 [10,'이름이 남지 않은 사람들의 삶도 이어집니다','아담의 다른 아들딸들  ·  창세기 5:4'],
 [12.7,'아담이 130세에 셋을 낳았습니다','두 사람의 생애는 800년 겹칩니다  ·  창세기 5:3–5'],
 [17,'셋의 아들 에노스가 태어났습니다','창세기 4:26  ·  5:6–8'],
 [19.8,'게난이 태어났을 때 아담은 325세였습니다','창세기 5:9–11'],
 [23.5,'야렛이 태어나며 여섯 세대가 함께합니다','창세기 5:15–20'],
 [28.6,'에녹이 태어날 때 아담은 622세였습니다','두 사람은 308년을 같은 시대에 살았습니다  ·  창세기 5장'],
 [31,'에녹이 므두셀라를 낳았습니다','아담과 므두셀라의 생애는 243년 겹칩니다  ·  창세기 5:21–22'],
 [35,'아담에서 므두셀라까지 여덟 세대','빛나는 줄기 끝에서 같은 해의 나이를 읽어 보세요'],
 [38.5,'라멕이 태어나자 아홉 세대가 함께했습니다','아담과 노아의 아버지 라멕이 겹친 56년  ·  창세기 5장'],
 [41.2,'아담이 930세에 죽을 때 에녹은 308세였습니다','므두셀라는 243세, 라멕은 56세  ·  창세기 5장'],
 [44.3,'에녹은 죽음을 보지 않고 옮겨졌습니다','365년 동안의 생애  ·  창세기 5:24  ·  히브리서 11:5'],
 [47.6,'아담이 죽은 지 126년 뒤, 노아가 태어났습니다','라멕 182세, 므두셀라 369세  ·  창세기 5:28–29'],
 [51.5,'먼저 태어난 이들의 줄기가 하나씩 멎습니다','창세기 5:6–20'],
 [55,'노아는 할아버지 므두셀라와 600년을 함께 살았습니다','아버지 라멕과는 595년이 겹칩니다  ·  창세기 5장'],
 [60,'땅에 폭력이 가득했습니다','창세기 6:11–13'],
 [66.6,'노아의 아들 셈이 태어났습니다','므두셀라와 라멕도 아직 살아 있었습니다  ·  창세기 5장, 11:10'],
 [71,'노아는 말씀하신 대로 방주를 지었습니다','창세기 6:14–22'],
 [75,'홍수 직전에도 여러 세대가 함께 있었습니다','라멕의 생애는 홍수보다 5년 먼저 끝납니다  ·  창세기 5:31'],
 [76,'홍수가 시작될 때 노아는 600세, 셈은 98세였습니다','방주에 들어간 여덟 사람  ·  창세기 7:6, 13  ·  11:10'],
 [79.4,'여덟 사람이 방주를 지나 다음 세대로 이어집니다','노아와 세 아들, 그리고 네 사람의 아내들  ·  베드로전서 3:20'],
 [82.1,'홍수 후 2년, 셈에게 아르박삿이 태어났습니다','노아의 생애도 계속 이어집니다  ·  창세기 9:28  ·  11:10'],
 [85.5,'셈의 자손들 사이로 여러 갈래가 펼쳐집니다','창세기 10–11장'],
 [91.9,'데라가 태어날 때 노아도 살아 있었습니다','노아에서 데라까지 열 세대  ·  창세기 9장, 11장'],
 [96.3,'노아가 죽은 지 2년 뒤, 아브라함이 태어났습니다','데라가 130세일 때로 보는 애덤스의 계산'],
 [98.7,'밤하늘의 별처럼 많은 자손을 약속하셨습니다','창세기 15:5–6'],
 [101.3,'이삭이 태어날 때 셈은 550세였습니다','셈은 아브라함과 150년, 이삭과 50년을 함께 살았습니다'],
 [105,'이삭을 대신해 드린 숫양','창세기 22:9–14'],
 [110.5,'야곱이 태어나 세 세대가 15년을 함께합니다','아브라함 160세, 이삭 60세  ·  창세기 25장'],
 [112.6,'아브라함이 175세에 죽었습니다','그때 야곱은 15세였습니다  ·  창세기 25:7, 26'],
 [115,'야곱에게서 열두 갈래가 뻗어 나옵니다','이제 선을 따라 성경에 등장하는 순서로 읽습니다  ·  창세기 35장'],
 [119.5,'마태는 베레스 곁에 어머니 다말을 기록합니다','창세기 38장  ·  마태복음 1:3'],
 [124,'헤스론에서 람으로','룻기 4:18–19'],
 [129,'바다가 갈라지고 마른 땅이 드러났습니다','모세와 이스라엘 자손  ·  출애굽기 14:21–22'],
 [135,'광야를 지나 약속의 땅으로','여호수아 3장'],
 [137,'라합이 정탐꾼을 숨겨 줍니다','여호수아 2장  ·  마태복음 1:5'],
 [139.7,'룻과 보아스의 아들은 오벳입니다','룻기 4:13–17'],
 [142,'오벳에게서 이새가, 이새에게서 다윗이 태어납니다','룻기 4:21–22'],
 [144.8,'다윗이 이스라엘의 왕이 되었습니다','사무엘하 5장'],
 [145.4,'다윗과 밧세바, 그리고 우리아','마태는 밧세바를 우리아의 아내로 기록합니다  ·  삼하 11장  ·  마 1:6'],
 [147.3,'다윗의 두 아들, 솔로몬과 나단','마태복음 1:6  ·  누가복음 3:31'],
 [150,'왕국은 둘로 갈라졌습니다','열왕기상 12장'],
 [153,'이사야는 한 아이의 탄생을 예고했습니다','이사야 9:6–7'],
 [157,'예루살렘이 함락되고 성전이 불탔습니다','기원전 586년경  ·  열왕기하 25:8–11'],
 [163.2,'두 기록에 등장하는 스알디엘과 스룹바벨','마태복음 1:12–13  ·  누가복음 3:27'],
 [168,'마태는 아비훗으로, 누가는 레사로 이어갑니다','마태복음 1:13  ·  누가복음 3:27'],
 [174,'요셉의 이름으로 모이는 두 기록','마태복음 1:16  ·  누가복음 3:23'],
 [178.3,'마태의 야곱, 누가의 헬리','두 복음서가 요셉의 윗대로 기록한 이름입니다'],
 [179.6,'주의 천사가 요셉의 꿈에 나타났습니다','마리아에게 잉태된 아기는 성령으로 된 것이라 전합니다  ·  마태복음 1:20'],
 [181,'마리아에게서 예수님이 태어나셨습니다','요셉은 예수님을 아들로 돌봤습니다  ·  마 1:16–25  ·  눅 3:23'],
 [186,'아기 예수님을 품에 안은 시므온','누가복음 2:25–35'],
 [189,'요단강에서 침례를 받으신 예수님','마태복음 3:13–17'],
 [195,'수많은 사람 가운데 한 이름이 빛납니다','예수님을 만난 사람들  ·  마태복음 4:23–24'],
 ...people.filter(n=>n.group==='heal').map(n=>[n.t,n.name,n.ref]),
 [220,'보지 못하던 이가 예수님을 따라 길을 나섭니다','마가복음 10:46–52'],
 [223.7,'베다니에서 한 가족이 사랑하는 이를 잃었습니다','요한복음 11:1–5, 17–19'],
 [227.1,'나사로야 나오라','베다니에서 예수님이 부르신 한 사람  ·  요한복음 11:43–44'],
 [230,'제자들은 모두 예수님을 떠났습니다','마가복음 14:50'],
 [233,'다 이루었다','요한복음 19:30'],
 [237.7,'우리가 죄인이었을 때, 우리를 위해 죽으신 그리스도','로마서 5:8'],
 [244,'안식 후 첫날, 아직 어두울 때','요한복음 20:1'],
 [248,'그분은 살아나셨습니다','누가복음 24:5–6'],
 [253,'제자들이 보는 가운데 하늘로 들리셨습니다','사도행전 1:9'],
 [258,'나는 부활이요 생명이니','요한복음 11:25'],
 [263,'아담 안에서 모든 사람이 죽은 것 같이','고린도전서 15:22'],
 [273,'한 사람에게서 시작된 수많은 이름','사도행전 17:26'],
 [281,'그리스도 안에서 모든 사람이 삶을 얻으리라','고린도전서 15:22'],
 [286,'그 긴 흐름 속에 오늘의 나도 있습니다','사도행전 17:26  ·  고린도전서 15:22']
 ].sort((a,b)=>a[0]-b[0]);
 const clock=lineageClock(people),atYear=clock.year;
 const time=s=>{let a=s>=end?290:Math.floor(s);return Math.floor(a/60)+':'+String(a%60).padStart(2,'0')};
 const chapter=t=>acts.reduce((a,[s],i)=>s>t?a:i,0);
 let t=0,play=false,w,h,yaw=0,pitch=0,zoom=1,focus=null,hits=[],last=0,awake=0,raf=0,stamp='';
 const clean=v=>String(v).replace(/[&<>"]/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[a]));
 const set=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
 const reset=()=>{yaw=pitch=0;zoom=1};
 const mark=()=>{if(panel.open)return;let key=focus?'p/'+focus.id+(Math.abs(focus.t-t)>.005?'/'+t.toFixed(3):''):t?'t/'+String(+t.toFixed(3)):'';try{history.replaceState(null,'',location.pathname+location.search+(key?'#'+key:''))}catch{}};
 function update(){
  let i=chapter(t),a=acts[i],l=lines.reduce((v,b)=>b[0]<=t?b:v,lines[0]);
  const k=[i,l[0],focus?.id,play,t>=end].join('/');
  if(k!==stamp){
    stamp=k;
    set('num',String(i+1).padStart(2,'0')+' / 12');set('era',a[1]);
    set('title',focus?focus.name:l[1]);
    let life=focus?.to!=null?' · '+(focus.to-focus.from)+'세'+(focus.id==='enoch'?'에 옮겨짐':''):'';
    const parent=focus?.parent&&byId[focus.parent];
    const prev=focus?.group==='witness'&&parent&&!focus.desc.includes(parent.name)?' · 윗대 '+parent.name:'';
    set('desc',focus?focus.desc+'  '+focus.ref+life+prev:l[2]);
    $('caption').className=focus?'person':l[0]===0?'intro':'';
    $('back').hidden=!focus;
    $('key').hidden=!(t>=147.2&&t<181);
    $('atlas').href='index.html#'+a[2]+'/'+a[3]+'/'+(i===11?'0.05':'1.75')+'/1';
    $('symbol').setAttribute('d',play?'M6 4h4v16H6z M14 4h4v16h-4z':'M6 4L20 12 6 20Z');
    let verb=play?'일시정지':t>=end?'처음부터 다시 재생':'재생';
    $('play').title=verb+' (Space)';$('play').setAttribute('aria-label',verb);
    $('next').disabled=i===11;$('prev').disabled=t===0&&!focus;
    set('helper',focus?'이름을 누르면 장면별 소개가 열립니다':play?'화면을 누르면 일시정지':t===0?'재생을 누르면 계보가 자라납니다':t<115?'빛나는 끝점은 그해를 살고 있는 사람입니다':'드래그로 회전 · 휠로 확대');
  }
  const yr=atYear(t),family=clock.alive(t);
  const contextual=focus?.group==='witness'||focus?.id==='cain'||focus?.id==='abel';
  set('year',t<12.7?'창세기 1–4장':t<115?(contextual?'등장 장면 · 연대 미표시':'아담 후 '+yr.toLocaleString('ko')+'년'):'');
  $('living').hidden=t>=115||contextual;
  if(t<115)set('countNow',t<12.7?'함께 산 세대':(w<600?'동시대 ':'같은 해를 산 ')+family.length+'세대');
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
   set('drawerTitle','열두 장면');box.innerHTML='<button data-mode="living"><b>같은 시대에 살았던 사람들</b><span>창세기 5·11장 →</span></button>'+acts.map(([s,name],i)=>'<button data-a="'+i+'" aria-current="'+(i===chapter(t))+'"><em>'+String(i+1).padStart(2,'0')+'</em><b>'+name+'</b><span>'+time(s)+'</span></button>').join('')+'<p class="small">초반의 연수는 창세기 5장과 11장에 근거한 애덤스의 계산을 따릅니다. 야곱의 아들들부터는 성경 이야기의 순서로 흘러갑니다. 입자와 상징물은 연출이며, 도표에 없는 혈연이나 연대를 확정하지 않습니다.</p>';
  }else if(mode==='people'||mode==='names'){
   const index=mode==='names',items=index?registry:people;
   set('drawerTitle',index?'성경 인명 색인':'인물 찾기');
   box.innerHTML='<div class="switch"><button data-mode="people" aria-pressed="'+!index+'">장면 속 인물 '+people.length+'</button><button data-mode="names" aria-pressed="'+index+'">성경 색인 '+registry.length.toLocaleString('ko')+'</button></div><input type="search" placeholder="'+(index?'한글 또는 영어 이름, 대표 구절':'이름, 성경 구절, 사건 검색')+'" aria-label="인물 검색" id="q">'+(index?
    '<canvas id="chartNames" aria-label="항목마다 한 점. 창세기부터 색인 순서로 배치했습니다."></canvas><div id="readingName"></div><p class="small">점 하나가 색인의 한 항목입니다. 점이나 이름을 누르면 대표 구절을 볼 수 있습니다. 동명이인과 이명, 천사와 상징적 이름도 있어 점의 수와 사람 수는 다릅니다. 한글은 검색용 대표 표기이며, 불확실한 6개는 영문으로 두었습니다.</p><p class="small"><a href="https://github.com/BradyStephenson/bible-data" rel="noopener" target="_blank">Brady Stephenson · BibleData-Person</a>에서 이름과 대표 구절을 추려 한국어 표기와 예수 그리스도 항목을 더했습니다. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></p>':
    '<p class="small">시간을 따라가며 화면에 나타나는 이름은 일부입니다. 검색한 인물을 선택하면 그가 등장하는 장면으로 갑니다. 출생 연도를 모르는 경우 성경 이야기의 순서에 따라 배치했습니다. 청록색 빛은 예수님을 만난 사람들, 작은 입자는 이름이 전해지지 않은 사람들입니다.</p>')+
    '<div id="count"></div><div id="list"></div><button id="more" hidden>더 보기</button>';
   let limit=45,results=items;
   const normalize=v=>v.toLowerCase().replace(/\s/g,'');
   function stars(selected=-1){
     if(!index)return;
     const cv=$('chartNames'),ctx=cv.getContext('2d');
     const width=cv.clientWidth||360,height=192,cols=Math.max(50,Math.floor(width/5)),rows=Math.ceil(items.length/cols);
     cv.width=width*2;cv.height=height*2;ctx.setTransform(2,0,0,2,0,0);
     const subset=new Set(results);
     items.forEach((n,i)=>{
       let x=(i%cols+.5)*width/cols,y=(Math.floor(i/cols)+.5)*height/rows;
       let match=subset.has(n),chosen=i===selected;
       ctx.fillStyle=chosen?'#fff':match?(results.length===items.length?'#b69966':'#f9cb76'):'#26364a';
       ctx.beginPath();ctx.arc(x,y,chosen?3.7:match&&subset.size<items.length?1.95:.87,0,Math.PI*2);ctx.fill();
       if(chosen){ctx.strokeStyle='#ffe791';ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.stroke()}
     });
     cv.onclick=e=>{let r=cv.getBoundingClientRect(),i=Math.floor((e.clientY-r.top)*rows/r.height)*cols+Math.floor((e.clientX-r.left)*cols/r.width);if(items[i])readEntry(i)}
   }
   function readEntry(i){
     const n=items[i];stars(i);
     const ref=n.ref.match(/(\d+):(\d+)/);
     const source=ref?'https://www.bskorea.or.kr/bible/korbibReadpage.php?version=GAE&book='+n.book+'&chap='+ref[1]+'&sec='+ref[2]:'#';
     const match=people.filter(p=>p.name===n.name.split(' (')[0]||p.name===n.name+'님'||(p.id==='jesus'&&n.eng==='Jesus Christ')||(p.id==='lazarus'&&n.name==='베다니의 나사로'));
     $('readingName').innerHTML='<b>'+clean(n.name)+'</b> <small>'+clean(n.eng)+'</small><p><a href="'+source+'" rel="noopener" target="_blank">'+clean(n.ref)+' ↗</a></p>'+
      (match.length?'<small>장면에 같은 이름이 있습니다. 구절로 구별하세요.</small>'+match.map(p=>'<button data-id="'+p.id+'">'+clean(p.name)+'<span>'+clean(p.ref)+' →</span></button>').join(''):'');
     panel.scrollTop=0
   }
   function pageList(){
     $('list').innerHTML=results.slice(0,limit).map(n=>index?
       '<button data-entry="'+n.i+'"><b>'+clean(n.name)+'</b><small>'+clean(n.eng)+'</small><span>'+clean(n.ref)+'</span></button>':
       '<button data-id="'+n.id+'"><em>'+n.act+'막</em><b>'+clean(n.name)+'</b><span>'+clean(n.ref)+'</span></button>').join('')||'<p>검색어를 줄여 보세요.</p>';
     $('more').hidden=limit>=results.length
   }
   function list(){
     let query=normalize($('q').value);
     results=items.filter(n=>normalize(n.name+n.ref+(index?n.eng:n.desc+acts[n.act-1][1]+(n.group==='matt'?'마태':n.group==='luke'?'누가':''))).includes(query));
     if(query)results.sort((a,b)=>Number(normalize(b.name)===query)-Number(normalize(a.name)===query));
     set('count',results.length.toLocaleString('ko')+' / '+items.length.toLocaleString('ko')+'개');
     if(index){$('readingName').innerHTML='';stars()}
     limit=45;pageList()
   }
   $('q').oninput=list;$('more').onclick=()=>{limit+=90;pageList()};
   if(index)$('list').onclick=e=>{const b=e.target.closest('button');if(b?.dataset.entry!=null)readEntry(+b.dataset.entry)};
   list()
  }else if(mode==='living'){
    const when=t<12.7?28.6:Math.min(114.99,t),now=clock.alive(when),yr=atYear(when);
    set('drawerTitle','한 시대를 산 사람들');
    box.innerHTML='<p class="finding">아담 후 '+yr.toLocaleString('ko')+'년 · 계보의 '+now.length+'세대</p><p class="small">생애의 시작과 끝을 계산할 수 있는 직계 계보만 셉니다. 같은 시대에 살았다는 계산만으로 실제 만남을 알 수는 없습니다.</p><div id="generations">'+now.map(n=>'<button data-current="'+n.id+'"><b>'+n.name+'</b><span>'+n.from+'년부터 · '+(yr-n.from)+'세</span></button>').join('')+'</div><h3>함께 산 시간을 따라가기</h3>'+
      [[28.6,'아담과 에녹','308년'],[31,'아담과 므두셀라','243년'],[38.5,'아담과 라멕','56년'],[41.2,'아담이 죽은 해','930년'],[44.3,'에녹이 옮겨진 해','987년'],[47.6,'노아와 므두셀라','600년'],[77.9,'방주 곁의 노아와 셈','600세 · 98세'],[91.9,'노아부터 데라까지','10세대'],[96.3,'셈과 아브라함','150년'],[101.3,'셈과 이삭','50년'],[110.5,'아브라함과 야곱','15년']].map(([s,n,v])=>'<button data-year="'+s+'"><b>'+n+'</b><span>'+v+' →</span></button>').join('')+
      '<p class="small">애덤스 1881년판의 계산과 창세기 5·11장을 따릅니다. 에녹의 선은 하나님이 그를 데려가신 해에 위로 이어집니다. 이름 없는 입자에 구체적인 가족 관계나 생년을 부여하지 않았습니다.</p>';
  }else{
   set('drawerTitle','성경과 한국·세계의 연대');box.innerHTML='<p>애덤스의 1881년판과 지금의 기록을 나란히 읽는 열여섯 가지 질문입니다.</p><p class="small">기독교복음침례회와 관련된 권신찬 목사의 강해, 성경 교재, 《글소리》는 글마다 따로 표시했습니다. 개별 발언의 수치를 교단 전체가 확정한 연도로 보기는 어렵습니다.</p>'+
    compare.map((r,i)=>'<details id="topic'+i+'"><summary><em>'+String(i+1).padStart(2,'0')+'</em>'+clean(r.title)+'</summary><p><b>애덤스 연대표</b>'+clean(r.adams)+'</p><p><b>성경과 강해</b>'+clean(r.reading)+'</p><p><b>다른 기록과 대조하면</b>'+clean(r.history)+'</p><p class="finding">'+clean(r.insight)+'</p><details><summary>출처 보기</summary>'+r.links.map(([label,url])=>'<a href="'+clean(url)+'" target="_blank" rel="noopener noreferrer">'+clean(label)+' ↗</a>').join('')+'</details><button data-a="'+(r.act-1)+'">'+r.act+'막  ·  '+acts[r.act-1][1]+' 보기 →</button></details>').join('')
  }
  if(!panel.open)panel.showModal();panel.scrollTop=0;
  if((mode==='people'||mode==='names')&&w>720)$('q').focus();
  try{history.replaceState(null,'','#'+mode+(mode==='living'?'/'+t.toFixed(3):''))}catch{}
 }
 box.onclick=e=>{let b=e.target.closest('button');if(!b)return;if(b.dataset.mode==='living'){if(t>=115)go(28.6);show('living');return}if(b.dataset.mode){let prev=$('q').value;show(b.dataset.mode);$('q').value=prev;$('q').oninput();return}if(b.dataset.year){panel.close();go(+b.dataset.year)}else if(b.dataset.current){panel.close();go(t<12.7?28.6:t,byId[b.dataset.current])}else if(b.dataset.id){let n=byId[b.dataset.id];panel.close();go(n.t,n)}else if(b.dataset.a!=null)toScene(+b.dataset.a)};
 panel.onclose=()=>{mark()};panel.onclick=e=>{if(e.clientX<panel.getBoundingClientRect().left)panel.close()};
 $('close').onclick=()=>panel.close();
 for(let v of ['people','chapters','compare','living'])$(v).onclick=()=>show(v);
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
   if(hit){let f=byId[hit.id];if(f)go(t<115&&clock.alive(t).includes(f)?t:f.t,f)}else if($('theater').classList.contains('quiet'))wake();else toggle()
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
   let [key,arg,at]=location.hash.slice(1).split('/');
   if(panel.open)panel.close();
   if(key==='p'&&Object.hasOwn(byId,arg)){
    const n=byId[arg],isAlive=Number.isFinite(+at)&&+at<115&&clock.alive(+at).includes(n);
    go(isAlive?+at:n.t,n)
   }
   else if(key==='t'&&Number.isFinite(+arg))go(+arg);
   else if(['people','compare','chapters','names','living'].includes(key)){if(key==='living'&&Number.isFinite(+arg))t=Math.min(114.99,Math.max(0,+arg));show(key)}
   else if(key==='play'){go(Number.isFinite(+arg)?+arg:0);toggle()}else go(0)
 }
 addEventListener('hashchange',route);size();route();document.fonts.ready.then(update)
})().catch(e=>{console.error(e);document.getElementById('desc').textContent='화면을 불러오지 못했습니다. 새로고침해 주세요.'});

