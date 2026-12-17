import { inscription, type Drawing } from '../ascii/inscription';
import { gesture, gestureHeight } from '../scene/registration';
import { ease } from './perspective';

type Point = [number,number];
type Curve = [Point,Point,Point,Point];

// Only the position of the period follows this path.
function trace([a,b,c,d]:Curve,t:number):Point {
  const u = 1-t;
  const x = u*u*u, y = 3*u*u*t, z = 3*u*t*t, w = t*t*t;
  return [x*a[0]+y*b[0]+z*c[0]+w*d[0],x*a[1]+y*b[1]+z*c[1]+w*d[1]];
}

export function quill(stage:HTMLElement,pause:HTMLButtonElement) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fresco-digits';
  canvas.hidden = true;
  canvas.setAttribute('aria-hidden','true');
  const ctx = canvas.getContext('2d')!;
  let digits: ReturnType<typeof inscription> | undefined;
  stage.append(canvas);
  let path: Curve[] = [];

  function register(w:number,h:number,ratio:number,x:number,split:number,end:number,baseline:number,wrap:boolean,drawing:Drawing) {
    const unit = h/gestureHeight(w/h);
    const hand = (u:number,v:number):Point => [w/2+(u-gesture.x)*unit,h/2+(v-gesture.y)*unit];
    const em = wrap ? (split-x)*.34 : Math.min(w*.091,h*.173);
    canvas.width = Math.round(w*ratio);
    canvas.height = Math.round(h*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    digits = inscription(w,h,ratio,drawing);

    const left = wrap ? x : split;
    const dx = end-left;
    const bend:Point = [w*.79,h*.807];
    const entry:Point = [left,baseline+em*.02];
    path = [
      [hand(685,551),[w*.97,h*.42],[w*.98,h*.695],bend],
      [bend,[w*.52,h*.965],[left-em*.56,baseline+em*.38],entry],
      [entry,[left+dx*.24,baseline+em*.24],[left+dx*.67,baseline+em*.17],[end,baseline]],
    ];
  }

  function erase() {
    // The backing buffer is capped at 1440. Clear in device pixels even
    // when the transform for drawing CSS coordinates is smaller than one.
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.restore();
  }

  function clear() {
    if (!canvas.hidden) erase();
    canvas.hidden = true;
  }

  function draw(p:number,second:number) {
    if (digits && p>.79 && p<.962 && pause.getAttribute('aria-pressed')!=='true') {
      canvas.hidden = false;
      erase();
      digits(ctx,p);
    } else clear();

    if (p<=.86 || second===1 || !path.length) return;
    const t = 2*ease(p,.86,1)+second;
    const segment = Math.min(2,Math.floor(t));
    return trace(path[segment],t-segment);
  }
  return {register,draw,clear,release:()=>{digits=undefined;},dispose:()=>canvas.remove()};
}
