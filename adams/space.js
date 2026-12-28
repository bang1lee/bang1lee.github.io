'use strict';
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
 const all={},nodes=[],edges=[],life=[],children=people.filter(p=>p.parent==='jacob');
 let gen=0,heal=0;
 for(let p of people){
   let x=X(p.t),y=26*sin(x*.014),z=52*cos(x*.016),color=gold,branch=0;
   if(p.from!=null){
     y=67*cos(gen*.9+.72);z=72*sin(gen*.82+.64);gen++;
     life.push([p.from,p.t]);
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
 life.push([2244,115],[2315,119]);
 for(const n of nodes){
   if(n.parent&&n.group!=='heal')edges.push([all[n.parent],n,n.group==='main'&&all[n.parent].group==='matt'?blue:n.color]);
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
   const pick=all[id],mob=w<650,short=h<495;
   const finale=view?1:smooth(t,257,276);
   const opening=1-smooth(t,1,24);
   const cross=gate(t,230,266,5),black=smooth(t,240,241)*(1-smooth(t,244,244.45));
   const event=pick||view?0:Math.max(gate(t,75,85,1.2),gate(t,129,135,1),gate(t,151,162,1.4));
   const here=pick?pick.x:X(t),cx=mix(here+(pick?0:(mob?83:156)*opening),2840,finale);
   const anchor=pick?pick.y:0,depth=pick?pick.z:0;
   const phi=(.38*cos(t*.057)+.13*sin(t*.127))*(1-event)*(1-cross)*(1-finale)-event*.23+yaw;
   const theta=.135*cos(t*.04)*(1-event)*(1-cross)*(1-finale)+event*.21+pitch;
   const ca=cos(phi),sa=sin(phi),cb=cos(theta),sb=sin(theta);
   const midY=h*(short?.465:mob?.435:.456),midX=w*.5;
   const world=Math.min(w/(mob?428:660),h/(short?469:427));
   const scale=mix(mix(world,Math.min(h/422,w/640),event),Math.min(w/6630,h/1230),finale)*zoom;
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
   const near=n=>Math.abs(n.x-cx)<Math.min(7600,Math.max(w/scale*1.15,570))||finale>.25;
   const focus=pick||nodes.reduce((a,b)=>Math.abs(a.t-t)<=Math.abs(b.t-t)?a:b);
   const overviewNames=['adam','noah','abraham','ruth','david','hezekiah','zerubbabel','mary','jesus','lazarus'];
   const ambient=(1-.9*event)*(1-.95*cross)*(1-.53*finale);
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
   // Overlapping lifetimes join the birth and terminal points of a single person.
   for(let n of nodes)if(n.to!=null){
     let end=X(interp(life,n.to));if(n.x>cx+740||end<cx-720)continue;
     const lift=n.id==='enoch'?1:0;
     const arc=(u,j)=>P(mix(n.x,end,u),n.y+lift*100*Math.pow(u,6)+sin(Math.PI*u)*(14*sin(u*3+n.x)+j*2),n.z+24*sin(u*5)*u+j*4);
     loom(arc,n.color,n===pick?1:.34,2);
     let [x,y]=arc(1,0);stroke([[x,y-3],[x,y+3]],light,1,.57);
   }
   for(let [a,b,color] of edges){
     if(!near(a)&&!near(b))continue;
     const strength=a===pick||b===pick?1.22:pick?.46:1;
     const arc=(u,j)=>{
       let v=ease(u),s=sin(Math.PI*u),f=sin(4*u+j*2.43+now*.36+b.t*.36)*j;
       return P(mix(a.x,b.x,u)+s*j*1.7,mix(a.y,b.y,v)+s*(f*2.1+9*cos(b.t)),mix(a.z,b.z,v)+s*(12+f*2.6))
     };
     loom(arc,color,strength,finale>.18?1:5,finale>.18?6:18);
     if(t>a.t&&t<b.t&&b.t-a.t>.3&&!pick){let [x,y]=arc((t-a.t)/(b.t-a.t),0);jewel(x,y,2.8,light,true)}
   }
   // Thirteen encounter paths end on the continuous strand, not on father-child edges.
   if(cx>4040||finale>0){
     for(const n of nodes)if(n.group==='heal'&&near(n)){
       const arc=(u,j)=>P(n.x-96*(1-u),n.y*(1-ease(u))+sin(u*Math.PI)*j*2,n.z*(1-u)+j*3);
       loom(arc,n.color,.63,3);
       if(Math.abs(t-n.t)<1.2){let [x,y]=arc(clip((t-n.t+.85)/1.05),0);jewel(x,y,4,light)}
     }
   }
   c.restore();
   if(cx>4060||finale>0){
     c.save();c.globalAlpha*=1-.72*event;
     const axis=X(233),res=smooth(t,244,245),asc=smooth(t,249,256);
     const beam=(x1,x2,y1,y2,a,r)=>{
       let ps=[P(x1,y1,0),P(x2,y2,0)];stroke(ps,gold,r*12,a*.04);stroke(ps,gold,r*5,a*.14);stroke(ps,gold,r*2,a*.6);stroke(ps,light,r,a)
     };
     const thick=1.3+1.7*cross;
     beam(all.jesus.x,axis,0,0,1,thick);
     beam(axis,axis+103*smooth(t,231,235),0,0,1,thick);
     let extent=smooth(t,232,237);
     if(extent)beam(axis,axis,-103*extent,60*extent,1,thick);
     if(t<233&&!pick&&t>=181){let [x,y]=P(here,0,0);jewel(x,y,6,light,true)}
     if(t>189&&t<198){let [x,y]=P(here,0,0);bloom(x,y,45,blue,.55*gate(t,189,198,3),5)}
     if(res)loom((u,j)=>P(axis+u*asc*103+j*u*3,u*u*asc*140+j*u*3,asc*60*u),light,res,8);
     if(t>=230||finale){let [x,y]=P(axis+103*asc,140*asc,60*asc);jewel(x,y,(5+9*flash)*Math.max(finale,smooth(t,230,234)),light,true);bloom(x,y,w*.72,light,flash)}
     c.restore()
   }
   if(event&&typeof tableau==='function'){c.save();tableau(c,t,project);c.restore()}
   const top=short?65:mob?108:111, bottom=h-(short?125:mob?232:pick?236:t<5?218:193);
   if(!event||event<.76){
     for(let n of nodes){
       if(!near(n))continue;
       const [x,y,k,d]=P(n.x,n.y,n.z);
       if(d<70||x<0||x>w||y<top-34||y>bottom+46)continue;
       const isFocus=n===focus&&!view&&t<233, hero=n.important;
       let a=(1-.95*event)*(1-cross)*(pick&&n!==pick?.61:1)*clip(1.24-Math.abs(x-midX)/w*.88);
       c.save();c.globalAlpha*=a;
       let r=clip(k*2.03,1.05,4.3)*(isFocus?1.94:hero?1.35:1);
       jewel(x,y,r,n.color,isFocus);
       if(isFocus){c.beginPath();c.arc(x,y,r+6+1.6*sin(now*1.5),0,tau);c.strokeStyle=n.color+'88';c.lineWidth=.8;c.stroke()}
       c.restore();
       if(a<.17)continue;
       hits.push({x,y,id:n.id});
       if(finale>.41&&!overviewNames.includes(n.id))continue;
       labs.push({x,y,n,a,isFocus,score:(isFocus?2000:hero?560:0)-Math.abs(x-midX)*.54-Math.abs(y-midY)*.3})
     }
   }
   const occupied=[];
   for(let {x,y,n,a,isFocus} of labs.sort((a,b)=>b.score-a.score)){
     const size=(mob?13:15)+(isFocus?5:n.important?2:0);
     const str=n.name;c.font='600 '+size+'px Adams, AppleMyungjo, Batang, serif';
     const width=c.measureText(str).width,xx=clip(x,12+width/2,w-12-width/2);
     let dir=y<midY?-1:1;
     for(let shift of [24,-24,45,-45,68,-68,96,-96]){
       let yy=y+shift*dir;
       if(yy<top||yy>bottom||Math.abs(xx-x)>width*.63)continue;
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
