import { gsap } from 'gsap';

export function closeFolio() {
  const plate = gsap.timeline({
    defaults: {ease: 'none'},
    scrollTrigger: {trigger:'.measure-stage', start:'top bottom', end:'bottom top',scrub:.22},
  });
  plate.from('.measure-ring', {strokeDasharray:1,strokeDashoffset:1,duration:.38}, 0)
    .from('.measure-square', {strokeDasharray:1,strokeDashoffset:1,duration:.26},.12)
    .fromTo('.sightlines', {strokeDashoffset: 120}, {strokeDashoffset:-120,duration:1},0)
    .fromTo('.orbit-text textPath', {attr:{startOffset:'-50%'}}, {attr:{startOffset:'50%'},duration:.32},.09)
    .from('.vault', {scale:1.34, yPercent:-16,duration:.45,ease:'power1.out'},0)
    .from('.steps',{scaleY:0, transformOrigin:'50% 0%', duration:.2},.24)
    .from('.assembly', {scale:.58,yPercent:-24,duration:.42,ease:'power1.out'},.04)
    .from('.philosophers', {scale:.27,yPercent:-36, duration:.31,ease:'power1.out'},.16)
    .fromTo('#interlude figcaption', {clipPath:'inset(0 100% 0 0)'}, {clipPath:'inset(0 0% 0 0)', duration:.22},.23)
    .to('.orbit-text textPath', {attr:{startOffset:'150%'},duration:.25},.63)
    .to('.vault', {scale:.62, opacity:0,duration:.25},.62)
    .to('.assembly', {scale:1.1,yPercent:12,opacity:0,duration:.26},.61)
    .to('.philosophers', {scale:1.6,yPercent:38,opacity:0,duration:.21},.64)
    .to('.geometry', {scale:.01,transformOrigin:'53% 62%',duration:.27,ease:'power2.in'},.64);
  const center = document.querySelector<HTMLElement>('.pole')!;
  const stop = document.querySelector<HTMLElement>('.stop')!;
  const dot = stop.querySelector<HTMLElement>('.ink-drop')!;
  function fromCenter(axis:'x'|'y') {
    const origin = center.getBoundingClientRect();
    const end = stop.getBoundingClientRect();
    return origin[axis] - end[axis] - (axis === 'x' ? dot.offsetLeft : dot.offsetTop) - dot.offsetWidth/2;
  }
  // The same point moves in document space, so its path reverses on back-scroll.
  gsap.from(dot, {
    opacity:0, x: () => fromCenter('x'), y: () => fromCenter('y'), scale:.62, ease:'power1.inOut',
    scrollTrigger:{trigger:'#contact', start:'top 73%', end:'bottom bottom', scrub:true, invalidateOnRefresh:true},
  });
  gsap.timeline({scrollTrigger:{trigger:'#contact',start:'top 69%',end:'bottom bottom',scrub:.25}})
    .from('#contact-title > span', {clipPath:'inset(0 100% 0 0)', duration:.45, ease:'none'},0)
    .from('#contact .seal .portrait', {scale:.6, opacity:0, duration:.48},.28)
    .from('#growth path', {strokeDasharray:1,strokeDashoffset:1,duration:.5, ease:'none'},.5);
}
