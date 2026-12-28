'use strict';
// The chart, the person at the head of each strand, and every landmark live in the
// same three-dimensional frame. There is no screen-space population or star field.
function makeScene(canvas,atlas){
 const {records,cast,byId,actTimes}=atlas,clock=lineageClock(cast);
 const c=canvas.getContext('2d',{alpha:false}),{sin,cos,PI,abs,min,max,exp,sqrt}=Math;
 const tau=2*PI,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
 const smooth=(x,a=0,b=1)=>(x=clamp((x-a)/(b-a)),x*x*(3-2*x));
 const band=(x,a,b,s=1)=>smooth(x,a,a+s)*(1-smooth(x,b-s,b));
 const noise=i=>{let v=sin(i*127.1+73.3)*43758.545;return v-Math.floor(v)};
 const set=s=>new Set(s.split(' ')),gold='#ffd794',ivory='#fff3ce',pearl='#c0e9eb',rose='#ffb4a0',mint='#83ded7',blue='#8acafa';
 
 const strong=set('adam gen_eve cain abel seth enoch noah shem abraham isaac jacob judah moses david solomon mary joseph jesus lazarus bathsheba nt_paul nt_peter nt_john');
 const featured=set('gen_sarah gen_rebekah gen_rachel gen_leah gen_miriam gen_aaron gen_joshua ot_deborah ot_gideon ot_samuel ot_uriah ot_elijah ot_elisha ot_daniel ot_esther ot_ezra ot_nehemiah nt_baptist nt_magdalene nt_jairus nt_martha nt_maryb nt_paul nt_stephen nt_lydia nt_timothy nt_elizabeth nt_zechariah nt_andrew nt_james');
 const mothers=set('tamar rahab ruth bathsheba mary gen_eve gen_sarah gen_rebekah gen_rachel gen_leah');
 const family='noah gen_noahwife shem gen_shemwife gen_ham gen_hamwife gen_japheth gen_japhethwife'.split(' ');
 const cainBranch='cain gen_cainwife gen_cain_enoch gen_irad gen_meh gen_met gen_cain_lamech gen_adah gen_zillah gen_jabal gen_jubal gen_tubal gen_naamah'.split(' ');
 const companions=set('nt_andrew nt_peter nt_philip nt_nathanael nt_james nt_john nt_matthew nt_thomas nt_bartholomew nt_jamesa nt_thaddaeus nt_simon nt_judas nt_magdalene');
 const special={abel:9.3,gen_eve:39,cain:31,gen_cainwife:31,jesus:256,mary:237,joseph:189,nt_elizabeth:185,nt_zechariah:185,ot_uriah:147,bathsheba:151,nt_baptist:200,nt_paul:278};
 const position={
  adam:[35,19],gen_eve:[-15,-35],abel:[85,96],seth:[-47,50],enosh:[-76,-50],kenan:[-21,-88],mahalalel:[63,-84],jared:[2,12],
  enoch:[88,25],methuselah:[-102,10],lamech:[-33,105],noah:[23,20],shem:[-29,58],abraham:[26,7],isaac:[-30,-42],jacob:[48,-42],
  david:[8,0],ot_uriah:[-78,-57],bathsheba:[-53,61],joseph:[47,37],mary:[-46,15],nt_elizabeth:[-96,-65],jesus:[0,0],
  gen_sarah:[-65,73],gen_rebekah:[-90,-18],nt_martha:[-58,-60],nt_maryb:[51,-50]
 };
 const N=records.length,marks=[],anon=[],ranks=Array(12).fill(0),heat='#f8966f';
 const X=t=>27*t, Y=t=>19*sin(t*.23)+10*sin(t*.54), Z=t=>31*sin(t*.187)+12*cos(t*.31);
 let child=0;
 function setup(n,i){
   const r=noise(i+5),q=noise(i+47),b=noise(i+301),k=n.id,t=n.t,j=family.indexOf(k),ci=cainBranch.indexOf(k);
   n.idx=i;n.seed=r*tau;n.boat=j;n.cain=ci;n.dated=n.from!=null;n.major=n.group!=='entry'&&n.group!=='witness'&&n.group!=='crowd';
   n.strong=strong.has(k);n.featured=featured.has(k)||ci>=0||j>=0||n.t<76;
   n.ill=n.group==='heal';n.apostle=companions.has(k);
   n.prominent=n.major||n.featured;
   let high=n.prominent,angle=i*2.39996,rad=high?72+42*r:74+146*q;
   let y=rad*cos(angle),z=rad*1.48*sin(angle);
   if(n.group==='matt'||n.group==='luke'){
     let side=n.group==='matt'?1:-1;
     y=side*(53+19*sin(t*.41));z=side*66*cos(t*.4);
   }
   if(n.parent==='jacob'&&k!=='gen_dinah'){angle=child++*tau/12;y=97*cos(angle);z=106*sin(angle)}
   if(ci>=0){y=107+24*sin(ci*2.1);z=-122+63*cos(ci*1.14)}
   if(j>=0){y=82*cos(j*.79+.4);z=100*sin(j*.79+.4)}
   if(position[k])[y,z]=position[k];
   if(n.ill){y=128*cos(angle);z=175*sin(angle)}
   n.y=y;n.z=z;n.lag=k==='adam'||k==='jesus'?0:(r-.5)*(high?49:338);
   n.ink=n.annotation?'#c9c0a9':k==='jesus'?ivory:k==='enoch'?pearl:ci>=0||k==='abel'?heat:
     mothers.has(k)||k==='nt_elizabeth'?rose:n.group==='matt'?blue:n.group==='luke'?gold:
     n.ill||n.apostle?mint:n.major||j>=0?gold:n.featured?pearl:[pearl,'#edca96','#80bdbb','#afbedb'][i%4];
   n.parentNode=byId[n.parent];
   n.begin=t;
   if(t>85&&!n.dated&&!n.annotation&&!n.parentNode&&k!=='jesus'){
     n.begin=max(82.11,t-(n.ill?6.2:n.apostle?4.7:k==='mary'?4.2:1.3+r*2.8));
   }
   let duration=high?6.3:2.1+q*2.5;
   if(ci>=0)duration=18+11*b;if(t<76&&j<0)duration=min(duration,76-t);
   n.until=n.dated?clock.time(n.to):special[k]??(j>=0?91+q*6:n.apostle?(k==='nt_judas'?233:258):t+duration);
   if(t<76&&j<0)n.until=min(76,n.until);
   n.until=max(n.t+.01,n.until);
   n.actIndex=clamp(actTimes.filter(u=>t>=u).length-1,0,11);
   if(!n.anonymous)n.rank=ranks[n.actIndex]++;
   marks.push(n);
 }
 records.forEach(setup);
 // Individuals with no recorded name. The population is illustrative, never a census.
 // There are no oncoming specks. Each travels in the same direction as the genealogy.
 function crowd(start,stop,number,life,threshold){
   for(let i=0;i<number;i++){
     const id=N+anon.length,t=start+(stop-start)*(i+noise(id))/number;
     const p={id:'_'+id,t,group:'crowd',name:'',kin:[],anonymous:true};
     setup(p,id);p.begin=t;p.until=min(t+life*(.55+noise(id+5)),threshold);
     if(t<76){p.y*=.79;p.z*=.65}
     p.ink=['#bc8763','#689499','#c3a886'][id%3];anon.push(p);
   }
 }
 crowd(16,45,7,13,76);crowd(45,75,28,17,76);
 crowd(88,119,63,11,121);crowd(119,181,230,7,189);crowd(181,231,364,14,235);
 crowd(232,275,230,10,282);
 const indexed=marks.filter(n=>!n.anonymous),viewers=marks.filter(n=>n.t<232&&n.t>181);
 for(const n of viewers){
   n.pull=n.ill?1:n.apostle?.78:n.anonymous&&n.idx%3!==0?.74:0;
   if(n.pull)n.lag=n.ill?-49:n.apostle?-35:-51-noise(n.idx)*88;
 }
 // Shared recorded family origins, with unrecorded ancestry deliberately left unlinked.
 function raw(n,u){
   const age=u-n.begin,v=n.seed,amp=n.prominent?1:.72;
   let y=n.y+amp*(9*sin(u*.49+v)+6*cos(u*.31-v)),z=n.z+16*sin(u*.37+v);
   let lag=n.lag;
   if(n.id==='adam'){y*=smooth(u,0,5);z*=smooth(u,0,5)}
   if(n.id==='jesus'){y=z=lag=0;y+=222*smooth(u,252.4,256)}
   if(n.id==='bathsheba'){y+=3.4*band(u,145.4,147.6,.46)*sin(u*16)}
   if(n.boat>=0){
     const near=band(u,71,85,3.9);
     y=mix(y,-18+((n.boat%4)-1.5)*27,near);z=mix(z,(n.boat<4?-49:49)+10*sin(u*.51+n.boat),near);
     lag=mix(lag,(n.boat%2===0?11:-21),near);
   }
   if(n.pull){
     const p=n.ill?n.t:n.apostle?n.t+5:n.t+5.4;
     const strength=smooth(u,n.begin,p)*(1-smooth(u,p+1.6,n.ill?p+7:n.apostle?232:p+11))*n.pull;
     y=mix(y,(n.ill?17:26)*cos(v+u*.39),strength);z=mix(z,21*sin(v+u*.34),strength);
     lag=mix(lag,-7-11*sin(v),smooth(u,n.begin,p)*n.pull);
   }
   const shift=n.origin?mix(n.origin[0]-X(n.begin),n.lag,smooth(u,n.begin,n.begin+max(4,abs(n.origin[0]-X(n.begin)-n.lag)*.09))):n.lag;
   const carry=n.pull?lag:n.boat>=0?mix(shift,lag,.45):shift;
   return [X(u)+carry,Y(u)+y,Z(u)+z]
 }
 function world(n,u){
   let pos=raw(n,u);
   if(n.origin&&u-n.begin<n.grow){
     const f=smooth(u,n.begin,n.begin+n.grow);
     
     pos[1]=mix(n.origin[1],pos[1],f);pos[2]=mix(n.origin[2],pos[2],f)
   }
   return pos
 }
 for(const n of indexed){
   n.grow=n.id==='gen_eve'?1.9:n.t<76?3.65:n.parent==='jacob'?2.85:n.prominent?2:1.55;
   const p=n.id==='jesus'?byId.mary:n.id==='gen_eve'?byId.adam:n.parentNode;
   const alternates=[...new Set(n.entries.map(i=>atlas.registry[i].name.split(' (')[0]).filter(a=>!n.name.includes(a)&&!a.includes(n.name)))];
   n.also=alternates.join(' · ');
   if(p&&p.t<=n.begin&&p.until>=n.begin)n.origin=world(p,n.begin);
   if(n.origin&&!n.prominent)n.lag=clamp(n.lag,-70,70);
   if(n.id==='jesus')n.origin=null;
   
 }
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
 const planes=(i,s,h,size=132)=>{
   const d=-size+s*2*size;
   return [[d,h,-size],[size,h,d],[-d,h,size],[-size,h,-d]][i%4]
 };
 // 12 chapters along four equal walls, three gates on each side (Rev 21:12–16).
 // A node's location comes from narrative order, within-chapter rank and relationships.
 // No tribe/apostle pairing is inferred from its location.
 const finale=[];
 for(const n of indexed){
   const j=n.actIndex,ratio=(n.rank+.5)/ranks[j],a=Math.floor(j/3),u=(j%3+ratio)/3;
   const height=clamp((Math.log2(n.kin.length+1)*35+24*ratio-52),-91,96);
   n.city=planes(a,u,height,130-13*min(n.kin.length,6));
   n.city[1]+=12*sin(2*PI*ratio);
   for(const link of n.kin)if(link.node.idx<n.idx&&!link.rel.startsWith('같은 '))finale.push([n,link.node]);
 }
 const scratch=new Map();
 function sprite(col){
   if(scratch.has(col))return scratch.get(col);
   const cv=document.createElement('canvas');cv.width=cv.height=96;
   const k=cv.getContext('2d'),g=k.createRadialGradient(48,48,0,48,48,48);
   for(const [v,a] of [[0,'ff'],[.06,'d8'],[.16,'73'],[.34,'32'],[.63,'0d'],[1,'00']])g.addColorStop(v,col+a);
   k.fillStyle=g;k.fillRect(0,0,96,96);scratch.set(col,cv);return cv
 }
 const textWidths=new Map(),slots=new Map();let previous=-10,lastView='';
 const type=(size,weight=400)=>weight+' '+size+'px River,"Apple SD Gothic Neo","Malgun Gothic",sans-serif';
 function draw(t,w,h,yaw=0,pitch=0,zoom=1,focusId=null,dx=0,dy=0,still=false){
   const view=[w,h,zoom,yaw,pitch,focusId].join('/');if(abs(t-previous)>.36||view!==lastView)slots.clear();previous=t;lastView=view;
   const hits=[],labels=[],inView=[],focus=byId[focusId],mob=w<660,short=h<490;
   const cinematic=still?0:1;
   const city=smooth(t,276.9,286.3),fade=1-city;
   const autoYaw=(.31+.12*sin(t*.091)-.16*cos(t*.049)+.1*sin(t*.037))*cinematic;
   const turn=yaw+mix(autoYaw,.71+.055*(t-286)*cinematic,city);
   const tilt=pitch+mix(.13+.105*cos(.12*t)*cinematic,.36+.07*sin(t*.37)*cinematic,city);
   const ca=cos(turn),sa=sin(turn),ct=cos(tilt),st=sin(tilt);
   const base=min(w/(mob?460:720),h/(short?690:585)),focal=830;
   const lens=base*zoom*(1+.075*sin(.128*t)*cinematic+.36*(1-smooth(t,0,21))+.15*band(t,72,84,4)-.18*city);
   const midX=w*.5+dx,midY=h*(short?.46:mob?.44:.425)+dy;
   const offset=(mob?35:76)*smooth(t,0,9);
   let eye=[X(t)-offset,Y(t)*.67,Z(t)*.64];
   if(focus)eye=world(focus,clamp(t,focus.begin,focus.until));
   const focusCity=focus?.city||[0,0,0];
   function project(p,cityPoint=false){
     const ref=cityPoint?focusCity:eye;
     const x=p[0]-ref[0],y=p[1]-ref[1],z=p[2]-ref[2];
     const x1=ca*x-sa*z,z1=sa*x+ca*z;
     let depth=st*y+ct*z1,s=lens*focal/max(75,focal-depth);
     return [midX+s*x1,midY-s*(ct*y-st*z1),s,depth]
   }
   const P=p=>project(p,false),C=p=>project(p,true);
   const inside=(p,pad=30)=>p[3]<focal*.91&&p[0]>-pad&&p[0]<w+pad&&p[1]>-pad&&p[1]<h+pad;
   function haze(p,r,col,a){
     if(a<=.002||r<.6||!inside(p,r))return;
     c.globalAlpha=clamp(a);c.drawImage(sprite(col),p[0]-r,p[1]-r,r*2,r*2);
   }
   function dot(p,r,col,a=1){
     if(a<=.003||!inside(p,r))return;
     c.globalAlpha=clamp(a);c.fillStyle=col;c.beginPath();c.arc(p[0],p[1],max(.35,r),0,tau);c.fill()
   }
   function paint(pts,col,width,op,glow=false,dash=null){
     if(op<.003||pts.length<2)return;
     let prev=false;c.beginPath();
     for(const p of pts){
       if(p[3]>760){prev=false;continue}
       if(prev&&glow&&pts.length>4&&p!==pts.at(-1)){
         c.quadraticCurveTo(prev[0],prev[1],(prev[0]+p[0])*.5,(prev[1]+p[1])*.5)
       }else if(prev)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1]);prev=p
     }
     c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';
     if(glow){
       c.globalAlpha=clamp(op*.045);c.lineWidth=width*13;c.stroke();
       c.globalAlpha=clamp(op*.13);c.lineWidth=width*4.7;c.stroke()
     }
     c.lineWidth=max(.38,width);c.globalAlpha=clamp(op);
     if(dash)c.setLineDash(dash);c.stroke();if(dash)c.setLineDash([])
   }
   function arc(a,b,col,op,sz=1.15,dash=null,high=false){
     if(!a||!b||a[3]>750||b[3]>750||op<.004)return;
     c.beginPath();c.moveTo(a[0],a[1]);const k=(b[0]-a[0])*.51;
     c.bezierCurveTo(a[0]+k,a[1]-12,b[0]-k,b[1]-12,b[0],b[1]);
     c.strokeStyle=col;c.lineWidth=sz;c.globalAlpha=clamp(op);if(dash)c.setLineDash(dash);c.stroke();if(dash)c.setLineDash([]);
     if(high){c.lineWidth=sz*4;c.globalAlpha=op*.15;c.stroke()}
   }
   function label(n,p,name,ink,opacity,order,size=13){
     if(opacity>.018&&inside(p,4)&&name)labels.push({n,p,name,ink,opacity,order,size});
   }
   c.save();c.globalAlpha=1;c.fillStyle='#040910';c.fillRect(0,0,w,h);
   c.globalCompositeOperation='lighter';
   const intensity=band(t,175,240,10);
   const flood=band(t,71,87,5);
   // Volumetric washes are tied to chart locations, never independent moving dots.
   for(let i=max(0,Math.floor(t/9)-3);i<=t/9;i++){
     const u=i*9,p=P([X(u),Y(u)+65*sin(i),Z(u)-190]);
     haze(p,580*p[2],i%2?'#244654':'#2b4456',fade*.64*(i===0?1:smooth(t,u,u+5)))
   }
   const front=P([X(t),Y(t),Z(t)]);
   haze(front,455*front[2],'#59412e',(.21+.15*intensity)*(1-flood)*fade);
   haze(front,455*front[2],'#164459',.43*flood);
   if(t<14){
     const strength=1-smooth(t,0,14),a0=world(byId.adam,t);
     haze(P(a0),282*front[2],gold,strength*.31);
     // A single undivided light, before any second person appears.
     for(let i=0;i<65;i++){
       const r=i*.3,phase=cos(i*3.9),wave=sin(i*3.9),pts=[];
       for(let j=0;j<=22;j++){
         const u=j/22,depth=190*u*(1+.7*noise(i));
         const breadth=(8+23*noise(i+33))*sin(PI*u*.9)*u*1.85;
         const a=-depth+10*sin(u*6.28),b=(wave+sin(r+u*4+t*.46))*breadth,z=phase*breadth;
         pts.push(P([a0[0]+a,a0[1]+b,a0[2]+z]));
       }
       paint(pts,i%4?gold:pearl,.38+.4*noise(i),strength*(.016+.12*noise(i+30)))
     }
   }
   const map=smooth(zoom,1.1,1.95);
   const archive=city>.6;
   const framePoint=n=>archive?C(n.city):P(world(n,clamp(t,n.begin,n.until)));
   const personal=new Set(focus?focus.kin.map(k=>k.node):[]);
   const ageYear=clock.year(t);
   
   if(fade>.001){
     for(const n of marks){
       if(t<n.begin)continue;
       const u=min(t,n.until),past=max(0,t-n.until),time=u-n.begin;
       const main=n.prominent,selected=n===focus,relative=personal.has(n);
       const valid=t>=n.t&&t<n.until,known=n.dated;
       const dim=(focus&&!(selected||relative))?.34:1;
       const persistence=n.id==='abel'?6:main?8:2.8;
       if(past>=persistence&&!selected&&!relative)continue;
       if(t>=76&&t<82.1&&n.boat<0&&!selected&&past>=.001&&t>77.3)continue;
       const a=fade*(1-smooth(past,0,persistence))*(n.boat<0&&n.t<76?1-smooth(t,75.75,77.3):1)*dim;
       if(a<.001&&!selected&&!relative)continue;
       const pos=world(n,u),p=P(pos);
       const rising=n.id==='enoch'&&t>=44.3,jesus=n.id==='jesus';
       const power=clamp(sqrt(p[2]),.5,2.6);
       const f=selected?1:clamp(.86+p[3]*.0009,.36,1);
       const glint=n.id==='adam'?1:smooth(t,n.begin,n.begin+.55);
       let light=a*f*glint;
       let v=clamp(t-n.t,0,10);
       const showName=t>=n.t,major=n.major||n.strong||n.boat>=0;
       
       const window=main?(known?28:16):n.anonymous?3.65:4.2;
       const start=max(n.begin,u-window),steps=main?min(100,Math.ceil((u-start)*4)):n.anonymous?4:7;
       const size=n.id==='jesus'?2.05:n.strong?1.6:major?1.26:main?.93:n.anonymous?.54:.68;
       if(time>.014&&(!n.annotation)&&steps>0&&(inside(p,390)||main)){
         const points=[];
         for(let i=0;i<=steps;i++)points.push(P(world(n,mix(start,u,i/steps))));
         const alpha=a*f*(jesus?.95:n.strong?.8:major?.64:main?.54:n.anonymous?.16:.27);
         const width=size*power;
         paint(points,n.ink,width,jesus?alpha*.46:alpha,main);
         if(jesus)paint(points,ivory,width*1.12,alpha,false,[.45,6.6*power]);
         if(main&&alpha>.13){
           for(let s of [-1,1]){
             const filament=[];
             for(let i=0;i<=steps;i++){
               const x=mix(start,u,i/steps),r=world(n,x),drift=s*(2.1+2.25*sin(x*.54+n.seed))*sin(PI*i/steps);
               r[1]+=drift;r[2]-=drift*2;filament.push(P(r))
             }
             paint(filament,n.ink,.6*power,alpha*.54)
           }
         }
       }
       if(!inside(p,220)&&!rising)continue;
       if(showName&&n.parentNode&&(!n.origin||jesus)&&t-n.t<6&&n.parentNode.t<=t){
         const parent=P(world(n.parentNode,clamp(n.t,n.parentNode.begin,n.parentNode.until)));
         arc(parent,P(world(n,n.t)),jesus?ivory:n.ink,.56*a*(1-smooth(v,2,6)),jesus?1.8:1,[1,4],jesus)
       }
       if(rising){
         const lift=smooth(t,44.3,47.8),path=[];
         for(let m=0;m<=25;m++){
           const r=m/25*lift;path.push(P([pos[0]+r*75,pos[1]+r*188,pos[2]+46*sin(r*PI)]))
         }
         const head=path.at(-1),g=1-smooth(t,47,48.3);
         paint(path,pearl,1.7,g*.86,true);haze(head,65*power,pearl,g*.78);dot(head,3*power,ivory,g);
         label(n,head,'에녹 · 옮겨짐',pearl,g,120,16);continue;
       }
       const on=t<n.until||(selected&&t===n.t);
       
       if(!on)continue;
       if(n.annotation){
         paint([[p[0]-3,p[1]-2],[p[0]+3,p[1]+2]],n.ink,1,light)
       }else{
         const born=1-smooth(t,n.t,n.t+1.6);
         const rr=power*(jesus?4:n.strong?2.95:major?2.25:main?1.8:n.anonymous?1.05:1.28);
         if(jesus)light*=1-.86*band(t,237,248,3);
         if(main||selected||!n.anonymous)haze(p,rr*(main?11+7*born:6),n.ink,light*(main?.86:.55));
         if(n.strong||selected)haze(p,rr*22,n.ink,light*.23);
         dot(p,rr,n.ink,light*(n.anonymous?.62:1));
         if(main)dot(p,rr*.57,'#fff9e7',light)
       }
       if(!showName||n.anonymous)continue;
       const active=selected||relative;
       const mass=n.boat>=0&&t>74.6&&t<83;
       const weight=selected?200:relative?150:jesus?140:mass?124:n.strong?115:major?100:main?74:26;
       const length=main?5.4:1.65;
       const alpha=active?1:major||mass?1:main?.88:max(map*.92,(1-smooth(v,length*.56,length))*.57);
       const year=known&&t<119&&!past&&t>=12.7&&t>=n.t+.72&&ageYear<n.to&&ageYear>n.from;
       const display=n.id==='gen_cain_enoch'?'에녹 · 가인의 아들':n.id==='gen_cain_lamech'?'라멕 · 가인의 자손':n.name;
       const name=display+(n.also&&(v<2.45||selected)?' · '+n.also:'')+(year&&(!mob||zoom>1.13||n.strong)?'  '+(ageYear-n.from)+'세':'');
       let op=alpha*a*max(selected?1:0,smooth(t,n.t,n.t+.32),n.id==='adam'?1:0);
       const fs=selected?18:jesus?21:major?(mob?13:16):main?(mob?12:14):map>.4?13:11;
       label(n,p,name,n.ink,op,weight+min(8,9-v),fs);
       if(inside(p,8))inView.push({n,p,weight});
     }

     // Only pairs named in the text receive these secondary arcs.
     for(const [a,b,col,from,to] of [
       ['adam','gen_eve',rose,2.2,13],['gen_eve','seth',rose,12.7,17],['ot_uriah','bathsheba',pearl,145.4,147.3],
       ['david','bathsheba',rose,145.5,150],['bathsheba','solomon',rose,147.2,150.4],
       ['ruth','obed',rose,141.3,144],['rahab','boaz',rose,138.6,142],['tamar','perez',rose,120.2,124],
       ['neri','shealtiel',gold,163.2,168],['heli','joseph',gold,179.2,184],
       ['nt_elizabeth','mary',rose,179.6,186],['joseph','mary',pearl,179.6,184.6],['mary','jesus',rose,181,186],
       ['nt_maryb','lazarus',pearl,227,231],['nt_martha','lazarus',pearl,227,231]
     ]){
       const first=byId[a],last=byId[b],k=band(t,from,to,.68);
       if(!first||!last||!k||t<max(first.t,last.t))continue;
       arc(framePoint(first),framePoint(last),col,k*.79,1.12,a==='mary'?null:[1.1,4],true);
     }
     // Landmarks are compact local models. They share the camera basis and the
     // time coordinate rather than taking over the viewport.
     let event=t>=75&&t<85?0:t>=129&&t<135?1:t>=156.6&&t<164.3?2:-1;
     if(event>=0){
       const u=event===2?151+(t-156.6)*11/7.7:t;
       const elev=event===0?96:112,depth=event===0?3:-87;
       const size=[.357,.326,.31][event];
       const pin=(x,y,z)=>{
         const p=P([X(t)-38+size*x,Y(t)+elev+size*y,Z(t)+depth+size*z]);p[2]*=size;return p
       };
       if(inside(pin(0,0,0),180)){
         c.save();c.globalCompositeOperation='source-over';c.globalAlpha=focus?.48:.96;tableau(c,u,pin);c.restore()
       }
     }
     if(t>178&&t<190){
       const birth=band(t,178.4,189,3.25);
       const mother=world(byId.mary,t),child=world(byId.jesus,t);
       const o=mother.map((v,i)=>mix(v,child[i],smooth(t,179.95,181.3)));
       const p=P(o);
       haze(p,148*p[2],ivory,birth*.48);
       for(let i=0;i<31;i++){
         const m=noise(i+42),a=i*2.4,r=(26+62*m)*birth;
         const z=P([o[0]+r*cos(a),o[1]+(69+89*m)*birth,o[2]+r*sin(a)]);
         paint([p,z],ivory,.48,birth*(.21-.18*m))
       }
     }
     if(t>=229&&t<253.6){
       const opacity=band(t,230.8,252.9,2.6),o=world(byId.jesus,t);
       const cross=(x,y,z=0)=>P([o[0]+x*opacity,o[1]+y*opacity,o[2]+z]);
       const strength=opacity*(1-.79*band(t,237.7,247.6,2.8));
       const light=band(t,244.4,252,3.5);
       haze(cross(0,26),190*lens,ivory,strength*(.26+.62*light));
       for(const path of [[cross(0,-83),cross(0,79)],[cross(-47,30),cross(47,30)]]){
         paint(path,gold,4*lens,strength*.58,true);
         paint(path,ivory,1.38*lens,strength,true)
       }
       if(light>0)for(let i=0;i<52;i++){
         const a=i*2.4,k=light*(.25+.75*noise(i)),v=clamp((t-244.6)/6);
         const ray=r=>cross(193*r*cos(a),30+175*r*sin(a),78*r*cos(i));
         paint([ray(v*.71),ray(.02+v*(.9+noise(i)*.76))],ivory,.69,k*.27);
       }
     }
     if(t>251.3&&t<258.6){
       const rise=band(t,251.3,258.6,2.1),portal=world(byId.jesus,clamp(t,252,256));
       for(let i=0;i<60;i++){
         const a=i*2.4+t*.26,r=(45+noise(i)*150)*(1-.95*smooth(t,251.4,256.5));
         const v=P([portal[0]+r*cos(a),portal[1]+r*sin(a),portal[2]+r*sin(4*a)]);
         paint([v,P(portal)],pearl,.72,rise*.19);haze(v,40*v[2],pearl,rise*.063)
       }
       haze(P(portal),215*lens,ivory,rise*.61);
     }
   }
   if(city>.0001){
     const k=city,sketch=smooth(t,280,287),tone='#f5cd91',F=(i,s,h,r)=>C(planes(i,s,h,r));
     haze(C([0,0,0]),380*lens,'#32636c',k*.51);
     for(let i=0;i<4;i++){
       const wall=(a,b,opacity=.59,l=1)=>paint([a,b],tone,l,sketch*opacity,true);
       for(const edge of [-132,132])wall(F(i,0,edge),F(i,1,edge),edge>0?.42:.8);
       wall(F(i,0,-132),F(i,0,132),.53);
       for(let j=0;j<3;j++){
         const s=(j+.5)/3;
         for(let g=0;g<3;g++)wall(F(i,s-.148,-126+g*3),F(i,s+.148,-126+g*3),.63,.86);
         let points=[F(i,s-.052,-116)];
         for(let a=0;a<=16;a++)points.push(F(i,s-.052*cos(PI*a/16),-73+13.73*sin(PI*a/16)));
         points.push(F(i,s+.052,-116));paint(points,ivory,1.3,sketch*.97,true);
         haze(F(i,s,-96),39*lens,ivory,sketch*.37)
       }
     }
     // Keep lineages inside the cube and draw their real adjacency. No numerological links.
     for(const [a,b] of finale){
       if(max(a.t,b.t)>t)continue;
       const p=C(a.city),q=C(b.city);
       if(!inside(p,20)&&!inside(q,20))continue;
       const near=dist(a.city,b.city)<80;
       paint([p,q],near?a.ink:pearl,.57,k*(near?.205:.055));
     }
     for(const n of indexed){
       if(n.t>t)continue;
       const p=C(n.city);if(!inside(p,12))continue;
       const special=n.strong||n===focus;
       const a=clamp(.6+p[3]/460,.24,.94)*k;
       const radius=clamp(sqrt(p[2])*(special?2.23:.88),.49,4.7);
       if(special)haze(p,17*p[2],n.ink,a);
       dot(p,radius,n.ink,a);
       if(archive)inView.push({n,p,weight:special?30:4});
       if(archive&&(zoom>1.35||n===focus||personal.has(n)))
         label(n,p,n.name,n.ink,n===focus?1:k*max(.21,map*.93),n===focus?180:personal.has(n)?153:special?76:14,special?15:12);
     }
     const u=smooth(t,283.4,288);
     if(u>0){
       const path=[];
       for(let i=0;i<=50;i++){
         const v=(1-i/50*u);
         path.push(C([125*v,-96*v+30*sin(PI*v),45*v+17*sin(v*tau)]))
       }
       const p=path.at(-1);paint(path,ivory,1.32,u,true);haze(p,72*lens,ivory,u*.78);dot(p,2.64,ivory,u);
       if(!focus&&zoom<1.7)label(null,p,'오늘의 나',ivory,u,130,15)
     }
   }
   // At higher magnification, explore relationships in situ. A historic endpoint
   // is an outlined marker, not an additional living person.
   if(map>.01||focus){
     const shown=new Set(inView.map(v=>v.n)),ordered=focus?[focus]:inView.filter(a=>!a.n.annotation).sort((a,b)=>b.weight-a.weight).map(a=>a.n);
     let edgeCount=0;
     for(const n of ordered){
       const p=framePoint(n);
       for(const {node:b,rel} of n.kin){
         if((!archive&&b.t>t)||(!focus&&(!shown.has(b)||n.idx<b.idx))||((rel==='동생을 죽임')&&t<9.3))continue;
         const q=framePoint(b);if(!inside(q,30))continue;
         const special=focus&&n===focus;
         const biologic=/^(아들|딸|어머니|아버지|부모|윗대|다음 세대)$/.test(rel)&&!(b.id==='joseph'&&n.id==='jesus'||b.id==='jesus'&&n.id==='joseph');
         const mention=rel.startsWith('같은 ');
         arc(p,q,mention?'#a3b0cb':biologic?gold:pearl,mention?(special?.53:map*.14):special?.77:map*.27,special?1.3:.83,biologic?null:mention?[.5,7]:[1.5,4],false);
         if(special&&!shown.has(b)){
           c.globalAlpha=.65;c.beginPath();c.strokeStyle=b.ink;c.lineWidth=1;c.arc(q[0],q[1],3.6,0,tau);c.stroke();
           label(b,q,b.name,b.ink,.89,122,13)
         }
         if(++edgeCount>130)break
       }
       if(edgeCount>130)break
     }
   }
   // Screen-aligned type has 3D anchors. Resolve collisions in priority order.
   c.globalCompositeOperation='source-over';c.textBaseline='middle';
   const taken=[],low=short?50:mob?107:98,high=h-(short?129:mob?218:198);
   function print(n,p,name,ink,opacity,order,size){
     const bold=order>90,subtle=order<50,margin=mob?11:22;
     const font=type(size,bold?500:400);c.font=font;
     let cache=font+name;
     let width=textWidths.get(cache);
     if(!width){width=c.measureText(name).width;textWidths.set(cache,width)}
     const pad=(bold?11:7),hh=size*.61,dirs=[[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,1],[1,1],[-1,-1],[.8,-2],[-.8,2],[1,2],[-1,-2]];
     const maxTry=bold?dirs.length:subtle?4:8;
     const preferred=slots.get(n)??0;
     for(let attempt=0;attempt<maxTry;attempt++){
       const i=(preferred+attempt)%maxTry;
       let [sx,sy]=dirs[i],x=p[0]+sx*(width/2+pad),y=p[1]+sy*(size+4);
       if(i>=8){x=clamp(x,margin+width/2,w-margin-width/2);y=clamp(y,low+hh,high-hh)}
       const l=x-width/2,r=x+width/2;
       if(l<margin-1||r>w-margin+1||y-hh<low-1||y+hh>high+1)continue;
       if(taken.some(d=>l<d[1]+6&&r>d[0]-6&&abs(y-d[2])<hh+d[3]+2))continue;
       if(i>=2&&!subtle)paint([p,[x-sx*width*.47,y-sy*5]],ink,.65,.47*opacity);
       c.globalAlpha=clamp(opacity);c.textAlign='center';
       c.strokeStyle='#040a11b0';c.lineWidth=3.4;c.strokeText(name,x,y);
       c.fillStyle=bold&&ink===gold?'#ffe7bd':ink;c.fillText(name,x,y);
       taken.push([l,r,y,hh]);
       if(n){slots.set(n,i);hits.push({id:n.id,x,y,width})}
       return true
     }
     return false;
   }
   labels.sort((a,b)=>b.order-a.order);
   const seen=new Set();
   for(const v of labels){
     if(v.n&&seen.has(v.n))continue;
     if(print(v.n,v.p,v.name,v.ink,v.opacity,v.order,v.size))seen.add(v.n);
   }
   // Where a projected label has no room, place the name at the edge of its
   // own quadrant. The compact label follows the corresponding depth projection.
   // A short rolling window lets late arrivals share crowded passages in Chronicles.
   if(!focus&&zoom<=1.25&&t>=0&&t<280.4){
     const range=mob?.83:1.24,span=mob?54:68;
     const cols=max(4,Math.floor((w-24)/span)),rows=max(2,Math.floor((high-low)/15));
     const step=(w-24)/cols,cell=(high-low)/rows;
     for(const n of indexed){
       if(n.t>t)break;
       const v=t-n.t;
       if(v>=range||seen.has(n)||v<.025)continue;
       const p=P(world(n,min(n.until,t)));
       const ix=clamp(Math.floor((p[0]-12)/step),0,cols-1),iy=clamp(Math.floor((p[1]-low)/cell),0,rows-1);
       const s=n.name,sz=mob?10:11,font=type(sz,400);c.font=font;
       const dim=clamp(.76+p[3]*.0007,.4,1);
       const a=band(v,0,range,range*.23)*dim*.51;
       if(a<.025)continue;
       const width=min(c.measureText(s).width,step-5);
       let placed=false;
       for(let k=0;k<=max(cols,rows)&&!placed;k++){
         for(let x0=max(0,ix-k);x0<=min(cols-1,ix+k)&&!placed;x0++){
           for(let y0=max(0,iy-k);y0<=min(rows-1,iy+k);y0++){
             if(abs(y0-iy)!==k&&abs(x0-ix)!==k)continue;
             let x=12+(x0+.5)*step,y=low+(y0+.5)*cell;
             const left=x-width/2,right=x+width/2;
             if(taken.some(d=>left<d[1]+2&&right>d[0]-2&&abs(y-d[2])<6.9+d[3]))continue;
             c.globalAlpha=a;c.fillStyle=n.ink;c.textAlign='center';c.fillText(s,x,y,step-5);
             hits.push({id:n.id,x,y,width});taken.push([left,right,y,6]);placed=true;break
           }
         }
       }
     }
   }
   // All projected people can be selected, including suppressed small labels.
   inView.sort((a,b)=>b.weight-a.weight||b.p[3]-a.p[3]);
   for(const {n,p} of inView)hits.push({id:n.id,x:p[0],y:p[1],width:6,pin:true});
   c.restore();return hits;
 }
 draw.nodes=indexed;draw.frame=world;draw.traces=marks;
 return draw
}
