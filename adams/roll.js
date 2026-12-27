'use strict';
// Single-page PDF. Embed each original-resolution tile separately to avoid canvas size limits.
async function makeRoll({tiles,labels,W,H,cx,cy,korean,sample,signal,progress}){
 const mm=72/25.4,scale=4800*mm/W;
 const width=sample?297*mm:W*scale,height=sample?210*mm:H*scale;
 const margin=sample?12*mm:0;
 const sw=(width-2*margin)/scale,sh=(height-2*margin)/scale;
 const left=sample?Math.max(0,Math.min(W-sw,cx-sw/2)):0,top=sample?Math.max(0,Math.min(H-sh,cy-sh/2)):0;
 const list=tiles.filter(([,x,y,w,h])=>x<left+sw&&y<top+sh&&x+w>left&&y+h>top);
 const parts=[],offsets=[0],resources=[],ops=[],num=x=>Number(x.toFixed(6));
 let bytes=0;
 function write(data){parts.push(data);bytes+=typeof data==='string'?data.length:data.size}
 function begin(id){offsets[id]=bytes;write(id+' 0 obj\n')}
 function finish(){write('\nendobj\n')}
 function object(id,str){begin(id);write(str);finish()}
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 if(korean){
  const loaded=await Promise.all([document.fonts.load('500 16px Adams','아담'),document.fonts.load('700 16px Adams','성경')]);
  if(!loaded.every(f=>f.length))throw Error('font')
 }
 write('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
 object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
 if(sample)ops.push('q '+[margin,margin,width-2*margin,height-2*margin].map(num).join(' ')+' re W n');
 const check=()=>{if(signal.aborted)throw Error('cancelled')};
 async function read(id){
  for(let retry=0;retry<2;retry++){
   check();
   try{
    const response=await fetch('maps/'+id+'.webp'+(retry?'?retry=1':''),{signal});
    if(!response.ok)throw Error('image');
    const blob=await response.blob();
    if(typeof createImageBitmap==='function')return await createImageBitmap(blob);
    const image=new Image(),url=URL.createObjectURL(blob);
    try{image.src=url;await image.decode();return image}finally{URL.revokeObjectURL(url)}
   }catch(e){if(retry||signal.aborted)throw e}
  }
 }
 let i=0;
 try{
  for(const [id,x,y,w,h] of list){
   const image=await read(id);
   try{
    check();canvas.width=w*4;canvas.height=h*4;
    if(image.width!==canvas.width||image.height!==canvas.height)throw Error('incomplete');
    ctx.drawImage(image,0,0)
   }finally{image.close?.()}
   // Apply any label intersecting this tile, including those straddling a seam.
   if(korean){
    ctx.setTransform(4,0,0,4,-4*x,-4*y);ctx.textAlign='center';ctx.textBaseline='alphabetic';
    for(const [a,b,r,t,,font,size,lines,bg] of labels){
     if(a+r/2<=x||b+t/2<=y||a-r/2>=x+w||b-t/2>=y+h)continue;
     ctx.fillStyle='#'+bg;ctx.fillRect(a-r/2,b-t/2,r,t);ctx.fillStyle='#21180f';
     ctx.font=(font==='B'?'700 ':'500 ')+size+'px Adams, AppleMyungjo, Batang, serif';
     lines.forEach((line,j)=>ctx.fillText(line,a,b+((j-(lines.length-1)/2)*1.21+.342)*size,r-2))
    }
   }
   const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.945));
   if(!jpeg||jpeg.type!=='image/jpeg')throw Error('encoding');
   check();
   const name='/Im'+i,idx=5+i;
   resources.push(name+' '+idx+' 0 R');
   ops.push('q '+[w*scale,0,0,h*scale,margin+(x-left)*scale,height-margin-(y+h-top)*scale].map(num).join(' ')+' cm '+name+' Do Q');
   begin(idx);
   write('<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.size+' >>\nstream\n');
   write(jpeg);write('\nendstream');finish();
   progress(++i,list.length)
  }
 }finally{canvas.width=canvas.height=1}
 if(sample)ops.push('Q');
 object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+num(width)+' '+num(height)+'] /Contents 4 0 R /Resources << /XObject << '+resources.join(' ')+' >> >> >>');
 const content=ops.join('\n');
 object(4,'<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream');
 const xref=bytes;
 write('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(const offset of offsets.slice(1))write(String(offset).padStart(10,'0')+' 00000 n \n');
 write('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'})
}
