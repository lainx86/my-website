import { binding } from './motion/binding';
import { diagram } from './motion/diagram';
import { mechanism } from './motion/mechanism';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { smoothScroll } from './scroll';
import { painting } from './motion/painting';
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
const wide = '(min-width:1000px) and (min-height:680px) and (prefers-reduced-motion:no-preference)';
const compact = '((max-width:999px) or (max-height:679px)) and (prefers-reduced-motion:no-preference)';
const expanded = matchMedia(wide);
let wideLayout = expanded.matches;
let reading: HTMLElement;
let starts: number[] = [];
let pageHeight = 0;
function updateFolio() {
  // WebKit can clamp scroll to the new page height before the media change.
  if (wideLayout !== expanded.matches || pageHeight !== document.documentElement.scrollHeight) return;
  const index = starts.findLastIndex(top => scrollY >= top);
  const section = leaves[Math.max(0,index)];
  if (reading === section) return;
  reading = section;
  const number = section.dataset.folio!;
  folio.querySelector('span')!.textContent = number;
  folio.style.setProperty('--progress', String(+number / leaves.length));
  links.forEach(a => {
    if (a.getAttribute('href') === '/#' + section.id) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
}
ScrollTrigger.create({
  start:0, end:'max', onUpdate:updateFolio,
  onRefresh() {
    pageHeight = document.documentElement.scrollHeight;
    starts = leaves.map(leaf => {
      // Journal holds its titles until the last fifth of the chapter.
      const threshold = leaf.classList.contains('travel') ? 0
        : expanded.matches && leaf.id === 'interlude' ? .1 : .5;
      return leaf.getBoundingClientRect().top + scrollY - innerHeight * threshold;
    });
    updateFolio();
  },
});

// The sticky distances change in CSS before the browser delivers this event.
// Restore the reading chapter after GSAP and the opening release their scroll offsets.
let layoutHash = location.hash;
window.addEventListener('hashchange', () => {
  if (wideLayout === expanded.matches) layoutHash = location.hash;
});
expanded.addEventListener('change', () => {
  const previousHash = layoutHash;
  layoutHash = location.hash;
  wideLayout = expanded.matches;
  const chapter = reading;
  if (!chapter || +chapter.dataset.folio! < 3) return;
  requestAnimationFrame(() => {
    // A new anchor during reflow takes priority over the old reading position.
    if (location.hash !== previousHash) {
      ScrollTrigger.refresh();
      document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
      return;
    }
    if (!chapter.classList.contains('travel')) chapter.scrollIntoView({behavior:'instant'});
    const item = chapter.querySelector<HTMLElement>('.project:focus, .article-link:focus');
    ScrollTrigger.refresh();
    if (item && !expanded.matches) item.scrollIntoView({behavior:'instant',block:'nearest'});
  });
});

const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference)', painting);
media.add('(prefers-reduced-motion: no-preference)', illustrate);
media.add('(prefers-reduced-motion: no-preference)', closeFolio);
media.add(wide, mechanism);
media.add(compact, mechanism);
media.add(wide, diagram);
media.add(compact, () => {
  document.querySelectorAll('.discipline').forEach((row, i) => {
    gsap.from(row.querySelector('.print'), {
      xPercent: -22, rotation: i % 2 ? -10 : 10, yPercent: 24, ease: 'power1.out',
      scrollTrigger: {trigger:row,start:'top bottom',end:'center 52%',scrub:.25}
    });
  });
});
media.add(wide, archive);
media.add(compact, stackedArchive);
media.add("(prefers-reduced-motion: no-preference)", binding);
document.fonts.ready.then(() => ScrollTrigger.refresh());
window.addEventListener('pageshow', event => {
  if (event.persisted) ScrollTrigger.refresh();
});
