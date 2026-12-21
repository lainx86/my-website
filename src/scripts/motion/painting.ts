import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { printedOpening } from './folio';
import { etching } from './etching';
import { origin } from './mechanism';
import type { createStudy } from '../scene/david';

type Study = Awaited<ReturnType<typeof createStudy>>;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function ease(p: number, start: number, end: number) {
  const t = gsap.utils.clamp(0, 1, (p - start) / (end - start));
  return t * t * (3 - 2 * t);
}

export function painting() {
  const home = document.querySelector<HTMLElement>('#home')!;
  const about = document.querySelector<HTMLElement>('#about')!;
  const experience = document.querySelector<HTMLElement>('#experience')!;
  const aperture = home.querySelector<HTMLElement>('[data-painting]')!;
  const frame = aperture.parentElement!;
  const stage = home.querySelector<HTMLElement>('.hero-stage')!;
  const pause = document.querySelector<HTMLButtonElement>('.ascii-toggle')!;
  const hint = home.querySelector<HTMLElement>('.scroll-hint')!;
  const hands = about.querySelector<HTMLElement>('.hands')!;
  const copy = about.querySelector<HTMLElement>('.study')!;
  const pivot = about.querySelector<HTMLElement>('.pivot')!;
  const harbour = experience.querySelector<SVGSVGElement>('.mechanism')!;
  let marks:Awaited<ReturnType<typeof etching>> | undefined;
  const pinnedStudy = matchMedia(origin.layout);
  const chapter = (trigger: HTMLElement) => ScrollTrigger.create({trigger, start:'top top', end:'bottom top'});
  const first = chapter(home);
  const second = chapter(about);
  const prints = gsap.context(printedOpening);
  let study: Study | undefined;
  let letters: ReturnType<Study['letters']> | undefined;
  let lifetime: AbortController | undefined;
  let previous = -1;
  let travel = 0;
  let restoredY: number | undefined;
  let landedAt = Infinity;
  let width = 0, height = 0, cx = 0, cy = 0, diameter = 0;

  // Add travel only after a successful frame. Keep the same reading position
  // below the opening, even when a preference change removes both holds.
  function layout(active: boolean) {
    const after = experience.getBoundingClientRect().top;
    // The hash survives a manual scroll back to Home while David loads.
    // Capture the actual position before expanding the two chapters.
    const reading = about.getBoundingClientRect().top;
    const currentY = scrollY;
    home.classList.toggle('journey', active);
    about.classList.toggle('journey', active);
    const y = after <= 0 ? experience.offsetTop - after
      : reading <= 1 ? about.offsetTop + (active ? about.offsetHeight * .4 : 0)
      : active ? currentY : 0;
    travel = active ? experience.offsetTop : 0;
    // GSAP restores its saved scroll offset at the end of a matchMedia
    // change. Re-anchor the shorter page after that transaction completes.
    function position(top: number) {
      window.scrollTo({top, behavior:'instant'});
      ScrollTrigger.refresh();
    }
    if (active) {
      position(restoredY ?? y);
      restoredY = undefined;
    } else {
      queueMicrotask(() => position(y));
    }
  }

  function stop() {
    observer.disconnect();
    resize.disconnect();
    lifetime?.abort();
    lifetime = undefined;
    gsap.ticker.remove(render);
    if (home.classList.contains('journey')) layout(false);
    document.documentElement.classList.remove('immersed');
    for (const key of ['--paint','--cutouts','--iris']) frame.style.removeProperty(key);
    for (const key of ['--identity','--compass','--turn']) home.style.removeProperty(key);
    for (const key of ['--reading','--bio','--gesture','--spread','--detail']) about.style.removeProperty(key);
    hands.style.removeProperty('transform');
    pivot.hidden = true;
    harbour.classList.remove('receiving');
    hint.inert = false;
    experience.style.removeProperty('opacity');
    if (study?.canvas.parentElement === aperture) study.canvas.remove();
    marks?.clear();
    marks = undefined;
    hands.style.removeProperty('--edge');
    letters?.dispose();
    letters = undefined;
    study?.dispose();
    study = undefined;
    previous = -1;
  }

  function measure() {
    if (travel && travel !== experience.offsetTop && previous >= 0) {
      if (previous < travel) {
        window.scrollTo({top: previous / travel * experience.offsetTop, behavior:'instant'});
      }
      travel = experience.offsetTop;
      ScrollTrigger.refresh();
    }
    landedAt = Infinity;
    const rect = frame.getBoundingClientRect();
    const view = aperture.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio, 1.5, 1440 / Math.max(view.width,view.height));
    width = Math.round(view.width * ratio);
    height = Math.round(view.height * ratio);
    diameter = rect.width * .8 * ratio;
    cx = (rect.left + rect.width / 2) / view.width;
    cy = (rect.top - stage.getBoundingClientRect().top + rect.height / 2 - view.top) / view.height;
    previous = -1;
  }

  function gesture(p: number, q: number, transfer: boolean) {
    const reach = ease(q, .025, .25);
    const exit = ease(q,.78,.945);
    const sticky = pinnedStudy.matches;
    const bio = ease(q,.195,.25) * (1 - ease(q,.75,.815));
    experience.style.opacity = String(sticky ? ease(q,.90,.99) : ease(q,.96,1));
    const head = aperture.getBoundingClientRect().top;
    const space = aperture.clientHeight;
    const overflow = Math.max(0, copy.offsetHeight - space);
    about.style.setProperty('--reading', -overflow * ease(q,.28,.72) + 'px');
    about.style.setProperty('--bio', String(bio));
    const incoming = transfer ? (p === 1 ? 1 : 0) : ease(p,.91,.994);
    about.style.setProperty('--gesture', String(incoming * (1 - ease(q,sticky ? .947 : .82,sticky ? .997 : .89))));
    about.style.setProperty('--detail', String(1 - ease(q,.1,.25)));
    const spread = (1 - ease(q,0,.12)) * 9;
    about.style.setProperty('--spread', spread + 'px');
    const flying = transfer && p >= .837 && q < .127;
    if (!flying) letters?.clear();

    if (p < .837) {
      marks?.clear();
      hands.style.removeProperty('transform');
      pivot.hidden = true;
      return;
    }
    const box = hands.parentElement!.getBoundingClientRect();
    const gapX = box.left + box.width * 335/700;
    const gapY = box.top + hands.offsetHeight * 272/580;
    const span = Math.min(1400, innerWidth * 1.6, space * 3.4);
    const scale = mix(span / box.width, 1, reach);
    // Convert the CSS separation into the double-size hand drawing.
    if (flying) letters?.draw(p,q,spread*1400/box.width,span,width/height,space);
    const dx = (aperture.clientWidth / 2 - gapX) * (1 - reach);
    const dy = (head + space / 2 - gapY) * (1 - reach);
    // Keep the actual two hand prints around the point as it arcs across
    // the vacant page. On narrow layouts leave the text column clear.
    const rect = harbour.getBoundingClientRect();
    const originX = rect.left + rect.width * origin.x;
    const originY = rect.top + rect.height * origin.y;
    const arrival = origin.arrival(innerHeight - head);
    const landing = sticky ? exit : ease(innerHeight - originY,0,arrival);
    const arc = Math.sin(Math.PI*exit);
    const targetX = about.offsetLeft*.55;
    const x = sticky ? mix(gapX,originX,exit) : mix(mix(gapX,targetX,exit),originX,landing);
    const y = sticky ? mix(gapY,originY,exit)-space*.16*arc
      : mix(mix(gapY,head+space*.6,exit),originY,landing);
    const size = sticky ? mix(scale,rect.width*.84/box.width,exit)+arc*.24 : scale*(1-.55*exit);
    const move = sticky ? 1 : 1-ease(q,.872,.92);
    if (marks && q>.81) {
      hands.style.setProperty('--edge', (100-118*ease(q,.818,.917))+'%');
      // On stacked layouts the ink clears the text before it becomes
      // readable, even if the harbour is still below the viewport.
      marks.draw(sticky ? q : .81+(q-.81)*1.15,gapX+(x-gapX)*move,gapY+(y-gapY)*move,box.width*size/700,rect);
    } else {
      if (!flying) hands.style.removeProperty('--edge');
      marks?.clear();
    }
    hands.style.transform = `translate(${dx+(x-gapX)*move}px,${dy+(y-gapY)*move}px) scale(${size})`;
    pivot.hidden = q < .75;
    if (pivot.hidden) return;
    const radius = box.width * 32/700;
    landedAt = Math.round(sticky ? second.end : scrollY + originY - innerHeight + arrival);
    pivot.hidden = scrollY >= landedAt;
    landedAt = Math.max(landedAt,Math.ceil(second.end));
    harbour.classList.toggle('receiving', !pivot.hidden);
    pivot.style.transform = `translate(${x}px,${y}px)`;
    pivot.style.fontSize = mix(Math.min(8,box.width * .012) * ease(q,.75,.79),rect.width * origin.diameter,landing) + 'px';
    pivot.style.setProperty('--radius', radius * (1 + exit * 4) * (1 - exit) + 'px');
    pivot.style.setProperty('--rings', String(.65 * ease(q,.75,.8) * (1 - exit)));
  }

  function render() {
    if (!study || !width || !height || document.hidden) return;
    if (scrollY === previous || (scrollY >= landedAt && previous >= landedAt)) return;
    try {
      const p = gsap.utils.clamp(0,1,(scrollY-first.start)/(first.end-first.start));
      // Retain both 87.5 svh camera moves. Only the reading hold shrinks.
      const distance = 225 * gsap.utils.clamp(0,1,(scrollY-second.start)/(second.end-second.start));
      const q = distance < 87.5 ? distance / 350
        : distance > 137.5 ? 1 - (225 - distance) / 350
        : .25 + (distance - 87.5) / 100;
      const transfer = !!letters && pause.getAttribute('aria-pressed') !== 'true';
      const end = transfer ? .94 : .985;
      const reveal = ease(p, .055, .185);
      const open = ease(p, .22, .42);
      if (p < 1) {
        if (study.canvas.parentElement !== aperture) aperture.append(study.canvas);
        if (reveal > 0 && p < end) study.draw(p,width,height,cx,cy,diameter,transfer);
        const radius = mix(frame.clientWidth * .4, Math.hypot(innerWidth,innerHeight) * .62, open);
        const center = `${mix(cx,.5,open) * 100}% ${mix(cy,.5,open) * 100}%`;
        frame.style.setProperty('--iris', open === 1 ? 'none' :
          `radial-gradient(circle ${radius}px at ${center}, black 90%, transparent)`);
      }
      frame.style.setProperty('--paint', String(reveal * (1 - ease(p,transfer ? .922 : .89,end))));
      frame.style.setProperty('--cutouts', String(1 - reveal));
      hint.inert = p >= .28;
      home.style.setProperty('--identity', String(1 - ease(p,.16,.28)));
      home.style.setProperty('--compass', String(1 - open));
      home.style.setProperty('--turn', 110 * ease(p,0,.4) + 'deg');
      document.documentElement.classList.toggle('immersed', p > .37 && p < .865);
      if (p >= .837 || previous < 0 || previous >= first.end * .837) gesture(p,q,transfer);
      previous = scrollY;
    } catch (error) {
      console.warn('Painting render failed. Restoring the printed plate.', error);
      stop();
    }
  }

  const resize = new ResizeObserver(measure);
  function invalidate() { previous = -1; }

  async function prepare() {
    const controller = new AbortController();
    lifetime = controller;
    const image = new Image();
    image.src = aperture.dataset.painting!;
    try {
      const [{ createStudy }] = await Promise.all([import('../scene/david'), image.decode(), document.fonts.ready]);
      if (controller.signal.aborted) return;
      const ready = await createStudy(image, () => {
        if (!controller.signal.aborted) stop();
      });
      if (controller.signal.aborted) {
        ready.dispose();
        return;
      }
      study = ready;
      // Keep the original cut available while the two transparent prints load.
      const images = Array.from(hands.querySelectorAll('img'));
      Promise.all(images.map(image => image.decode())).then(() => {
        if (controller.signal.aborted) return;
        void etching(images,harbour).then(layer=>{
          if (controller.signal.aborted) return;
          marks = layer;
          invalidate();
        }).catch(()=>{ /* Keep the two prints when painting sampling is unavailable. */ });
        letters = ready.letters(hands);
        invalidate();
      }).catch(() => { /* The printed transition works without the extra layer. */ });
      pause.addEventListener('click',invalidate,{signal:controller.signal});
      prints.revert();
      measure();
      if (scrollY < experience.offsetTop) {
        study.draw(0,width,height,cx,cy,diameter);
        aperture.append(study.canvas);
      }
      layout(true);
      measure();
      render();
      if (controller.signal.aborted) return;
      resize.observe(aperture);
      resize.observe(frame);
      resize.observe(copy);
      gsap.ticker.add(render);
    } catch (error) {
      if (!controller.signal.aborted) {
        console.warn('Painting unavailable. Keeping the printed plate.', error);
        stop();
      }
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || lifetime) return;
    observer.disconnect();
    void prepare();
  });
  const start = () => observer.observe(home.parentElement!);
  function hide(event: PageTransitionEvent) {
    if (event.persisted && study && scrollY < travel) restoredY = scrollY;
    stop();
  }
  window.addEventListener('pagehide', hide);
  window.addEventListener('pageshow', start);
  if (document.readyState === 'complete') start();
  return () => {
    window.removeEventListener('pagehide', hide);
    window.removeEventListener('pageshow', start);
    prints.revert();
    stop();
  };
}
