import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ease, journalPrint, mix } from './perspective';
import { poses, type PrintView } from '../scene/registration';
import { quill } from './quill';
import type { createHall } from '../scene/raphael';

function printedClosing() {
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
    scrollTrigger:{trigger:'#contact', start:'top 73%', end:'top top', scrub:true, invalidateOnRefresh:true},
  });
  gsap.timeline({scrollTrigger:{trigger:'#contact',start:'top 69%',end:'top top',scrub:true}})
    .from('#contact-title > span', {clipPath:'inset(0 100% 0 0)', duration:.45, ease:'none'},0)
    .from('#contact .seal .portrait', {scale:.6, opacity:0, duration:.48},.28)
    .from('#growth path', {strokeDasharray:1,strokeDashoffset:1,duration:.5, ease:'none'},.5);
}

export function closeFolio() {
  const journal = document.querySelector<HTMLElement>('#journal')!;
  const section = document.querySelector<HTMLElement>('#interlude')!;
  const stage = section.querySelector<HTMLElement>('.hall')!;
  const print = journalPrint(journal);
  const caption = section.querySelector('figcaption')!;
  const contact = document.querySelector<HTMLElement>('#contact')!;
  const pause = document.querySelector<HTMLButtonElement>('.ascii-toggle')!;
  const pen = quill(contact,pause);
  const page = contact.querySelector<HTMLElement>('.contact-page')!;
  const title = contact.querySelector<HTMLElement>('h2')!;
  const opening = title.querySelector('span')!;
  const period = contact.querySelector<HTMLElement>('.ink-drop')!;
  const point = contact.querySelector<HTMLElement>('.sight')!;
  const branch = contact.querySelector<SVGPathElement>('#growth path')!;
  const head = document.querySelector<HTMLElement>('.masthead')!;
  const room = ScrollTrigger.create({trigger:section,start:'top top',end:'bottom top'});
  const finish = ScrollTrigger.create({trigger:contact,start:'top top',end:() => '+=' + (contact.offsetHeight-page.offsetHeight)});
  let fallback = gsap.context(printedClosing);
  let hall:Awaited<ReturnType<typeof createHall>> | undefined;
  let pending:AbortController | undefined;
  let last = -1;
  let saved:number | undefined;
  let width = 0, height = 0;
  let viewport = '';
  let lastView = -1;
  let sheetWidth = 0, sheetHeight = 0, masthead = 0;
  let endX = 0, endY = 0, diameter = 0;
  let firstPart = 0;
  const portrait = matchMedia('(max-aspect-ratio:3/4)');
  let pose:number | undefined;
  const dimensions = () => stage.clientWidth + 'x' + section.clientHeight;
  const resize = new ResizeObserver(measure);

  function measure() {
    if (!hall) return;
    const changed = viewport !== dimensions();
    viewport = dimensions();
    if (changed && pose !== undefined) {
      const top = pose < 1 ? section.offsetTop + pose*section.offsetHeight
        : contact.offsetTop + (pose-1)*(contact.offsetHeight-page.offsetHeight);
      scrollTo({top,behavior:'instant'});
      ScrollTrigger.refresh();
    }
    const ratio = Math.min(devicePixelRatio,1.5,1440/Math.max(stage.clientWidth,innerHeight));
    width = Math.round(stage.clientWidth*ratio);
    height = Math.round((section.clientHeight/6-head.offsetHeight)*ratio);
    // Measure the title and punctuation after font layout.
    // Remove the heading's current translation when remeasuring on resize.
    const dot = period.getBoundingClientRect();
    const sheet = page.getBoundingClientRect();
    const offset = parseFloat(contact.style.getPropertyValue('--offset')) || 0;
    sheetWidth = stage.clientWidth;
    masthead = head.offsetHeight;
    sheetHeight = section.clientHeight/6-masthead;
    endX = dot.left + dot.width/2;
    endY = dot.top - sheet.top - offset + dot.height/2;
    diameter = dot.width;
    const titleBox = title.getBoundingClientRect();
    const intro = opening.getBoundingClientRect();
    const wrap = sheetWidth<=760;
    firstPart = wrap ? .5 : intro.width/titleBox.width;
    pen.register(sheetWidth,sheetHeight,ratio,titleBox.left,intro.right,endX,endY-masthead,wrap,hall.drawing);
    last = lastView = -1;
    render();
  }

  function draw(p:number, detail?:PrintView) {
    if (!hall || !width || !height) return;
    const canvas = hall.canvas;
    if (canvas.parentElement !== stage) {
      stage.append(canvas);
      lastView = -1;
    }
    const viewProgress = p < poses.retreat && !detail ? poses.retreat
      : p >= poses.room && p <= poses.advance ? poses.room
      : p >= poses.pair && p <= poses.release ? poses.pair : Math.min(p,poses.closed);
    if (detail || viewProgress !== lastView) {
      hall.draw(viewProgress,width,height,detail);
      lastView = viewProgress;
    }
    // In tall views use the space under the full fresco for its caption.
    const full = portrait.matches && p > .3 && p < .6;
    stage.classList.toggle('full',full);
    const hide = full ? 1-ease(p,.385,.418)+ease(p,.48,.509)
      : scrollY < room.start && sheetWidth >= 1000 && innerHeight >= 680
        ? 1-ease(scrollY-room.start,-sheetHeight*.18,0) : ease(p,.002,.038);
    caption.style.clipPath = 'inset(0 0 '+100*hide+'% 0)';
  }

  function entrance(p:number) {
    const distance = scrollY-room.start;
    const detail = print.draw(distance,p,sheetWidth,sheetHeight,masthead,true);
    section.classList.toggle('illustrating',!!detail && distance<-.5);
    return detail;
  }

  // A slow scan must not turn the small print into a different composition.
  // Keep the paper model in place until the first GPU frame can replace it.
  function preview() {
    if (hall || document.hidden || last===scrollY) return;
    last=scrollY;
    const distance=scrollY-room.start;
    const visible=distance > -innerHeight && distance < innerHeight*.55 && location.hash!=='#interlude';
    section.classList.toggle('awaiting-scan',visible);
    if (visible) {
      print.draw(distance,Math.max(0,distance)/(innerHeight*6),document.documentElement.clientWidth,
        innerHeight-head.offsetHeight,head.offsetHeight,false);
    } else print.clear();
  }

  function endPreview() {
    gsap.ticker.remove(preview);
    section.classList.remove('awaiting-scan');
    print.clear();
    stage.classList.remove('full','spent');
    section.classList.remove('illustrating');
    pen.clear();
  }

  function invitation(p:number,q:number) {
    const complete = q >= .54;
    const reveal = ease(q,.54,.79);
    const style = contact.style;
    // Preserve the two phrase timings on the existing HTML.
    const first = ease(p+q*.25,.962,1.025);
    const second = ease(q,.1,.54);
    const written = firstPart*first + (1-firstPart)*second;
    const position = pen.draw(p,second);
    style.setProperty('--offset',Math.min(0,scrollY-room.end)+'px');
    style.setProperty('--unwritten',100*(1-written)+'%');
    style.setProperty('--period',complete ? 'visible' : 'hidden');
    style.setProperty('--return',String(reveal));
    contact.classList.toggle('waiting',reveal === 0);
    branch.style.strokeDasharray = '1';
    branch.style.strokeDashoffset = String(1-ease(q,.54,.88));
    point.hidden = !position || complete;
    if (!position || complete) return;
    const scale = ease(p,.86,.923)*diameter/9;
    point.style.transform = `translate(${position[0]}px,${position[1]+masthead}px) scale(${scale})`;
  }

  function render() {
    if (!hall || document.hidden || last === scrollY || viewport !== dimensions()) return;
    if (last >= 0 && Math.max(last,scrollY) < room.start-innerHeight) {
      last = scrollY;
      return;
    }
    // A native scroll event can arrive after this ticker callback. Sample
    // both chapters from the same offset, using ScrollTrigger's measured ends.
    const p = gsap.utils.clamp(0,1,(scrollY-room.start)/(room.end-room.start));
    const q = gsap.utils.clamp(0,1,(scrollY-finish.start)/(finish.end-finish.start));
    pose = scrollY < room.start-1 ? undefined : p + q;
    try {
      // A hash jump can skip the entire crossing in either direction.
      const detail = p < poses.detail || last < room.start+poses.detail*(room.end-room.start)
        ? entrance(p) : undefined;
      stage.classList.toggle('spent',p>=poses.closed || (scrollY<room.start && !detail));
      if (p < poses.closed && (scrollY>=room.start || detail)) draw(p,detail);
      document.documentElement.classList.toggle('in-hall',p>=poses.detail && p<.79 && !(portrait.matches && p>.34 && p<.57));
      if (p >= .79 || last < 0 || last >= room.start + section.offsetHeight*.79) invitation(p,q);
      last = scrollY;
    } catch (error) {
      console.warn('Hall unavailable. Restoring the study.',error);
      stop();
      fallback = gsap.context(printedClosing);
    }
  }

  function refreshInk() {
    if (!hall || scrollY < room.start || scrollY >= room.end) return;
    const p = (scrollY-room.start)/(room.end-room.start);
    if (p>.79 && p<.962) invitation(p,0);
  }

  function read() {
    // A keyboard jump can precede the hall import and its extra travel.
    if (scrollY < (hall ? mix(finish.start,finish.end,.8) : contact.offsetTop-innerHeight)) {
      contact.scrollIntoView({behavior:'instant'});
    }
  }

  function stop() {
    observer.disconnect();
    resize.disconnect();
    pending?.abort();
    pending = undefined;
    gsap.ticker.remove(render);
    endPreview();
    if (!hall) return;
    const reading = scrollY >= contact.offsetTop;
    const inside = scrollY >= section.offsetTop;
    if (hall.canvas.parentElement === stage) hall.canvas.remove();
    pen.release();
    hall.dispose();
    hall = undefined;
    pose = undefined;
    section.classList.remove('travel');
    contact.classList.remove('travel','waiting');
    document.documentElement.classList.remove('in-hall');
    point.hidden = true;
    caption.style.removeProperty('clip-path');
    branch.removeAttribute('style');
    for (const property of ['--offset','--unwritten','--period','--return']) contact.style.removeProperty(property);
    queueMicrotask(() => {
      if (inside) (reading ? contact : section).scrollIntoView({behavior:'instant'});
      ScrollTrigger.refresh();
    });
  }

  async function prepare() {
    const controller = pending = new AbortController();
    const image = new Image();
    last=-1;
    gsap.ticker.add(preview);
    // A compact buffer can use a lighter derivative of the same scan.
    const longest = Math.max(innerWidth,innerHeight)*Math.min(devicePixelRatio,1.5);
    image.src = longest <= 960 ? stage.dataset.compact! : stage.dataset.hall!;
    const stairs = new Image();
    stairs.src = stage.dataset.stairs!;
    try {
      const [{createHall}, stone] = await Promise.all([
        import('../scene/raphael'), stairs.decode().then(()=>stairs,()=>undefined),
        image.decode(), document.fonts.ready,
      ]);
      if (controller.signal.aborted) return;
      const ready = await createHall(image, () => {
        if (controller.signal.aborted) return;
        stop();
        fallback = gsap.context(printedClosing);
      }, stone);
      if (controller.signal.aborted || section.getBoundingClientRect().top > innerHeight*3) {
        ready.dispose();
        if (controller === pending) {
          endPreview();
          pending = undefined;
        }
        return;
      }
      const atContact = contact.contains(document.activeElement) || scrollY >= contact.offsetTop-innerHeight*.35;
      const atHall = scrollY >= section.offsetTop-1;
      const offset = scrollY-section.offsetTop;
      hall = ready;
      ready.draw(0,320,224);
      endPreview();
      fallback.revert();
      section.classList.add('travel');
      contact.classList.add('travel');
      if (saved !== undefined) window.scrollTo({top:section.offsetTop+saved,behavior:'instant'});
      else if (atContact) contact.scrollIntoView({behavior:'instant'});
      else if (atHall && location.hash === '#interlude') section.scrollIntoView({behavior:'instant'});
      else if (atHall) scrollTo({top:section.offsetTop+offset,behavior:'instant'});
      saved = undefined;
      ScrollTrigger.refresh();
      measure();
      if (controller.signal.aborted) return;
      resize.observe(section);
      resize.observe(page);
      resize.observe(period);
      resize.observe(contact);
      gsap.ticker.add(render);
    } catch (error) {
      if (controller.signal.aborted) return;
      console.warn('Hall unavailable. Keeping the printed study.',error);
      stop();
    }
  }

  const observer = new IntersectionObserver(entries => {
    if (!pending && entries.some(entry => entry.isIntersecting)) void prepare();
  }, {rootMargin:'-2px 0px 0px'});
  function start() {
    if (saved !== undefined && !pending) void prepare();
    observer.observe(journal);
    observer.observe(section);
  }
  function hide(event:PageTransitionEvent) {
    if (event.persisted && hall && scrollY >= section.offsetTop) saved = scrollY-section.offsetTop;
    stop();
  }
  pause.addEventListener('click',refreshInk);
  contact.addEventListener('focusin',read);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',start);
  if (document.readyState === 'complete') start();
  return () => {
    pause.removeEventListener('click',refreshInk);
    contact.removeEventListener('focusin',read);
    window.removeEventListener('pagehide',hide);
    window.removeEventListener('pageshow',start);
    fallback.revert();
    stop();
    pen.dispose();
  };
}
