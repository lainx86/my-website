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
  const study = document.querySelector<HTMLElement>('.dial-study')!;
  const retry = plate.querySelector<SVGPathElement>('.retry')!;
  const attempt = get('.attempt') as SVGPathElement, edit = get('.correction') as SVGPathElement;
  const editor = get('.editor'), preview = get('.preview');
  const crossing = attempt.getTotalLength(), length = retry.getTotalLength(), correction = edit.getTotalLength();
  function trace(path:SVGElement, value:number) {
    path.style.strokeDasharray = '1';
    path.style.strokeDashoffset = String(1-value);
  }
  function mark(point:SVGElement,x:number,y:number) {
    point.setAttribute('cx',String(x));
    point.setAttribute('cy',String(y));
  }
  function drawProof(p:number) {
    const check = ease(p,.565,.67);
    const tip = edit.getPointAtLength(check*correction);
    trace(edit,check);
    preview.style.clipPath = 'inset(-5% '+(100-ease(p,.64,.735)*100)+'% -5% 0)';
    editor.style.visibility = !desktop || p>=.50 ? 'visible' : 'hidden';
    mark(editor,tip.x,tip.y);
  }
  function draw(p:number) {
    const drop = ease(p,0,.12);
    const t = ease(p,.26,.395);
    const tip = t ? retry.getPointAtLength(length*t) : attempt.getPointAtLength(crossing*drop);
    // The point meets the boat on the water, then crosses to the pen.
    const turn = desktop ? ease(p,.435,.50) : 0;
    const x = mix(t ? tip.x : 360,183,turn);
    const y = mix(mix(600*origin.y,tip.y,drop),425,turn)-54*Math.sin(Math.PI*turn);
    mark(record,x,y);
    record.style.visibility = p>=.565 ? 'hidden' : '';
    parcel.setAttribute('transform',`translate(${tip.x} ${tip.y})`);
    trace(attempt,drop);
    trace(retry,t);

    if (!desktop) return;
    // Open the second painting from the nib. The same aperture closes
    // onto the point when scrolling back towards the harbour.
    const open = ease(p,.50,.565);
    proof.style.clipPath = open===1 ? 'none' : `circle(${open*106}% at 25.417% 70.833%)`;
    study.classList.toggle('writing',open>.5);
    drawProof(p);
    rows.forEach((row,i)=>row.classList.toggle('reading',i ? p>=.5325 && p<.76 : p>=.1 && p<.50));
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
    for (const node of [record,proof,attempt,retry,edit,editor,preview]) node.removeAttribute('style');
    rows.forEach(row=>row.classList.remove('reading'));
    study.classList.remove('writing');
    mark(record,578,467);
    mark(editor,374,429);
    parcel.setAttribute('transform','translate(578 467)');
  };
}
