import { ease, mix } from './perspective';

// Sample both prints in column order. Each wrist supplies the ink for its
// own bank of the river. Keep the last few strokes around the fingers.
export async function etching(images:HTMLImageElement[],street:SVGSVGElement) {
  const copy = street.cloneNode(true) as SVGSVGElement;
  copy.querySelectorAll(':scope > :not(defs,.town),.labels').forEach(el=>el.remove());
  copy.querySelector('.town')!.removeAttribute('style');
  copy.setAttribute('width','720');
  copy.setAttribute('height','370');
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(copy));
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 370;
  const ctx = canvas.getContext('2d',{willReadFrequently:true})!;
  ctx.drawImage(image,0,0);
  const pixels = ctx.getImageData(0,0,720,370).data;
  const strokes = images.flatMap((hand,side)=>{
    ctx.clearRect(0,0,720,370);
    const cols = side ? 146 : 134;
    ctx.drawImage(hand,0,0,cols,92);
    const data = ctx.getImageData(0,0,cols,92).data;
    const from:{u:number,v:number,tone:number}[] = [], to = [];
    for(let x=0;x<cols;x++) for(let y=0;y<92;y+=2) {
      const i = (y*cols+x)*4;
      if(data[i+3]>100) from.push({u:(side?x:x-cols)*2.5,v:y*2.5-127,tone:1-data[i+1]/255});
    }
    for(let x=360*side;x<360*(side+1);x+=2) for(let y=66;y<322;y+=2) {
      const i = (y*720+x)*4;
      if(pixels[i+3]>80 && pixels[i]<215) to.push({x,y});
    }
    return to.map((dest,i)=>{
      const source = from[Math.floor(i*from.length/to.length)];
      const seed = .5+.5*Math.sin(i*29.71);
      return {...dest,...source,seed,drift:Math.sin(i*67.9),start:.817+.071*(1-Math.abs(source.u)/365)+seed*.014};
    });
  });
  if (!strokes.length) throw new Error('No engraving marks');
  const sheet = document.createElement('canvas');
  sheet.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;width:100%;height:100%';
  sheet.setAttribute('aria-hidden','true');
  const ink = sheet.getContext('2d')!;
  function draw(q:number,x:number,y:number,scale:number,rect:DOMRect) {
    if(q<=.817 || q>=1) return sheet.remove();
    if(!sheet.isConnected) document.body.append(sheet);
    if(sheet.width!==innerWidth || sheet.height!==innerHeight) {
      sheet.width=innerWidth;
      sheet.height=innerHeight;
    }
    ink.clearRect(0,0,sheet.width,sheet.height);
    const unit = rect.width/720;
    for(const c of strokes) {
      const t = ease(q,c.start,c.start+.086);
      if(t===0) continue;
      const bow = 4*t*(1-t);
      const a = mix(x+c.u*scale,rect.left+c.x*unit,t)+bow*c.drift*42;
      const b = mix(y+c.v*scale,rect.top+c.y*unit,t)-bow*(26+68*c.seed);
      ink.globalAlpha = (.33+c.tone*.55)*(1-(1-t)*ease(Math.abs(c.u),265,346))*ease(q,c.start,c.start+.012)*(1-ease(q,.953,1));
      ink.fillStyle = bow>.4 && c.seed<.46 ? '#263f83' : '#433428';
      const h = 1+bow*(2+c.seed*10);
      ink.fillRect(a,b,1.25,h);
    }
  }
  return {draw,clear:()=>sheet.remove()};
}
