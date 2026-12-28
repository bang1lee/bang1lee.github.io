// Three reversible tableaux. Only the simulation clock drives motion, including the debris.
function tableau(c,t,project){
  const range=t>=75&&t<85?[75,85]:t>=129&&t<135?[129,135]:t>=151&&t<162?[151,162]:null;
  if(!range)return;
  const {PI,cos,sin,sqrt,abs,max,min,pow}=Math;
  const sat=x=>max(0,min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,f)=>a+(b-a)*f;
  const rand=n=>{const a=sin(n*127.1+91.73)*43758.5453;return a-Math.floor(a)};
  const tau=2*PI,age=t-range[0],fade=smooth(age/.68)*smooth((range[1]-t)/.72);
  const A=c.globalAlpha*fade,center=project(0,0,0),unit=Math.max(.01,center[2]);
  const ink='#031324',deep='#061b34',sea='#1676b0',sky='#67dffc',ice='#d5fbff',sun='#fff3bd',brass='#e8a65c',fire='#fa633a';
  const p=v=>project(v[0],v[1],v[2]);
  const path=(pts,closed)=>{
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;++i)c.lineTo(pts[i][0],pts[i][1]);
    if(closed)c.closePath();
  };
  function stroke(col,opacity,w){
    if(opacity<=0)return;
    c.globalAlpha=A*sat(opacity);c.strokeStyle=col;c.lineWidth=max(.32,w*unit);c.stroke();
  }
  function line(pts,col,alpha=.7,w=.5,halo=0,closed=false){
    if(alpha<=0)return;
    path(pts,closed);
    if(halo){stroke(col,alpha*.065,halo);stroke(col,alpha*.16,halo*.42)}
    stroke(col,alpha,w);
  }
  function poly(pts,col,alpha,edge,op=.5,w=.48){
    path(pts,true);c.globalAlpha=A*sat(alpha);c.fillStyle=col;c.fill();
    if(edge)stroke(edge,op,w);
  }
  function wash(a,b,first,last){
    const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);g.addColorStop(0,first);g.addColorStop(1,last);return g
  }
  function glow(a,r,col,strength){
    if(strength<.002)return;
    r*=unit;
    const g=c.createRadialGradient(a[0],a[1],0,a[0],a[1],r);
    g.addColorStop(0,col);g.addColorStop(.25,col+'73');g.addColorStop(1,col+'00');
    c.globalAlpha=A*sat(strength);c.fillStyle=g;
    c.fillRect(a[0]-r,a[1]-r,r*2,r*2);
  }
  function dot(a,w,col,alpha){
    if(alpha<.002)return;
    c.globalAlpha=A*sat(alpha);c.fillStyle=col;c.beginPath();
    c.arc(a[0],a[1],max(.38,unit*w),0,tau);c.fill();
  }
  function sample(n,fn){const pts=[];for(let i=0;i<=n;i++)pts.push(fn(i/n,i));return pts}
  c.save();
  c.lineCap='round';c.lineJoin='round';c.shadowBlur=0;
  function ark(){
    const wave=(x,z)=>-12+4.8*sin(.020*x+age*1.42+.037*z)+1.45*sin(.055*x-.08*z-age*2.1)+1.1*cos(x*.1+z*.1+age*.87);
    const shift=-9+age*1.8,bob=wave(shift,0)+1.1*cos(age*1.44);
    const roll=.045*sin(age*1.83),pitch=(wave(shift+119,0)-wave(shift-119,0))/238;
    const boat=([x,y,z])=>project(x+shift-y*pitch,bob+y+pitch*x+roll*z,z-roll*y);
    glow(project(0,18,-46),138,'#125b8f',.19);
    // The far surface and foreground use the same continuous height field as the keel.
    function water(start,end,n,near){
      for(let j=0;j<=n;j++){
        const z=mix(start,end,j/n),crest=sample(72,f=>{const x=464*f-232;return project(x,wave(x,z),z)});
        if(j%4===0){
          const body=crest.concat([project(232,-76,z),project(-232,-76,z)]);
          poly(body,wash(crest[36],project(0,-76,z),'#0f5b86bb','#01132800'),near?.24:.15)
        }
        line(crest,j%4===0?sky:sea,(.35+.21*sin(j*1.4+age))*(near?1:.73),j%4===0?.52:.34);
        for(let k=0;k<4;k++){
          const f=.05+k*.226+.14*rand(j*67+k+33),x=464*f-232,idx=Math.floor(72*f);
          line(crest.slice(idx,idx+2+(j+k)%5),ice,.09+.45*pow(.5+.5*sin(.047*x-age*2.3+j*.6),3),.4);
        }
      }
    }
    water(-72,3,19,false);
    // Overall design dimensions 360 × 60 × 36 in the ratio 300 : 50 : 30.
    const frame=(u,h,sign)=>{
      const f=2*u-1,flare=.16+.84*sqrt(max(0,1-(h-1)*(h-1)));
      const end=sqrt(max(.001,1-pow(abs(f),12)));
      return [f*(164+16*h),-11+h*24+3*pow(f,8),sign*30*flare*end]
    };
    const rail=(h,d)=>sample(52,f=>boat(frame(f,h,d)));
    const stern=rail(1,-1),bow=rail(1,1);
    poly(stern.concat([...bow].reverse()),'#0b2532',.87,brass,.73,.6);
    for(let h=0;h<6;h++){
      const top=rail((h+1)/6,1),bottom=rail(h/6,1);
      poly(top.concat([...bottom].reverse()),wash(top[0],top[26],'#145664','#0c2032'),.91);
      line(top,h===5?sun:brass,.28+h*.072,h===5?.84:.38,h===5?3:0)
    }
    for(let j=1;j<36;j++){
      const rib=sample(9,q=>boat(frame(j/36,q,1)));
      line(rib,j%3?brass:sun,j%3?.25:.48,j%3?.36:.59)
    }
    // Bevels on the cabin, eaves and ridge catch a fine rim of gold.
    const wall=[[-127,13,-21],[127,13,-21],[131,21,-21],[-131,21,-21]];
    const wallFront=wall.map(([x,y])=>[x,y,21]);
    poly(wallFront.map(boat),wash(boat(wallFront[1]),boat(wallFront[2]),'#12304a','#49321e'),.96,brass,.8,.55);
    for(const side of [-1,1])poly([wall[side>0?1:0],wallFront[side>0?1:0],wallFront[side>0?2:3],wall[side>0?2:3]].map(boat),deep,.72,brass,.6);
    for(const s of [-1,1]){
      const roof=(x,q)=>boat([x*(132+4*q),25-5*q,s*25*q]);
      poly([roof(-1,0),roof(1,0),roof(1,1),roof(-1,1)],s===1?'#20444b':'#0b2a40',.93,brass,.92,.7);
      for(let k=-16;k<=16;k++)line([roof(k/17,0),roof(k/17,1)],sun,.19,.31);
      line([roof(-1,1),roof(1,1)],brass,.87,.66,3);
      line([roof(-1,0),roof(1,0)],sun,.8,.67,3)
    }
    for(let i=0;i<8;i++){
      const x=(i-3.5)*30.3,lit=.77+.21*sin(i*2.1+age*1.72),q=boat([x,16.9,21.3]);
      const aperture=[[-8,-2],[-7,-2.6],[7,-2.6],[8,-2],[8,2],[7,2.6],[-7,2.6],[-8,2]].map(([a,b])=>boat([x+a,16.9+b,21.4]));
      glow(q,18,'#ffb55b',.54*lit);
      poly(aperture,'#f8b95a',.62*lit,sun,.9,.54);
      line([boat([x-6,17,21.5]),boat([x+6,17,21.5])],sun,lit,1.65,7);
      dot(boat([x+2.4*sin(i+age*1.4),17,21.6]),1.18,'#fffde2',.99);
    }
    water(24,72,18,true);
    for(let j=0;j<8;j++){
      const u=(j-3.5)*30.3+shift;
      for(let i=0;i<15;i++){
        const x=u+sin(i*1.82+age*3+u)*3.5,z=31+2.9*i,y=wave(x,z)-.11*i*i;
        line([project(x-3.8,y,z),project(x+3.8,y+.25,z)],brass,.46*(1-i/15)*(.65+.35*sin(i+age*2+j)),.76);
      }
    }
    for(let i=0;i<85;i++){
      const x=rand(i+8)*462-231,z=rand(i+321)*143-72,f=(rand(i+45)+age*.19)%1;
      dot(project(x+3*f,wave(x,z)+f*f*16,z),.3+rand(i+707)*.47,ice,sin(PI*f)*.52)
    }
  }
  function redSea(){
    const open=smooth((age-.15)/2.48),rush=smooth((age-1.8)/3.5);
    const floor=(x,z)=>-16-.58*z+2.6*sin(.035*x+z*.041);
    const channel=(s,f,u)=>{
      const z=-74+148*f,breaks=sin(3*f-age*.6)*2+sin(f*16-age*2.3)*1.85;
      const half=open*(15+f*62)+.7;
      const curl=sin(u*PI);
      const x=s*(half+(149-60*f)*pow(u,3)+17*curl+breaks*u+4*sin(7*u+11*f-age*2)*curl);
      const rise=(.11+.89*open)*((61+52*f)*sin(PI*(.91*u+.035))+3*sin(f*10+u*4+age*2)+5*sin(u*9-f*17-age*1.4));
      return project(x,floor(x,z)+rise-4,z)
    };
    const ground=sample(18,f=>{const z=-74+148*f;return project(-92,floor(-92,z)-5,z)});
    const other=sample(18,f=>{const z=-74+148*f;return project(92,floor(92,z)-5,z)});
    poly(ground.concat(other.reverse()),wash(project(0,30,-72),project(0,-69,72),'#6a4e33','#120f19'),.31*open);
    for(let j=-8;j<=8;j++){
      const route=sample(41,f=>{const z=-74+f*148,x=j*(1+5*f)+2*sin(5*f+j);return project(x,floor(x,z)+.85*sin(f*14+j),z)});
      line(route,j===0?sun:brass,(j===0?.96:.17)*open,j===0?.96:.36,j===0?7:0)
    }
    for(const s of [-1,1]){
      let prev;
      for(let j=0;j<=29;j++){
        const f=j/29,ridge=sample(34,u=>channel(s,f,u));
        if(prev)poly(prev.concat([...ridge].reverse()),wash(ridge[0],ridge[16],deep,'#227faf'),.59);
        line(ridge,j%4===0?sky:sea,.34+.23*sin(j+age*1.3),.48);
        prev=ridge;
      }
      for(let k=0;k<=33;k++){
        const u=k/33,peak=pow(sin(PI*u),14),points=sample(39,f=>channel(s,f,u));
        line(points,k===0||k===16?ice:sky,.16+.13*sin(k*.7-age)+.26*peak+(k===0?.54:0),k===16?.95:.43,k===16||k===0?5:0);
        const i=Math.floor(((k*.618+age*.22)%1)*34);
        line(points.slice(i,i+5),ice,.28+peak*.5,.56)
      }
      for(let i=0;i<87;i++){
        const f=(rand(i+s*242)+age*.07)%1,u=.42+.16*rand(i+17),a=channel(s,f,u);
        const g=(age*.47+rand(i+324))%1;
        dot([a[0]-s*unit*g*6,a[1]-unit*12*sin(g*PI)],.32+.5*rand(i),ice,.7*sin(PI*g)*open)
      }
    }
    const z=66-132*rush,tip=project(0,floor(0,z)+1,z);
    glow(tip,27,'#ffc368',.72*open);dot(tip,1.9,sun,open);
    glow(project(0,31,-68),44,'#ffd992',.36*open);
  }
  function temple(){
    const dt=t-157,heat=smooth((dt+.28)/.98)*(1-smooth((dt-2.8)/1.2)),flicker=.9+.065*sin(t*16)+.035*sin(t*23);
    const ember=dt>-.04?fire:brass;
    const stageY=-46;
    glow(project(8,9,-51),163,'#c88038',.15);
    glow(project(0,-14,21),89,'#ff6026',heat*.68*flicker);
    // Rigid pieces retain their original coordinates until each fracture arrives.
    function pose(x,y,z,id,delay,fixed=false){
      const clock=fixed?0:max(0,dt-delay),r=rand(id+339);
      const d=min(1,clock/(.85+r*.54)),drop=d*d;
      const fall=drop+.078*sin(PI*max(0,clock-.94))*pow(1-d,2);
      const xx=x+(rand(id+441)-.5)*37*fall+Math.sign(x)*10*d;
      const yy=mix(y,stageY+2+rand(id+8)*15,fall)+8*d*(1-d);
      const zz=z+(rand(id+3)-.5)*22*d;
      const angle=(rand(id+927)-.5)*3.4*d,ca=cos(angle),sa=sin(angle);
      const spin=(r-.5)*3*d,cb=cos(spin),sb=sin(spin);
      return (a,b,h)=>{
        const k=a*ca-b*sa;
        return project(xx+k*cb+h*sb,yy+b*ca+a*sa,zz-k*sb+h*cb)
      }
    }
    function stone(x,y,z,w,h,l,id,delay,trim=false,fixed=false){
      const tr=pose(x,y,z,id,delay,fixed),a=w/2,b=h/2,g=l/2,bv=min(1.45,b*.26);
      const ring=(y,k)=>[tr(-a+k,y,-g+k),tr(a-k,y,-g+k),tr(a-k,y,g-k),tr(-a+k,y,g-k)];
      const top=ring(b,bv),rim=ring(b-bv,0),base=ring(-b,0);
      const tone=dt>delay&&!fixed?'#483028':trim?'#3b3025':'#172b36';
      const side=trim?sun:brass;
      const exposed=dt>delay||fixed||trim;
      if(exposed||x<0&&x-a< -131||x>0&&x-a<28)poly([rim[0],rim[3],base[3],base[0]],deep,.89,brass,.57);
      if(exposed||x>0&&x+a>131||x<0&&x+a> -28)poly([rim[1],rim[2],base[2],base[1]],ink,.9,brass,.55);
      poly([rim[2],rim[3],base[3],base[2]],tone,.85,side,.45,.45);
      poly(rim,tone,.96,side,.62,.46);
      poly(top,trim?'#745337':'#33404b',.7,side,.7,.53);
      line([top[3],top[2]],trim?sun:brass,trim?.89:.47,trim?.74:.43,trim?3:0);
      if(trim)line([tr(-a*.92,-.45*b,g),tr(a*.92,-.45*b,g)],brass,.64,.42)
    }
    // Stepped court. Receding ledges at either side keep the doors recessed.
    for(let k=0;k<5;k++)stone(0,-69+4.6*k,2-k*3,348-k*12,5,142-k*12,920+k,0,true,true);
    const door=pose(0,-5,-24,373,.85);
    if(dt<2.2){
      const edge=[door(-27,-41,0),door(-27,41,0),door(27,41,0),door(27,-41,0)];
      poly(edge,wash(edge[1],edge[0],'#0c2438','#77441c'),.92,brass,.91,.86);
      for(let k=-2;k<=2;k++){
        line([door(k*10,-40,1),door(k*10,40,1)],brass,.5,.62)
      }
      for(let k=0;k<3;k++)line([door(-22,-31+k*25,1),door(22,-31+k*25,1),door(22,-12+k*25,1),door(-22,-12+k*25,1)],sun,.53,.42,0,true);
      line([door(0,-42,2),door(0,38,2)],sun,.93,1.35,12);
      glow(door(0,-16,2),38,dt<0?'#ffcb6d':'#ff7239',.52*flicker)
    }
    for(const side of [-1,1]){
      for(let r=0;r<6;r++){
        const y=-38+14*r,first=r%2?3:4;
        for(let k=0;k<first;k++){
          const w=108/first;
          const id=(side===1?210:110)+10*r+k;
          stone(side*(27+w*(k+.5)),y,-14,w-.57,13.8,47,id,.47+.12*(5-r)+rand(id)*.5);
        }
      }
      for(let k=0;k<5;k++)stone(side*(38+22*k),43,-10,21.7,8,59,420+side*10+k,.35+rand(k+78)*.25,true);
      for(let j=0;j<3;j++)stone(side*32,-30+29*j,10,10,28.8,15,1510+side*10+j,.79-j*.13,true);
      // Hairline clerestory apertures set into the masonry.
      if(dt<.55)for(let k=0;k<5;k++){
        const x=side*(49+k*17);
        const q=[project(x-3,15,10),project(x-3,28,10),project(x+3,28,10),project(x+3,15,10)];
        poly(q,ink,.91,brass,.78,.54);
        line([project(x,16,10.2),project(x,27,10.2)],sun,.72,1.32,5)
      }
      // Lathed bronze pillars with paired mouldings and petal capitals.
      const x=side*55;
      const profile=[[-46,11],[-43,11],[-41,9],[-39,9],[-36,6.5],[-30,6.35],[28,5.4],[30,7],[32,7],[34,6],[38,9],[42,10],[44,10],[46,10.4]];
      const chunks=[[0,4],[4,6],[6,13]];
      for(let ci=0;ci<chunks.length;ci++){
        const [u,v]=chunks[ci],mid=(profile[u][0]+profile[v][0])/2;
        const tr=pose(x,mid,32,718+side*10+ci,.84-ci*.2+side*.04,ci===0);
        const R=(i,a)=>tr(profile[i][1]*cos(a),profile[i][0]-mid,profile[i][1]*sin(a));
        const meridian=a=>profile.slice(u,v+1).map((_,i)=>R(u+i,a));
        poly(meridian(PI+.25).concat(meridian(.25).reverse()),wash(R(u,PI),R(u,0),'#81552a','#142739'),.94,brass,.9,.68);
        for(let k=u;k<=v;k++)line(sample(20,f=>R(k,f*tau)),k===v?sun:brass,.78,.5,k===v?3:0);
        for(let k=1;k<9;k++)line(meridian(.25+PI*k/9),k===6?sun:brass,k===6?.85:.39,k===6?.78:.33,k===6?2:0);
        if(ci===2)for(let k=0;k<7;k++){
          const a=.18+PI*k/7;line([R(11,a),R(9,a+.23),R(11,a+.45)],sun,.9,.55)
        }
      }
    }
    for(let k=0;k<5;k++)stone((k-2)*15,40,9,14.8,11,44,817+k,.22+rand(k)*.26,true);
    for(let row=0;row<3;row++){
      const count=10+row,w=(282+7*row)/count;
      for(let j=0;j<count;j++){
        const id=520+row*20+j;
        stone((j+.5-count/2)*w,49+row*6,-2,w-.25,6.2,96+row*3,id,(2-row)*.13+.18*rand(id),row!==1)
      }
    }
    const collapse=smooth(dt/.38);
    if(collapse>0){
      for(let k=0;k<10;k++){
        const x=-122+k*27,y=-35+34*rand(k)*flicker;
        glow(project(x,y,41),31+13*rand(k+19),'#ff612b',heat*(.36+.16*sin(k+14*t)));
      }
      for(let i=0;i<158;i++){
        const f=(rand(i+33)+.57*dt)%1;
        const x=(rand(i+50)-.5)*288+(8+13*rand(i))*sin(3*f+i);
        const y=-43+(76+53*rand(i+388))*f,z=17+rand(i+83)*55;
        const a=project(x,y,z);
        const light=sin(PI*f)*heat;
        const color=i%4===0?sun:fire;
        line([a,project(x+sin(i+3*f),y-1-4*rand(i+63),z)],color,light*.73,.42);
        dot(a,rand(i)*.73+.28,color,light)
      }
    }
    for(let k=0;k<48;k++){
      const f=(rand(k+262)+.073*t)%1;
      dot(project(310*(rand(k+93)-.5)+sin(k+t)*6,-64+142*f,68*rand(k)),.29+.42*rand(k+1),ember,.67*sin(f*PI))
    }
  }
  try{if(range[0]===75)ark();else if(range[0]===129)redSea();else temple()}finally{c.restore()}
}
