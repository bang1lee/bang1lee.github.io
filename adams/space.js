'use strict';
// One clock for the captions, cursor, births, deaths, lifetimes and deep links.
// The pauses preserve the year at an event even when the camera keeps moving.
function lineageClock(people){
 const lives=people.filter(n=>n.from!=null&&n.to!=null).slice().sort((a,b)=>a.from-b.from);
 const keys=lives.map(n=>[n.t,n.from]).concat([
  [1.4,0],[29.6,622],[31.8,687],[39.4,874],[41.2,930],[42.3,930],
  [44.3,987],[46.9,987],[48.2,1056],[67.4,1558],[75,1648],[75.5,1651],
  [76,1656],[81.9,1656],[92.8,1878],[95.7,2006],[97.1,2008],[102.2,2108],
  [109,2158],[111.2,2168],[112.6,2183],[115,2244],[119,2315]
 ]).sort((a,b)=>a[0]-b[0]);
 function at(x,k){
   let i=keys.findIndex(row=>row[k]>=x);
   if(i<0)return keys.at(-1)[1-k];if(i===0)return keys[0][1-k];
   const a=keys[i-1],b=keys[i];
   return a[1-k]+(x-a[k])/(b[k]-a[k])*(b[1-k]-a[1-k]);
 }
 const raw=t=>at(t,0),year=t=>Math.floor(raw(t)+1e-8),time=y=>at(y,1);
 const alive=t=>lives.filter(n=>n.t<=t&&year(t)<n.to);
 return {lives,raw,year,time,alive};
}

// Cartesian units for scenery and the genealogy. Only the projection is in CSS pixels.
function makeScene(canvas,people){
 const c=canvas.getContext('2d',{alpha:false}), tau=Math.PI*2, sin=Math.sin,cos=Math.cos;
 const clip=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),ease=v=>(v=clip(v),v*v*(3-2*v));
 const mix=(a,b,f)=>a+(b-a)*f;
 const smooth=(t,l,h)=>ease((t-l)/(h-l)),gate=(t,a,b,r)=>smooth(t,a,a+r)*(1-smooth(t,b-r,b));
 const interp=(pairs,v)=>{
   const k=pairs.findIndex(([u])=>u>=v);
   if(k<0)return pairs.at(-1)[1];if(!k)return pairs[0][1];
   const [x,y]=pairs[k-1],[X,Y]=pairs[k];return mix(y,Y,(v-x)/(X-x));
 };
 const X=t=>interp([[0,0],[13,119],[31,482],[48,720],[75,1080],[82,1110],[96,1570],[110,1780],[115,1900],[129,2380],[145,2920],[181,4610],[197,4890],[218,5550],[233,5830]],t);
 const gold='#f3bd6a',blue='#77dbf9',rose='#ffa4ac',light='#fff1c2';
 const matriarchs=['tamar','rahab','ruth','bathsheba','mary'];
 const emphasis='adam seth enoch methuselah lamech noah shem abraham isaac jacob judah moses david solomon nathan isaiah jeremiah zerubbabel mary jesus lazarus ruth'.split(' ');
 const pool=people.filter(p=>p.group==='witness').sort((a,b)=>a.t-b.t).map((n,order)=>({...n,order}));
 const featured=new Set(('gen_eve gen_ham gen_japheth gen_sarah gen_rebekah gen_rachel gen_leah gen_miriam gen_aaron gen_joshua ot_deborah ot_gideon ot_samuel ot_uriah ot_elijah ot_elisha ot_daniel ot_esther ot_ezra ot_nehemiah nt_baptist nt_peter nt_magdalene nt_jairus nt_martha nt_maryb nt_paul nt_stephen nt_lydia nt_timothy').split(' '));
 const all=Object.fromEntries(pool.map(n=>[n.id,n])),nodes=[],edges=[],children=people.filter(p=>p.parent==='jacob');
 let gen=0,heal=0;
 for(let p of people){
   if(p.group==='witness')continue;
   let x=X(p.t),y=26*sin(x*.014),z=52*cos(x*.016),color=gold,branch=0;
   if(p.from!=null){
     y=67*cos(gen*.9+.72);z=72*sin(gen*.82+.64);gen++;

   }
   if(p.id==='cain'||p.id==='abel'){y=p.id==='cain'?104:-72; z=-68;color='#d98d65'}
   if(p.parent==='jacob'){
     let j=children.indexOf(p);
     x=1930+65*sin(j*.3);y=(5.5-j)*20;z=86*cos(.53*j);
     if(p.id!=='judah')color='#da8472';
   }
   if(matriarchs.includes(p.id)){y=-81;z=56;color=rose}
   if(['moses','isaiah','jeremiah'].includes(p.id)){y=94;z=-50;color=light}
   if(['matt','luke'].includes(p.group)){
     branch=p.group==='matt'?1:-1;color=branch===1?blue:gold;
     y=(56+16*sin(x*.014))*branch;
     z=82*cos(x*.011)*branch;
   }
   if(['david','shealtiel','zerubbabel','joseph','jesus'].includes(p.id)){y=z=0;color=light}
   if(p.group==='heal'){let j=heal++;y=(j%2?-1:1)*(67+(j*27)%45);z=sin(j*5)*78;color='#91ddd8'}
   let n={...p,x,y,z,color,important:emphasis.includes(p.id)};
   all[p.id]=n;nodes.push(n);
 }
 const clock=lineageClock(people),dated=clock.lives.map(n=>all[n.id]);
 for(const n of nodes){
   if(n.parent&&n.group!=='heal'&&n.id!=='jesus')edges.push([all[n.parent],n,n.group==='main'&&all[n.parent].group==='matt'?blue:n.color]);
 }
 for(const [from,to] of [['neri','shealtiel'],['heli','joseph'],['mary','jesus'],['tamar','perez'],['rahab','boaz'],['ruth','obed'],['bathsheba','solomon'],['bathsheba','nathan']])edges.push([all[from],all[to],all[from].color]);
 let seed=94;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const dust=Array.from({length:900},()=>[rand(),rand(),rand(),rand()]);
 function bloom(x,y,r,color,alpha=1,ratio=1){
   if(r<.15||alpha<=0)return;
   c.save();c.translate(x,y);c.scale(1,ratio);
   let g=c.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,color);g.addColorStop(.21,color+'75');g.addColorStop(.55,color+'22');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.globalAlpha*=clip(alpha);c.fillRect(-r,-r,r*2,r*2);c.restore();
 }
 function stroke(pts,color,width=1,a=1){
   if(a<=0||pts.length<2)return;
   c.save();c.globalAlpha*=clip(a);c.lineWidth=width;c.strokeStyle=color;c.beginPath();
   for(let [x,y] of pts)c.lineTo(x,y);
   c.stroke();c.restore()
 }
 function jewel(x,y,r,color,star=false){
   c.save();c.globalCompositeOperation='lighter';
   bloom(x,y,r*6,color,.47);bloom(x,y,r*14,color,.19,.15);
   if(star){bloom(x,y,r*20,color,.36,.1);bloom(x,y,r*2.1,color,.33,4)}
   c.restore();
   let g=c.createRadialGradient(x-r*.18,y-r*.45,.01,x,y,r);
   g.addColorStop(0,'#ffffff');g.addColorStop(.34,light);g.addColorStop(.71,color+'98');g.addColorStop(.92,color);g.addColorStop(1,'#ffefca');
   c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,tau);c.fill();
 }
 function draw(t,w,h,yaw=0,pitch=0,zoom=1,id=null,view=false,now=t){
   const pick=typeof id==='object'?id:all[id],onTree=pick&&pick.x!=null,mob=w<650,short=h<495;
   const finale=view?1:smooth(t,257,276);
   const drive=smooth(t,112,116)*(1-smooth(t,221,233));
   const cross=gate(t,230,266,5),black=smooth(t,240,241)*(1-smooth(t,244,244.45));
   const event=view?0:Math.max(gate(t,129,135,.96),gate(t,151,162,1.24));
   const here=onTree?pick.x:X(t),cx=mix(here-(onTree?0:(mob?57:112)*drive),2840,finale);
   const anchor=onTree?pick.y:0,depth=onTree?pick.z:0;
   const phi=(.38*cos(t*.057)+.13*sin(t*.127))*(1-cross)*(1-finale)+yaw;
   const theta=.135*cos(t*.04)*(1-cross)*(1-finale)+pitch;
   const ca=cos(phi),sa=sin(phi),cb=cos(theta),sb=sin(theta);
   const midY=h*(short?.438:mob?.426:.448),midX=w*.5;
   const world=Math.min(w/(mob?428:660),h/(short?469:427));
   const scale=mix(world,Math.min(w/6630,h/1230),finale)*zoom;
   const dist=mix(805,6200,finale);
   function project(x,y,z){
     let a=ca*x-sa*z,b=sa*x+ca*z,d=dist-(cb*b+sb*y);
     let k=dist*scale/Math.max(dist*.12,d);
     return [midX+a*k,midY-(cb*y-sb*b)*k,k,d]
   }
   const P=(x,y,z)=>project(x-cx,y-anchor,z-depth);
   c.globalAlpha=1;c.fillStyle='#03060d';c.fillRect(0,0,w,h);
   if(black>=1)return [];
   c.save();c.globalAlpha*=1-black;
   const flash=gate(t,243.95,248,.4)*clip(1-(t-244)/4);
   bloom(w*.44,midY,w*.83,'#1b3654',.43,h/w*.78);
   bloom(w*.69,midY,w*.54,'#39233d',.19,h/w*.58);
   bloom(w*.48,midY,w*.72,'#af763f',.14+.14*finale+flash*.54,.18);
   const promise=gate(t,94,104,2)+gate(t,177,188,3);
   for(let i=0;i<dust.length;i++){
     let [a,b,z,u]=dust[i],x=((a+12-(cx+now*1.3)*(z+.2)/4100-yaw*.14)%1+1)%1*w;
     let y=(b+.015*sin(now*.22+u*30)+pitch*z*.19)*h;
     c.globalAlpha=(.16+.48*z*z)*(.77+.23*sin(now*.84+u*56))*(1-black);
     let r=.26+z*z*.98;
     if((promise||finale)&&u>.944)bloom(x,y,10,'#ffda97',Math.max(promise,finale));
     c.fillStyle=u>.66?'#f3cd8f':'#a6ccea';c.fillRect(x,y,r,r)
   }
   c.globalAlpha=1-black;c.lineCap='round';c.lineJoin='round';
   const hits=[],labs=[];
   // A common river of anonymous lives. Paths are sampled in three dimensions,
   // then projected. Their strands represent humanity, not invented parentage.
   const frontEarly=1-smooth(t,114,116);
   const birthX=mix(w*.74,mix(w-(mob?Math.min(124,w*.35):Math.min(238,w*.224))-8,w*(mob?.38:.456),1-smooth(t,1,10)),frontEarly);
   const streamH=h*(short?.437:mob?.421:.448);
   const cloudAmp=Math.max(50,Math.min(w*.235,h*(short?.2:.221)));
   const expose=smooth(t,1.6,10)*(1-cross*.91);
   const flood=gate(t,75.7,84.6,1.02);
   const yearHere=clock.raw(t);
   const originX=frontEarly*clip(birthX-yearHere*(birthX-(mob?16:w*.065))/mix(mix(260,940,smooth(t,10,44)),665,smooth(t,80,94))*clip(zoom,.5,3),-160,birthX)-(1-frontEarly)*w*.087;
   let originY=streamH;
   function river(u,i){
     const angle=4.7*u+.06*t+2.39996*i+yaw*.4;
     const z=sin(angle)*(.6+.31*sin(i*18.77))+.16*sin(15*u-t*.14+.3*i);
     const phase=sin((u*1.38+1)*Math.PI+i*.51-.23*t);
     const envelope=Math.pow(clip(u*2.7),.65);
     const amp=cloudAmp*envelope*(.88+.17*phase);
     const dy=amp*(cos(angle)*(.69+.34*sin(i*6.07))+.17*sin(9*u-.19*t));
     const k=1/(1-.15*z*envelope);
     const x=mix(originX,birthX,u)+envelope*(z*22*(yaw+.42)+4*sin(6*u+i));
     const y=mix(originY,streamH,ease(clip(u*1.76)))+(dy+amp*(.17*phase+.16*z*sin(pitch)))*k;
     return [x,y,k]
   }
   function braid(){
    c.save();c.globalAlpha*=expose*(.96-.4*flood);
    const max=mob?17:25;
    for(let i=0;i<max;i++){
      const ink=i%3===0?'#71b6d8':i%3===1?'#e4a26d':'#dce5ef';
      const ps=[];
      for(let j=0;j<=40;j++)ps.push(river(j/40,i));
      stroke(ps,ink,.64,i%3===0?.16:.085);
      for(let j=0;j<28;j++){
        const a=dust[i*28+j],u=(a[0]+t*(.026+.012*a[2]))%1;
        const [x,y,k]=river(u,i),f=sin(u*Math.PI)**.44;
        let bright=(.32+.68*a[3])*(.7+.28*sin(a[1]*78+now*1.4));
        const cy=y+(a[2]-.5)*22*f,rad=(.5+1.17*a[2])*k;
        c.save();c.globalAlpha*=f*bright;
        c.fillStyle=ink;c.fillRect(x,cy,rad*1.42,rad);
        if(a[1]>.86)bloom(x,cy,8*rad,ink,.64,.42);
        c.restore()
      }
    }
    c.restore();
   }
   if(expose>0&&t>=115.35)braid();
   const occupiedPeople=[];
   const cast=pool.filter(n=>n.t<=t&&n.t>t-3.6);
   // Recently active lives are points even when the camera can fit only one or two labels.
   const renderCast=()=>{
     if(cross>.1||t<2)return;
     for(const n of cast){
       const age=t-n.t,f=smooth(age,0,.6),i=n.order;
       const [x,y]=river(.13+.56*((i*47%103)/103)+age*.044,i%17);
       const bright=(1-smooth(age,1,3.6))*f;
       bloom(x,y,8.6,'#bbecff',bright*.75);bloom(x,y,2.4,light,bright)
     }
   };
   const note=(n,x,y,opacity,hot=false)=>{
     if(opacity<.01)return;
     c.save();c.globalAlpha*=opacity;
     jewel(x,y,hot?4.1:2.5,'#a8d4df',hot);
     const size=(mob?12.5:14)+(hot?2:0);
     c.font='600 '+size+'px Adams,serif';
     let tw=c.measureText(n.name).width;
     let mx=clip(x,tw*.5+6,w-tw*.5-6),my=y-18;
     c.textBaseline='middle';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#050a16';c.strokeText(n.name,mx,my);
     c.fillStyle=hot?light:'#cae0ec';c.fillText(n.name,mx,my);
     if(opacity>.24){
       hits.push({x:mx,y:my,width:tw,id:n.id},{x,y,id:n.id});
       occupiedPeople.push([mx-tw/2,mx+tw/2,my],[mx-6,mx+6,y])
     }
     c.restore()
   };
   // Each secondary name resolves out of an existing moving particle.
   // Focus is always available through the list even at very high density.
   function witnesses(){
     if(black>.2)return;
     if(onTree)return;
     const solo=pick?.group==='witness'||pick?.group==='index';
     const names=solo?[pick]:cast.filter(n=>featured.has(n.id)||n.name.length<8&&n.order%7===0&&t>=115&&t<145);
     names.sort((a,b)=>Number(featured.has(b.id))-Number(featured.has(a.id))||a.t-b.t);
     renderCast();
     if(!solo&&((t>75&&t<82.1)||(t>=178.8&&t<=183.8)||(t>=230&&t<258)||t>280))return;
     const cells=mob||short?1:2;
     const shown=new Set();
     const baseH=short?Math.max(82,h*.33):Math.max(127,h*.22);
     for(let n of names){
       let i=n.order??0;
       let cell=solo?0:i%cells;if(shown.has(cell)&&cells>1)cell=1-cell;
       if(shown.has(cell))continue;
       const age=t-n.t;
       const alpha=solo?1:(1-smooth(age,2.28,3.6));
       if(!alpha)continue;
       shown.add(cell);
       const tipX=solo?w*(mob?.32:.27):w*(cell===0?(mob?.18:.137):.35)-age*w*.012;
       const tipY=solo?Math.max(short?86:144,h*.25):baseH+cell*18;
       if(!solo&&t>17&&t<74&&n.id!=='gen_ham'&&n.id!=='gen_japheth')continue;
       const startAt=river(.16+cell*.21,i%17);
       const f=solo?1:smooth(age,0,.6);
       const endAt=[tipX,tipY];
       const arc=u=>[mix(startAt[0],endAt[0],u)+sin(Math.PI*u)*24,mix(startAt[1],endAt[1],ease(u))];
       let pts=Array.from({length:19},(_,j)=>arc(j/18));
       c.save();c.globalAlpha*=alpha;
       stroke(pts,'#87d4f1',.72,.48);
       jewel(...arc(f),1.7,'#dbf4ff');
       c.restore();
       note(n,tipX,tipY,alpha,solo)
     }
   }

   // An event is a small projected object on the same map, never a full-screen cutaway.
   function landmark(ax,ay,bx,by,width,fade,caption,origin=true){
     if(typeof tableau!=='function'||fade<=0)return;
     const turn=-.32+sin(t*.9)*.11+yaw*.47,tilt=.24+.14*pitch;
     const size=width/480*(.11+.89*ease(fade));
     const tx=mix(ax,bx,ease(fade)),ty=mix(ay,by,ease(fade));
     function pin(x,y,z){
       const b=x*sin(turn)+z*cos(turn),k=size*940/(940-b*cos(tilt)-y*sin(tilt));
       return [tx+(x*cos(turn)-z*sin(turn))*k,ty-(y*cos(tilt)-b*sin(tilt))*k,k]
     }
     c.save();c.globalAlpha*=fade;
     if(origin){
       stroke([[ax,ay],[ax,ay-(ay-ty)*.26],[tx,ty+width*.085]],'#90cdd8',.95,.77);
       jewel(ax,ay,3.1,'#abedf3',true);
     }
     bloom(tx,ty,width*.72,'#346d91',.24,.47);
     tableau(c,t,pin);
     if(fade>.72&&caption){
       c.fillStyle='#e1ebed';c.font='500 '+(mob?12:13)+'px Adams,serif';
       c.textAlign='center';c.textBaseline='bottom';
       c.fillText(caption,tx,ty-width*(t<100?.093:.22)-5);
     }
     c.restore()
   }
   // The x coordinate is the year. The camera follows its moving edge.
   // A line is always clipped to the year it has actually reached.
   if(t<115.35&&!view){
     const yr=clock.raw(t),day=clock.year(t);
     const start=1-smooth(t,1,10), compact=short||h<610;
     const hi=compact?70:mob?118:119;
     const low=h-(short?123:mob?(pick?262:215):pick?235:200);
     const frameH=Math.max(100,low-hi);
     const left=mob?16:Math.max(40,w*.065);
     const labelSpace=mob?Math.min(124,w*.35):Math.min(238,w*.224);
     const xNow=mix(w-labelSpace-8,w*(mob?.38:.456),start);
     const span=mix(mix(260,940,smooth(t,10,44)),665,smooth(t,80,94))/clip(zoom,.5,3);
     const sx=(xNow-left)/span, axisY=hi+frameH*.49;
     const ark=gate(t,76,85,1.05),ascent=gate(t,43.3,48,1.0);
     const stepY=compact?22:mob?36:Math.min(47,h*.06);
     let rows=[];
     for(let n of dated){
       const endT=clock.time(n.to),lift=n.id==='enoch',gone=t>=endT;
       const till=lift?3.18:(n.id==='adam'?2.65:1.48);
       const leave=1-smooth(t,endT+till*.37,endT+till);
       if(leave===0||t<n.t-.59)continue;
       let enter=smooth(t,n.t-.59,n.t+.2);
       rows.push({n,endT,lift,gone,leave,enter,weight:enter*leave})
     }
     const sum=rows.reduce((a,b)=>a+b.weight,0);
     const step=Math.min(stepY,(frameH-24)/Math.max(1,sum-1));
     const center=axisY+Math.min(frameH*.14,64)*ark+Math.min(frameH*.048,24)*ascent;
     let cursor=-(sum-1)*.5;
     for(let r of rows){r.y=center+cursor*step;cursor+=r.weight}
     const live=rows.filter(r=>!r.gone&&r.n.t<=t);
     const recent=live.at(-1)?.n;
     const color=n=>n.id==='enoch'?'#a9ecf7':n.id==='adam'?'#ffca77':n.id==='shem'?'#96dfda':n.id==='noah'?'#ffc16d':'#f8d9a2';
     const fontName='px Adams,AppleMyungjo,serif';
     function print(str,x,y,size,ink,align='left',serif=true){
        c.font='600 '+size+(serif?fontName:'px system-ui,sans-serif');c.textAlign=align;c.textBaseline='middle';
        c.lineWidth=3.2;c.strokeStyle='#040915d9';c.strokeText(str,x,y);c.fillStyle=ink;c.fillText(str,x,y)
     }
     function markName(n,x,y,right,alpha){
       if(alpha>.14){hits.push({x,y,id:n.id});hits.push({x:(x+right)*.5,y,width:right-x,id:n.id})}
     }
     function projectYear(y,lane,n,phase=0){
       const dx=(y-yr)*sx,frac=Math.min(1,-dx/Math.max(1,xNow-left));
       let depth=(.49+sin(n.t*.402)*.43)*frac;
       const bend=(sin(.006*y+n.t*.58)+sin(.018*y+.53*t)*.23)*Math.min(7,step*.16);
       const k=1/(1+frac*(.27*sin(yaw))+.08*depth*sin(yaw));
       return [xNow+dx*k+depth*yaw*32,center+(lane-center)*k+frac*(bend+pitch*30+phase*1.8)+phase*.4];
     }
     c.save();c.globalAlpha*=1-smooth(t,114.72,115.35);
     const guide=smooth(t,11.7,12.7);
     c.save();c.globalAlpha*=guide;
     let from=Math.ceil(Math.max(0,yr-span)/100)*100;
     const gridStep=mob&&span>520?300:span>1200?200:100;
     for(let y=Math.ceil(from/gridStep)*gridStep;y<yr;y+=gridStep){
       const x=xNow+(y-yr)*sx;
       if(x<xNow-(mob?36:51)){
         stroke([[x,hi-2],[x,low+8]],'#8bb1c7',.68,.145);
         if(!compact)print(y.toLocaleString('ko'),x,hi-9,10.6,'#8798ac','center',false)
       }
     }
     const g=c.createLinearGradient(0,hi-6,0,low+17);
     g.addColorStop(0,'#f6c37e00');g.addColorStop(.54,'#ffd5935a');g.addColorStop(1,'#f6c37e00');
     stroke([[xNow,hi-12],[xNow,low+15]],g,1.1,1);
     if(!compact)print('현재',xNow,hi-9,11.5,'#efcd91','center',false);
     c.restore();
     if(start>0){
       c.save();c.globalAlpha*=start;
       bloom(xNow,center,w*.38,'#e29448',.35,.47);
       for(let m=0;m<22;m++){
         let arr=[];for(let j=0;j<=72;j++){
           let u=j/72,dy=(1-u)**1.4*(40*sin(m*2.74+4*u+t*.33)+sin(u*6.2+m)*70);
           arr.push([xNow*u,center+dy])
         }stroke(arr,m%2?'#a6dae9':'#f6be68',.7,.17)
       }
       c.restore()
     }
     const adam=rows.find(q=>q.n.id==='adam');
     if(adam)originY=projectYear(0,adam.y,adam.n)[1];
     if(expose>0)braid();
     const names=[],ghosts=[];
     // Life tracks are measured in years, while a branch is a momentary visual link.
     for(let r of rows){
       const {n,y,leave,lift,endT,gone}=r;
       if(n.t>t)continue;
       const highlighted=pick?pick===n:n===recent||n.id==='adam'||(n.id==='enoch'&&t<47.6)||ark>0;
       const born=1-smooth(t,n.t,n.t+.84);
       const col=color(n),age=Math.min(day,n.to)-n.from;
       const xEnd=Math.min(yr,n.to),xStart=Math.max(n.from,yr-span*1.43);
       const terminal=projectYear(xEnd,y,n);
       let [ex,ey]=terminal;
       const up=lift&&gone?smooth(t,endT,endT+2.5):0;
       c.save();c.globalAlpha*=leave*(gone&&!lift?.55:highlighted?1:.82);
       const pt=(v,m=0)=>{
         let yy=mix(xStart,xEnd,v),[xx,cy]=projectYear(yy,y,n);
         const curl=Math.min(1,(yy-n.from)/46)*Math.min(1,(xEnd-yy)/36);
         return [xx,cy+m*curl*sin(v*6.28+t*.49+n.t+m*1.37)*(mob?1:1.44)]
       };
       if(xStart<xEnd){
         const a=Array.from({length:42},(_,j)=>pt(j/41));
         stroke(a,col,highlighted?9:6,.059);stroke(a,col,highlighted?3:1.8,.18);
         stroke(a,col,highlighted?1.42:1.05,highlighted?.97:.78);
         for(let l=1;l<=3;l++)stroke(a.map((_,j)=>pt(j/41,l)),col,.62,.31);
         if(!gone){
           for(let idx=0;idx<4;idx++){
             const phase=(t*.14+idx*.25+n.t*.23)%1;
             const [qx,qy]=pt(phase,2);bloom(qx,qy,12,col,.51*sin(phase*Math.PI),.19)
           }
         }
       }
       if(xStart===n.from&&n.from>0){
         const [bx,by]=pt(0);
         let parent=rows.find(v=>v.n.id===n.parent);
         if(parent){
           let [px,py]=projectYear(n.from,parent.y,parent.n);
           const amt=smooth(t,n.t,n.t+.56);
           let arr=Array.from({length:17},(_,j)=>{let u=amt*j/16;return [mix(px,bx,u)-sin(Math.PI*u)*Math.min(11,step*.22),mix(py,by,ease(u))]});
           stroke(arr,col,3.2,.12);stroke(arr,col,.9,.6*parent.leave);
           if(amt<1)jewel(...arr.at(-1),2.6,col,true)
         }
         if(bx<xNow-16){
           jewel(bx,by,2.1,col);
           if(!compact&&step>=32&&bx>28)print(n.from.toLocaleString('ko'),bx,by-10.8,10.2,'#a4adbb','center',false)
         }
       }
       if(lift&&gone){
         let path=u=>[ex-Math.min(64,w*.11)*Math.sin(u*1.82),ey-(ey-hi+17)*u*u];
         let oval=Array.from({length:44},(_,j)=>path(up*j/43));
         stroke(oval,col,13,.084);stroke(oval,col,4,.29);stroke(oval,'#edfdff',1.5,1);
         for(let j=0;j<24;j++){let u=up*(1-j/30);let [x,d]=path(u);bloom(x+sin(j*2.8+t*3)*j*.47,d,3+j*.07,col,.57)}
         let [x,d]=path(up);bloom(x,d,46,col,.56,1.8);jewel(x,d,5.5,col,true);
       }else if(gone){
         stroke([[ex,ey-4],[ex,ey+4]],col,1.25,.8)
       }else{
         let pulse=born+start*.65;let radius=(highlighted?4:2.95)+3.7*pulse;
         bloom(ex,ey,70,col,.2+.17*pulse,.39);
         if(pulse>.03){c.save();c.globalAlpha*=clip(pulse);c.strokeStyle=col;c.lineWidth=.8;c.beginPath();c.arc(ex,ey,radius+6+(1-born)*12,0,tau);c.stroke();c.restore()}
         jewel(ex,ey,radius,col,highlighted)
       }
       c.restore();
       let caption=t<12.7?'':gone?(lift?'옮겨짐':age+'세 †'):(age===0&&n.id!=='adam'?'출생':age+'세');
       if(gone)ghosts.push({n,ex,ey,caption,col,leave,lift});
       else names.push({n,ex,ey,caption,col,highlighted,born});
     }
     // One nameless mote before activation. No unborn name, branch or hit target.
     const next=dated.find(n=>n.t>t);
     if(next&&next.t-t<1.36){
       let r=rows.find(q=>q.n.id===next.parent),f=smooth(t,next.t-1.36,next.t);
       if(r){let x=xNow+5+18*(1-f),y=r.y+step*(.34+.35*f);
         bloom(x,y,19,'#a3daff',.16+f*.36);bloom(x,y,4.5,light,.3+.59*f)}
     }
     // The ark rises from the flood year on Noah's line, above both living tracks.
     if(ark>0){
       const no=names.find(q=>q.n.id==='noah');
       if(no){
         const width=Math.min(w*.48,frameH*1.35,436);
         const ax=xNow-(yr-1656)*sx,ay=no.ey;
         const bx=xNow-Math.min(width*.43,xNow*.42),by=Math.max(hi+36,ay-Math.min(frameH*.34,137));
         landmark(ax,ay,bx,by,width,ark,short?'':'노아의 방주')
       }
     }
     const fs=clip(step*.53,compact?11:13,mob?15:18);
     for(let {n,ex,ey,caption,col,highlighted,born} of names){
        const sz=fs+(highlighted?1:0)+start*(mob?6:13);
        const nx=ex+(mob?12:18)+start*8;
        const ax=Math.min(w-(mob?12:Math.max(44,w*.063)),nx+(mob?99:155)+start*24);
        print(n.name,nx,ey,sz,highlighted?light:'#d2e0ea');
        print(caption,ax,ey,Math.max(11,fs-1),highlighted?col:'#b2c1d1','right',false);
        markName(n,ex,ey,ax,1);
     }
     for(let {n,ex,ey,caption,col,leave,lift} of ghosts){
       if(leave<.55)continue;
       c.save();c.globalAlpha*=leave;
       print(n.name+'  '+caption,xNow+(mob?12:18),ey,Math.max(11,fs-1),lift?'#a9ecf7':'#a7aeb9');
       c.restore()
     }
     // Cain and Abel have narrative entrances but no known life interval.
     for(const [i,n] of [all.cain,all.abel].entries()){
       if(t<n.t||t>12.7)continue;
       const a=1-smooth(t,10.6,12.7),u=smooth(t,n.t,n.t+1.2);
       const xx=xNow-(mob?70:150)*(.18+.82*u),yy=center+(i?1:-1)*Math.min(87,frameH*.32)*(.28+.72*u);
       c.save();c.globalAlpha*=a;
       stroke([[xNow,center],[xx,yy]],n.color,1,.8);jewel(xx,yy,3.5,n.color,true);
       print(n.name,xx-12,yy,fs,n.color,'right');markName(n,xx-42,yy,xx,a);c.restore()
     }
     c.restore();
     if(t<114.73){witnesses();c.restore();return hits}
   }

   if(!view)c.globalAlpha*=smooth(t,114.72,115.35);
   const near=n=>Math.abs(n.x-cx)<Math.min(7600,Math.max(w/scale*1.15,570))||finale>.25;
   const focus=onTree?pick:nodes.reduce((a,b)=>b.t<=t&&b.t>=a.t?b:a);
   const overviewNames=['adam','noah','abraham','ruth','david','hezekiah','zerubbabel','mary','jesus','lazarus'];
   const ambient=(1-.95*cross)*(1-.53*finale);
   const loom=(fn,color,energy=1,num=4,len=20)=>{
     let central=[];
     for(let j=0;j<=len;j++)central.push(fn(j/len,0));
     stroke(central,color,6,.078*energy);stroke(central,color,1.35,.88*energy);
     for(let m=1;m<=num;m++){
       let pts=[];
       for(let j=0;j<=len;j++)pts.push(fn(j/len,m));
       stroke(pts,color,.6,.43*energy)
     }
   };
   c.save();c.globalAlpha*=ambient;
   // The camera travels with the luminous tip. A terminal jewel is born at b.t.
   if(event){
     const sea=t<140;
     const dim=Math.min(w*(mob?.37:.226),h*(short?.27:.32),310);
     const px=w*(mob?.804:.838),py=midY-Math.min(h*.129,100);
     const pos=sea&&t>=130.8?P(all.moses.x,all.moses.y,all.moses.z):P(X(t),0,0);
     c.save();c.globalAlpha/=ambient||1;
     landmark(Math.min(pos[0],px-22),pos[1],px,py,dim,event,short?'':sea?'홍해':'예루살렘 성전');c.restore();
   }
   for(let [a,b,color] of edges){
     if(t<a.t&&!view)continue;
     const begin=Math.max(a.t,b.t-(b.parent==='jacob'?1.04:b.t<=150?2.2:1.6));
     if(t<begin&&!view)continue;
     const reached=view||t>=b.t?1:clip((t-begin)/Math.max(.01,b.t-begin));
     if(!near(a)&&!near(b))continue;
     const strength=a===pick||b===pick?1.22:pick?.46:1;
     const arc=(u,j)=>{
       let v=ease(u),s=sin(Math.PI*u),f=sin(4*u+j*2.43+now*.36+b.t*.36)*j;
       return P(mix(a.x,b.x,u)+s*j*1.7,mix(a.y,b.y,v)+s*(f*2.1+9*cos(b.t)),mix(a.z,b.z,v)+s*(12+f*2.6))
     };
     loom((u,j)=>arc(u*reached,j),color,strength,finale>.18?1:5,finale>.18?6:18);
     if(reached<1){
       let [x,y]=arc(reached,0);jewel(x,y,2.2+1.7*reached,light,true);
       if(b.t-t<.58){let [ex,ey]=arc(1,0);bloom(ex,ey,9,color,.29*smooth(t,b.t-.58,b.t))}
     }
   }
   // People with an unrecorded connection to the visible tree are already
   // part of the surrounding current. They gather light before they are named.
   for(const n of nodes)if(!n.parent&&n.group==='side'&&t>=n.t-2.05&&t<n.t+.7){
     const u=smooth(t,n.t-2.05,n.t);
     const a=river(.25+(n.t%1)*.23,Math.floor(n.t)%16),b=P(n.x,n.y,n.z);
     const arc=q=>[mix(a[0],b[0],q),mix(a[1],b[1],ease(q))+Math.sin(Math.PI*q)*31];
     stroke(Array.from({length:28},(_,j)=>arc(j*u/27)),n.color,.83,.58*(1-smooth(t,n.t,n.t+.7)));
     if(t<n.t)jewel(...arc(u),1.2+1.75*u,n.color)
   }
   // Thirteen encounter paths end on the continuous strand, not on father-child edges.
   if(cx>4040||finale>0){
     for(const n of nodes)if(n.group==='heal'&&near(n)&&t>=n.t-3.3){
       if(t<n.t){
         const u=smooth(t,n.t-3.3,n.t),a=river(.31,nodes.indexOf(n)%17),b=P(n.x,n.y,n.z);
         const path=f=>[mix(a[0],b[0],f),mix(a[1],b[1],ease(f))-sin(f*Math.PI)*27];
         stroke(Array.from({length:35},(_,j)=>path(u*j/34)),n.color,.77,.65);
         jewel(...path(u),1.15+1.55*u,n.color,u>.72);continue;
       }
       const part=clip((t-n.t)/1.1);
       const arc=(u,j)=>P(n.x+30*u,n.y*(1-ease(u))+sin(u*Math.PI)*j*2,n.z*(1-u)+j*3);
       loom((u,j)=>arc(u*part,j),n.color,.76,3);
       if(Math.abs(t-n.t)<1.2){let [x,y]=arc(part,0);jewel(x,y,4,light)}
     }
   }
   c.restore();
   if(t>=181||view){
     c.save();c.globalAlpha*=1-.72*event;
     const axis=X(233),res=smooth(t,244,245),asc=smooth(t,249,256);
     const beam=(x1,x2,y1,y2,a,r)=>{
       let ps=[P(x1,y1,0),P(x2,y2,0)];stroke(ps,gold,r*12,a*.04);stroke(ps,gold,r*5,a*.14);stroke(ps,gold,r*2,a*.6);stroke(ps,light,r,a)
     };
     const thick=1.3+1.7*cross;
     beam(all.jesus.x,Math.min(axis,X(t)),0,0,1,thick);
     if(t>=233)beam(axis,axis+103*smooth(t,233,235),0,0,1,thick);
     let extent=smooth(t,233,237);
     if(extent)beam(axis,axis,-103*extent,60*extent,1,thick);
     if(t<233&&!pick&&t>=181){let [x,y]=P(here,0,0);jewel(x,y,6,light,true)}
     if(t>189&&t<198){let [x,y]=P(here,0,0);bloom(x,y,45,blue,.55*gate(t,189,198,3),5)}
     if(res)loom((u,j)=>P(axis+u*asc*103+j*u*3,u*u*asc*140+j*u*3,asc*60*u),light,res,8);
     if(t>=233||finale){let [x,y]=P(axis+103*asc,140*asc,60*asc);jewel(x,y,(5+9*flash)*Math.max(finale,smooth(t,230,234)),light,true);bloom(x,y,w*.72,light,flash)}
     c.restore()
   }
   
   // The two gospel names for Joseph's predecessor remain separate. The
   // dotted glints signify his recorded place in the genealogy, not begetting.
   if(t>=179.2||view){
     const j=all.joseph,m=all.mary,e=all.jesus;
     let strength=gate(t,179.2,187,1.6),radiance=smooth(t,179.2,181.15);
     let a=P(j.x,j.y,j.z),b=P(e.x,0,0);
     if(strength>0){
       const xx=mix(a[0],b[0],radiance),yy=mix(a[1],b[1],radiance);
       const radius=clip(scale*79,61,152);
       bloom(xx,yy-radius*.08,radius*1.98,'#89cfff',.35*strength,.98);
       bloom(xx,yy,radius,'#f4d599',.33*strength,1.55);
       for(let i=0;i<24;i++){
         let lean=(i-11.5)/11.5;
         let y0=yy-radius*(.94+Math.abs(lean)*.21);
         let ps=Array.from({length:18},(_,j)=>{
            let v=j/17;
            return [xx+lean*radius*(1-v)*(.27+.8*sin(v*2.84)) + 4*sin(i+t*1.3)*(1-v),mix(y0,yy,v)]
         });
         stroke(ps,'#e6f4ff',.88,.51*strength*(.51+.48*sin(t*2+i*.54)));
         let d=ps[Math.floor((t*.57+i*.387)%1*17)];
         bloom(...d,3.6,light,strength*.58);
       }
     }
     if(t>=181||view)for(let i=1;i<=12;i++){
       let f=i/13;if(f>.36&&f<.61)continue;
       let [x,y]=P(mix(j.x,e.x,f),14*sin(f*Math.PI),0);
       bloom(x,y,3.9,'#bce8ff',.82);
       c.fillStyle='#b9def3';c.fillRect(x-.8,y-.8,1.55,1.55)
     }
   }
   if(t>=145.4&&t<150.4){
     const a=all.david,b=all.bathsheba,g=gate(t,145.4,150.4,1.25);
     const u=smooth(t,145.4,146.57);
     for(let i=0;i<2;i++){
       let pts=Array.from({length:32},(_,j)=>{
         let f=i?1-(j/31)*u*.5:(j/31)*u*.5;
         let shake=(sin(f*30+5*t)*1.52+.69*sin(f*48-t*9))*sin(Math.PI*f);
         return P(mix(a.x,b.x,f)+sin(f*Math.PI)*11+shake,mix(a.y,b.y,ease(f)),mix(a.z,b.z,f))
       });
       stroke(pts,i?rose:gold,1.05,g*.87);bloom(...pts.at(-1).slice(0,2),14,i?rose:gold,g*.69)
     }
   }
   // A branch of the same human stream reaches the present, without claiming
   // an undocumented family tree between any two people.
   if(t>273){
      let f=smooth(t,273,283),a=river(.52,3);
      const end=[w*.76,Math.min(h*(short?.606:.651),h-(short?104:mob?227:199))];
      const path=u=>[mix(a[0],end[0],u),mix(a[1],end[1],ease(u))+Math.sin(Math.PI*u)*26];
      const pts=Array.from({length:42},(_,i)=>path(f*i/41));
      stroke(pts,'#b3edff',.88,.79);jewel(...pts.at(-1),3.5,'#cdedfa',true);
      if(t>282){
        c.save();c.globalAlpha*=smooth(t,282,284.5);
        c.font='600 '+(mob?14:18)+'px Adams,serif';c.textAlign='center';c.fillStyle='#d2edff';
        c.fillText('오늘의 나',end[0],end[1]-15);c.restore()
      }
   }

   witnesses();
   const top=short?65:mob?108:111, bottom=Math.max(top+50,h-(short?125:mob?232:pick?236:t<5?218:193));
   {
     for(let n of nodes){
       if((!view&&n.t>t)||!near(n))continue;
       const [x,y,k,d]=P(n.x,n.y,n.z);
       if(d<70||x<0||x>w||y<top-34||y>bottom+46)continue;
       const isFocus=n===focus&&!view&&t<233, hero=n.important;
       let a=(1-cross)*(onTree&&n!==pick?.61:1)*clip(1.24-Math.abs(x-midX)/w*.88);
       c.save();c.globalAlpha*=a;
       let r=clip(k*2.03,1.05,4.3)*(isFocus?1.94:hero?1.35:1);
       const spark=1-smooth(t,n.t,n.t+.63);
       if(spark>0)bloom(x,y,56,n.color,spark*.38);
       jewel(x,y,r+spark*1.6,n.color,isFocus);
       if(isFocus){c.beginPath();c.arc(x,y,r+6+1.6*sin(now*1.5),0,tau);c.strokeStyle=n.color+'88';c.lineWidth=.8;c.stroke()}
       c.restore();
       if(a<.17)continue;
       hits.push({x,y,id:n.id});
       if(finale>.41&&!overviewNames.includes(n.id))continue;
       labs.push({x,y,n,a,isFocus,score:(isFocus?2000:hero?560:0)-Math.abs(x-midX)*.54-Math.abs(y-midY)*.3})
     }
   }
   const occupied=event>.25?[[w*(mob?.664:.729),w*.97,midY-Math.min(h*.129,100)]]:[];
   occupied.push(...occupiedPeople);
   for(let {x,y,n,a,isFocus} of labs.sort((a,b)=>b.score-a.score)){
     const size=(mob?13:15)+(isFocus?5:n.important?2:0);
     const str=n.name;c.font='600 '+size+'px Adams, AppleMyungjo, Batang, serif';
     const width=c.measureText(str).width,xx=clip(x,12+width/2,w-12-width/2);
     let dir=y<midY?-1:1;
     for(let shift of [24,-24,45,-45,68,-68,96,-96]){
       let yy=y+shift*dir;
       if(yy<top||yy>bottom||Math.abs(xx-x)>width*.63)continue;
       if(event>.25&&xx+width/2>w*(mob?.65:.716)&&Math.abs(yy-occupied[0][2])<Math.min(78,h*.11))continue;
       if(occupied.some(([l,r,v])=>Math.abs(v-yy)<size+10&&xx+width/2+12>l&&xx-width/2-12<r))continue;
       if(hits.some(p=>Math.abs(p.y-yy)<size*.65+3&&Math.abs(p.x-xx)<width/2+3))continue;
       occupied.push([xx-width/2,xx+width/2,yy]);
       c.save();c.globalAlpha*=a;
       stroke([[x,y+Math.sign(yy-y)*6],[xx,yy-Math.sign(yy-y)*(size*.5+3)]],n.color,.73,.72);
       c.fillStyle=isFocus?'#fff3d1':n.color;c.textAlign='center';c.textBaseline='middle';
       c.shadowColor='#020306';c.shadowBlur=5;c.strokeStyle='#040710dd';c.lineWidth=3;c.strokeText(str,xx,yy);c.fillText(str,xx,yy);c.restore();
       hits.unshift({x:xx,y:yy,id:n.id,width});break
     }
   }
   c.restore();return hits;
 }
 return draw;
}

