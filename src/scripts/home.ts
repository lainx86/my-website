import { mechanism } from './motion/mechanism';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { smoothScroll } from './scroll';
import { registerPrints } from './ascii/print';
import { introduce, illustrate } from './motion/folio';
import { archive, stackedArchive } from './motion/archive';
import { closeFolio } from './motion/closing';

gsap.registerPlugin(ScrollTrigger);

smoothScroll(lenis => {
  const tick = (seconds: number) => lenis.raf(seconds * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.lagSmoothing(0);
  // Advance the scroll position before GSAP renders its timelines.
  gsap.ticker.add(tick, false, true);
  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
  };
});

registerPrints().then(() => introduce()).catch(() => {
  document.documentElement.classList.remove('calibrating');
});

const leaves = Array.from(document.querySelectorAll<HTMLElement>('[data-folio]'));
const folio = document.querySelector<HTMLElement>('.folio')!;
const links = document.querySelectorAll('.masthead a');
const current = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    const section = entry.target as HTMLElement;
    const number = section.dataset.folio!;
    folio.querySelector('span')!.textContent = number;
    folio.style.setProperty('--progress', String(+number / leaves.length));
    links.forEach(a => {
      if (a.getAttribute('href') === '/#' + section.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
}, {rootMargin: '-42% 0px -42% 0px'});
leaves.forEach(leaf => current.observe(leaf));

const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference)', illustrate);
media.add('(prefers-reduced-motion: no-preference)', mechanism);
media.add('(prefers-reduced-motion: no-preference)', closeFolio);
media.add('(min-width: 901px) and (min-height: 640px) and (prefers-reduced-motion:no-preference)', () => {
  const diagram = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#skills', start: 'top 76%', end: 'bottom 24%', scrub: .25, invalidateOnRefresh: true },
  });
  const gap = () => Math.min(innerHeight * .06, 54);
  diagram.from('.axis', {scaleY:0, duration:.25})
    .from('.capital .print', { xPercent:40, rotation:8, y: () => 2 * gap(), duration:.32 }, 0)
    .from('.shaft .print', { xPercent:-35, rotation:-9, duration:.29 }, .07)
    .from('.foot .print', { xPercent:38, y: () => -2 * gap(), rotation:7, duration:.2 }, .18)
    .from('.annotation i', {scaleX:0, duration:.15, stagger:.06}, .11)
    .from('.annotation h3, .annotation p', {y:30, opacity:0, duration:.16, stagger:.032},.08)
    .fromTo('.caliper', {yPercent:-350, opacity:0}, {yPercent:340,opacity:1,duration:.26}, .12)
    .to('.caliper', {yPercent:-340,duration:.22},.38)
    .to('.caliper', {yPercent:320,opacity:0,duration:.2},.6)
    .to('.ticks', {strokeDashoffset:-170, duration:.8},0)
    .to('.capital .print,.foot .print', {y: i => (gap()+innerHeight * .017) * (i ? -1 : 1),duration:.09},.39)
    .to('.capital .print,.foot .print', {y:0,duration:.11},.51)
    .to('.shaft .print', {xPercent:28, rotation:6,duration:.24},.64)
    .to('.foot .print', {xPercent:-42,y:gap,rotation:-8,duration:.24},.7);
  const pin = document.querySelector('.index-pin')!;
  const orbit = {angle:0};
  diagram.to(orbit, {angle:Math.PI*8, duration:1, onUpdate() {
    pin.setAttribute('cx', String(180 + 163 * Math.cos(orbit.angle)));
    pin.setAttribute('cy', String(32 + 26 * Math.sin(orbit.angle)));
  }},0);
});
media.add('((max-width:900px) or (max-height:639px)) and (prefers-reduced-motion:no-preference)', () => {
  document.querySelectorAll('.discipline').forEach((row, i) => {
    gsap.from(row.querySelector('.print'), {
      xPercent: -22, rotation: i % 2 ? -10 : 10, yPercent: 24, ease: 'power1.out',
      scrollTrigger: {trigger:row,start:'top bottom',end:'center 52%',scrub:.25}
    });
  });
});
media.add('(min-width: 1000px) and (min-height: 680px) and (prefers-reduced-motion:no-preference)', archive);
media.add('((max-width: 999px) or (max-height: 679px)) and (prefers-reduced-motion:no-preference)', stackedArchive);
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('pageshow', event => {
  if (event.persisted) ScrollTrigger.refresh();
});
