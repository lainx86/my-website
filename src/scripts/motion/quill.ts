import { gesture, gestureHeight } from '../scene/registration';
import { ease, mix } from './perspective';

type Point = [number,number];
type Curve = [Point,Point,Point,Point];

// Cubic pen paths in CSS pixels. Each successive nib shares the gesture,
// but its control points fan out with the pressure of the stroke.
function trace([a,b,c,d]:Curve,t:number):Point {
  const u = 1-t;
  const x = u*u*u, y = 3*u*u*t, z = 3*u*t*t, w = t*t*t;
  return [x*a[0]+y*b[0]+z*c[0]+w*d[0],x*a[1]+y*b[1]+z*c[1]+w*d[1]];
}

export function quill(stage:HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'quill';
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d')!;
  stage.append(canvas);
  let pens: {red:boolean; points:Point[]; weight:number; grain:number}[] = [];

  function register(w:number,h:number,ratio:number,x:number,split:number,end:number,baseline:number,wrap:boolean) {
    const unit = h/gestureHeight(w/h);
    const hand = (u:number,v:number):Point => [w/2+(u-gesture.x)*unit,h/2+(v-gesture.y)*unit];
    const high = hand(622,512);
    const low = hand(685,551);
    const em = wrap ? (split-x)*.34 : Math.min(w*.091,h*.173);
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    pens = [];
    for (const red of [true,false]) {
      const start = red ? high : low;
      const foot = red && wrap ? baseline-(split-x)*.34 : baseline;
      const left = red || wrap ? x : split;
      const right = red ? split : end;
      // Plato's index leads up into a broad ascender. The open palm
      // answers below it, then curls beneath the italic phrase.
      for (let i=0;i<39;i++) {
        const seed = Math.sin(i*41.21)*.5+.5;
        const drift = (i===0 ? 0 : Math.sin(i*5.76)*seed);
        const spread = drift*Math.min(w*.09,h*.12);
        const entry:Point = [left,foot-em*(red ? .68 : -.02)];
        const bend:Point = red
          ? [w*.22+spread*.55,h*.144+spread*.41]
          : [w*.79+spread*.52,h*.807+spread*.55];
        const curves:Curve[] = red ? [
          [start,[start[0]-spread*.28,start[1]-h*.245],[w*.364+spread,h*.092],bend],
          [bend,[w*.076+spread,h*.196],[Math.max(0,x-em*.78),foot-em*.69+spread],entry],
        ] : [
          [start,[w*.97,h*.42+spread],[w*.98+spread,h*.695],bend],
          [bend,[w*.52+spread,h*.965],[left-em*.56,foot+em*.38+spread],entry],
        ];
        const dx = right-left;
        curves.push([entry,[left+dx*.24,foot+(red ? -.92 : .24)*em+spread*.28],
          [left+dx*.67,foot+(red ? -.68 : .17)*em+spread*.35],[right,foot]]);
        const points:Point[] = [];
        for (const curve of curves) {
          for (let k=0;k<60;k++) points.push(trace(curve,k/60));
        }
        points.push([right,foot]);
        pens.push({red,points,weight:i===0 ? Math.max(2,em*.045) : .32+seed*.85,grain:i===0 ? 0 : seed});
      }
    }
  }

  function clear() {
    canvas.hidden = true;
  }

  function draw(p:number,first:number,second:number) {
    if (p<=.841 || second===1 || !pens.length) return clear();
    canvas.hidden = false;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let nib:Point | undefined;
    for (const {red,points,weight,grain} of pens) {
      const t = red ? ease(p,.841,.962) : ease(p,.86,1);
      const write = red ? first : second;
      const tip = 120*t + 60*write - grain*18*(1-write);
      const front = Math.floor(tip);
      const tail = Math.max(0,Math.round(front-(grain ? 32+grain*47 : 98)*(1-write)));
      if (!red && !grain && t>0) {
        const a = points[front], b = points[Math.min(front+1,180)];
        nib = [mix(a[0],b[0],tip-front),mix(a[1],b[1],tip-front)];
      }
      if (front <= tail) continue;
      ctx.fillStyle = red ? '#963c26' : '#263f83';
      ctx.globalAlpha = (grain ? .28+.22*grain : .91)*ease(t,0,.09);
      // Fill both sides of the tapered pen stroke. The lifted bristles
      // separate into dry flecks along the outside of each arc.
      ctx.beginPath();
      for (let k=tail;k<=front;k++) {
        const [x,y] = points[k];
        const r = weight*Math.sin(Math.PI*(k-tail)/(front-tail));
        ctx.lineTo(x+r*.62,y-r*.5);
        if (grain>.4 && (k+Math.floor(grain*130))%9===0) {
          const distance = 18*grain*Math.sin(k*14+grain)*Math.sin(Math.PI*k/180);
          ctx.fillRect(x+distance*.42,y+distance,weight*1.4,weight);
        }
      }
      for (let k=front;k>=tail;k--) {
        const [x,y] = points[k];
        const r = weight*Math.sin(Math.PI*(k-tail)/(front-tail));
        ctx.lineTo(x-r*.62,y+r*.5);
      }
      ctx.fill();
    }
    return nib;
  }
  return {register,draw,clear,dispose:()=>canvas.remove()};
}
