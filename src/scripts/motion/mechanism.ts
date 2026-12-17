import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ease, mix } from './perspective';

export const origin = {
  layout: '(min-width:1000px) and (min-height:680px)',
  x: .5, y: 84 / 370, diameter: 16 / 720,
  arrival: (space: number) => Math.min(120, space * .25),
};

export function mechanism() {
  const plate = document.querySelector<SVGSVGElement>('.mechanism')!;
  const proof = document.querySelector<SVGSVGElement>('.proof')!;
  const desktop = matchMedia(origin.layout).matches;
  const head = document.querySelector<HTMLElement>('.masthead')!;
  const rows = document.querySelectorAll<HTMLElement>('.chronicle li');
  const get = (selector:string) => document.querySelector<SVGElement>('.chronicle '+selector)!;
  const parcel = get('.parcel'), record = get('.record');
  const log = get('.log'), again = get('.again'), descent = get('.descent');
  const retry = plate.querySelector<SVGPathElement>('.retry')!;
  const attempt = get('.attempt'), edit = get('.correction') as SVGPathElement;
  const editor = get('.editor'), preview = get('.preview'), draft = get('.draft');
  const length = retry.getTotalLength(), correction = edit.getTotalLength();
  function trace(path:SVGElement, value:number) {
    path.style.strokeDasharray = '1';
    path.style.strokeDashoffset = String(1-value);
  }
  function mark(point:SVGElement,x:number,y:number) {
    point.setAttribute('cx',String(x));
    point.setAttribute('cy',String(y));
  }
  function drawProof(p:number) {
    const check = ease(p,.54,.67);
    const tip = edit.getPointAtLength(check*correction);
    trace(edit,check);
    preview.style.clipPath = 'inset(-5% '+(100-ease(p,.62,.735)*100)+'% -5% 0)';
    draft.style.clipPath = 'inset(0 0 '+(100-ease(p,.39,.53)*100)+'% 0)';
    editor.style.visibility = p>=.54 ? 'visible' : 'hidden';
    mark(editor,tip.x,tip.y);
  }
  function draw(p:number) {
    const drop = ease(p,0,.12);
    const t = ease(p,.26,.395);
    const tip = retry.getPointAtLength(length*t);
    const parcelX = t ? tip.x : mix(134,360,drop);
    const parcelY = t ? tip.y : 234;
    const turn = desktop ? ease(p,.435,.54) : 0;
    // The delivery ends on the same sheet as the proof below it.
    const unit = plate.clientWidth/720;
    const offset = (proof.getBoundingClientRect().top-plate.getBoundingClientRect().top)/unit;
    const x = mix(tip.x,309,turn)+105*Math.sin(Math.PI*turn);
    const y = mix(mix(84,tip.y,drop),offset+107,turn);
    mark(record,x,y);
    record.style.visibility = turn===1 ? 'hidden' : '';
    parcel.setAttribute('transform',`translate(${parcelX} ${parcelY})`);
    trace(attempt,drop);
    trace(retry,t);
    descent.style.clipPath = 'inset(0 0 '+100*(1-drop)+'% 0)';
    log.style.visibility = p>.095 && p<.26 ? 'visible' : 'hidden';
    again.style.visibility = p>=.26 ? 'visible' : 'hidden';

    if (!desktop) return;
    drawProof(p);
    rows.forEach((row,i)=>row.classList.toggle('reading',i ? p>=.48 && p<.76 : p>=.1 && p<.465));
  }
  function track(trigger:Element, start:string|(()=>string), end:string, render:(p:number)=>void) {
    ScrollTrigger.create({trigger,start,end,onUpdate:s=>render(s.progress),onRefresh:s=>render(s.progress)});
  }
  if (desktop) track(document.querySelector('#experience')!,'top top','bottom top',draw);
  else {
    track(plate,()=> 'top bottom-='+(plate.clientHeight*origin.y+origin.arrival(innerHeight-head.offsetHeight)),
      'bottom top',p=>draw(Math.min(.43,p*.81)));
    track(proof,'top bottom','bottom top',p=>drawProof(.39+p*.66));
  }
  return () => {
    for (const node of [record,log,again,descent,attempt,retry,edit,editor,preview,draft]) node.removeAttribute('style');
    rows.forEach(row=>row.classList.remove('reading'));
    mark(record,578,234);
    mark(editor,374,165);
    parcel.setAttribute('transform','translate(578 234)');
  };
}
