import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { inkStudy } from './ink';

export function diagram() {
  const gap = () => Math.min(innerHeight * .06, 54);
  const caliper = document.querySelector<SVGSVGElement>('.caliper')!;
  const pin = caliper.querySelector('.index-pin')!;
  const orbit = {angle:0};
  gsap.set('.annotation', {opacity:0});
  const column = gsap.timeline({
    defaults:{ease:'none'},
    scrollTrigger:{trigger:'#skills', start:'top top', end:'bottom top', scrub:true, invalidateOnRefresh:true},
  });
  column.from('.axis', {scaleY:0, transformOrigin:'bottom', duration:.22}, 0)
    .from('.capital .print,.foot .print', {y:i => i ? -gap() : gap(), duration:.12}, .23)
    .from('.annotation i', {scaleX:0, duration:.08, stagger:.04}, .23)
    .to('.annotation', {opacity:1, duration:.08, stagger:.04}, .23)
    .fromTo(caliper, {yPercent:375}, {yPercent:-375, duration:.23}, 0)
    .to(caliper, {yPercent:0, duration:.12}, .64)
    .to('.ticks', {strokeDashoffset:-170, duration:.76}, 0)
    .to(orbit, {angle:Math.PI*6, duration:.76, onUpdate() {
      pin.setAttribute('cx', String(180 + 163 * Math.cos(orbit.angle)));
      pin.setAttribute('cy', String(32 + 26 * Math.sin(orbit.angle)));
    }}, 0)
    .to({}, {duration:.24}, .76);

  const axis = document.querySelector<HTMLElement>('.margin-axis')!;
  const journal = document.querySelector<HTMLElement>('#journal')!;
  const releaseInk = inkStudy(journal);

  // Timeline units are svh. Keep the 40 svh ink entrance and 44 svh exit.
  const reading = gsap.timeline({
    defaults:{ ease:'none' },
    scrollTrigger:{trigger:journal,start:'top top',end:'bottom top',scrub:true,invalidateOnRefresh:true},
  });
  reading.from(axis, {scaleY:0,duration:36}, 0)
    .to('.journal-page', {yPercent:-100,duration:32}, 101)
    .to(axis, {'--tail':'28svh',duration:32}, 96)
    .fromTo('.miniature', {'--lift-print':'69svh'}, {'--lift-print':'0svh',duration:32}, 96)
    .fromTo('.miniature', {'--crop':'100%'}, {'--crop':'0%',duration:16}, 102)
    .to('.miniature', {'--close':'100%',duration:11}, 129)
    .fromTo('#interlude', {opacity:0}, {opacity:1,duration:11}, 129);
  // Shift+Tab can reach a title while the page is translated out of view.
  let focusFrame = 0;
  function restoreReading() {
    const p = (scrollY-journal.offsetTop)/journal.offsetHeight;
    if (p >= 40 / 140 && p <= 96 / 140) return;
    window.scrollTo({top:journal.offsetTop + journal.offsetHeight * 50 / 140, behavior:'instant'});
    ScrollTrigger.update();
  }
  function readArticle(event: FocusEvent) {
    restoreReading();
    // WebKit can finish its own focus scroll after focusin, using the
    // translated article position from before the jump.
    cancelAnimationFrame(focusFrame);
    focusFrame = requestAnimationFrame(() => {
      if (document.activeElement === event.target) restoreReading();
    });
  }
  journal.addEventListener('focusin',readArticle);
  return () => {
    cancelAnimationFrame(focusFrame);
    journal.removeEventListener('focusin',readArticle);
    releaseInk();
  };
}
