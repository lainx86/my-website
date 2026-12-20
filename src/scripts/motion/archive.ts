import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderer, robe } from '../ascii/renderer';
import { printingPress } from './press';
import { ease } from './perspective';
import type { bindBook } from '../scene/book';

const plates = Array.from(document.querySelectorAll<HTMLElement>('#projects .project'));
// Keep an explicit choice across layout changes. The scroll slot only
// selects a project until the reader makes a deliberate choice.
let selected: HTMLElement | undefined;
const prints = new WeakMap<HTMLCanvasElement, ReturnType<typeof renderer>>();

async function uncover(project: HTMLElement, signal: AbortSignal) {
  const image = project.querySelector('img');
  if (!image) return;
  const canvas = project.querySelector('canvas');
  if (!canvas) return;
  const context = canvas.getContext('2d');
  if (!context) return;
  try {
    await image.decode();
  } catch {
    return;
  }
  // The selected row, breakpoint or motion preference may have changed during decode.
  if (signal.aborted || getComputedStyle(canvas).visibility === 'hidden') return;
  if (!prints.has(canvas)) {
    canvas.width = 760;
    canvas.height = 570;
    prints.set(canvas, renderer(image, context, 'cover', 6));
  }
  const paint = prints.get(canvas)!;
  gsap.fromTo(
    canvas,
    { display: 'block', opacity: 1 },
    {
      duration: 1.12,
      opacity: 1,
      overwrite: true,
      clearProps: 'all',
      onUpdate() {
        paint(this.progress(), 0);
      },
    },
  );
}

function stopPreview(project: HTMLElement) {
  const canvas = project.querySelector('canvas');
  if (!canvas) return;
  gsap.killTweensOf(canvas);
  canvas.style.removeProperty('display');
}

function delivery(plate: HTMLElement) {
  const route = plate.querySelector<SVGPathElement>('.route')!;
  const packet = plate.querySelector('.packet')!;
  const length = route.getTotalLength();
  const attempt = { t: 0 };
  const path = () => {
    const { x, y } = route.getPointAtLength(length * attempt.t);
    packet.setAttribute('transform', `rotate(-25) translate(${x} ${y})`);
    route.style.strokeDashoffset = String(1 - attempt.t);
  };
  const timeline = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  // A direct #work visit can seek this paused timeline before its later
  // tweens have rendered. Start with the same drawing as on reverse scroll.
  const destination = plate.querySelector('.destination')!;
  const leader = plate.querySelector('.leader')!;
  const table = plate.querySelector('.table')!;
  gsap.set(destination, { opacity: 0 });
  gsap.set(leader, { strokeDashoffset: 1 });
  gsap.set(table, { opacity: 0, y: 35 });
  timeline
    .fromTo(
      plate.querySelector('.relay-atlas'),
      { clipPath: 'circle(39.4%)' },
      { clipPath: 'circle(0%)', duration: 0.14 },
      0,
    )
    .to(attempt, { t: 1, duration: 0.28, repeat: 1, repeatDelay: 0.09, onUpdate: path }, 0.05)
    .to(packet, { opacity: 0, duration: 0.02 }, 0.7)
    .to(destination, { opacity: 1, duration: 0.04 }, 0.32)
    .to(leader, { strokeDashoffset: 0, duration: 0.1 }, 0.7)
    .to(table, { opacity: 1, y: 0, duration: 0.12 }, 0.8);
  path();
  return (p: number) => timeline.time(p, false);
}

function schema(plate: HTMLElement) {
  const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power1.inOut' } });
  const find = (selector: string) => plate.querySelector(selector)!;
  timeline
    .from(find('.schema'), { clipPath: 'inset(100% 0 0 0)', duration: 0.16 }, 0)
    .to(find('.deleted'), { scaleY: 0, svgOrigin: '1117 817', duration: 0.15 }, 0.35)
    .from(find('.cell'), { opacity: 0, duration: 0.08 }, 0.69)
    .from(find('.registration'), { opacity: 0, duration: 0.08 }, 0.82);
  return (p: number) => timeline.progress(p);
}

function portrait(plate: HTMLElement, signal: AbortSignal) {
  const canvas = plate.querySelector('canvas')!;
  const source = plate.querySelector('img')!;
  const ctx = canvas.getContext('2d');
  let draw: ReturnType<typeof robe> | undefined;
  let progress = 0,
    previous = 0;
  const frame = (p: number) => {
    progress = p;
    if (!draw) return;
    const zoom = Math.max(0, 1 - p / 0.31);
    const alpha = gsap.utils.clamp(0, 1, Math.max((0.4 - p) / 0.16, (p - 0.5) / 0.14));
    if (zoom !== previous) draw(38 ** zoom);
    previous = zoom;
    canvas.style.opacity = String(alpha);
  };
  if (ctx) {
    const ready = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        ready.disconnect();
        Promise.all([source.decode(), document.fonts.load('24px "IBM Plex Mono"')])
          .then(() => {
            if (signal.aborted) return;
            draw = robe(source, ctx);
            canvas.style.display = 'block';
            draw(1);
            frame(progress);
          })
          .catch(() => {
            /* Retain the linked cover. */
          });
      },
      { rootMargin: '400px' },
    );
    ready.observe(plate);
    signal.addEventListener('abort', () => ready.disconnect());
  }
  return frame;
}

// A failed request still leaves a printable plate and a working case-study link.
function watchCovers(signal: AbortSignal) {
  for (const plate of plates) {
    const cover = plate.querySelector<HTMLElement>('.cover')!;
    const image = cover.querySelector<HTMLImageElement>('img:first-child');
    const fallback = () => {
      cover.dataset.missing = plate.querySelector('h3')!.textContent!;
    };
    if (!image || (image.complete && !image.naturalWidth)) fallback();
    image?.addEventListener('error', fallback, { signal });
    image?.addEventListener('load', () => delete cover.dataset.missing, { signal });
  }
}

export function archive() {
  const events = new AbortController();
  const { signal } = events;
  watchCovers(signal);
  const press = printingPress();
  const scenes = plates.map((plate) => {
    if (plates.length === 1) return;
    if (plate.querySelector('.route') && plate.querySelector('.relay-atlas')) return delivery(plate);
    if (plate.querySelector('.schema')) return schema(plate);
    if (plate.dataset.study === 'compass-mark' && plate.querySelector('img')) return portrait(plate, signal);
  });
  const section = document.querySelector<HTMLElement>('#projects')!;
  const book = section.querySelector<HTMLElement>('.work-display')!;
  let leaf: ReturnType<typeof bindBook> | undefined;
  if (plates.length > 1) {
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void import('../scene/book')
          .then(({ bindBook }) => {
            if (signal.aborted) return;
            leaf = bindBook(book);
            sync();
          })
          .catch(() => {
            /* The HTML spreads still switch without 3D support. */
          });
      },
      { rootMargin: '1200px' },
    );
    near.observe(section);
    signal.addEventListener('abort', () => near.disconnect());
  }
  let current = plates.findIndex((p) => p.classList.contains('active'));
  const focused = plates.find((p) => p === document.activeElement);
  if (focused) selected = focused;
  let choice = plates.findIndex((p) => p === selected);
  function sync() {
    if (!plates.length) return press.draw();
    const progress = gsap.utils.clamp(0, 1, -section.getBoundingClientRect().top / section.offsetHeight);
    const position = progress * plates.length;
    const index = choice >= 0 ? choice : Math.min(plates.length - 1, Math.floor(position));
    const boundary = Math.round(position);
    const turn =
      choice < 0 && boundary > 0 && boundary < plates.length
        ? ease(position, boundary - 0.16, boundary + 0.16)
        : 0;
    if (turn > 0 && turn < 1) leaf?.draw(plates[boundary - 1], plates[boundary], turn);
    else leaf?.close();
    if (index !== current) {
      plates[current]?.classList.remove('active');
      plates[index].classList.add('active');
      current = index;
      const catalog = plates[index].parentElement!;
      if (catalog.scrollWidth > catalog.clientWidth) {
        const tab = plates[index].getBoundingClientRect();
        const box = catalog.getBoundingClientRect();
        catalog.scrollLeft += tab.left + tab.width / 2 - box.left - box.width / 2;
      }
    }
    // A manual choice has a complete reading pose even outside its scroll slot.
    const local = position - index;
    // Return the live annotations to the printed plate before it lifts.
    const erase =
      choice >= 0
        ? 0
        : Math.max(
            index > 0 ? 1 - ease(local, 0, 0.06) : 0,
            index < plates.length - 1 ? ease(local, 0.77, 0.84) : 0,
          );
    plates[index].style.setProperty('--erase', erase * 100 + '%');
    scenes[index]?.(choice < 0 ? local : 0.55);
    press.draw(plates[index]);
  }
  ScrollTrigger.create({
    trigger: '#experience',
    start: '75% top',
    endTrigger: '#skills',
    end: '23% top',
    onUpdate: sync,
    onRefresh: sync,
  });
  // Keep an explicit choice across reflow and history restoration. Wheel,
  // touch and keyboard travel return control to the scroll position.
  function resume() {
    selected = undefined;
    choice = -1;
  }
  window.addEventListener('wheel', resume, { signal, passive: true });
  window.addEventListener('touchmove', resume, { signal, passive: true });
  window.addEventListener(
    'keydown',
    (e) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) resume();
    },
    { signal },
  );
  plates.forEach((plate, i) => {
    const choose = () => {
      selected = plate;
      choice = i;
      sync();
    };
    plate.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse' && current !== i) choose();
      },
      { signal },
    );
    plate.addEventListener(
      'focus',
      () => {
        const rect = section.getBoundingClientRect();
        if (rect.top > 1 || rect.bottom < innerHeight - 1) section.scrollIntoView({ behavior: 'instant' });
        choose();
      },
      { signal },
    );
    plate.addEventListener(
      'click',
      () => {
        history.replaceState({ ...history.state, study: plate.dataset.study }, '');
      },
      { signal },
    );
  });
  window.addEventListener(
    'pageshow',
    () => {
      const index = plates.findIndex((p) => p.dataset.study === history.state?.study);
      if (index < 0) return;
      selected = plates[index];
      choice = index;
      sync();
    },
    { signal },
  );
  sync();
  return () => {
    events.abort();
    leaf?.dispose();
    press.release();
    plates.forEach((p, i) => {
      p.classList.toggle('active', i === 0);
      p.querySelector('canvas')?.removeAttribute('style');
      p.style.removeProperty('--erase');
    });
  };
}

export function stackedArchive() {
  const events = new AbortController();
  const { signal } = events;
  watchCovers(signal);
  const section = document.querySelector<HTMLElement>('#projects')!;
  const book = section.querySelector<HTMLElement>('.work-display')!;
  const head = document.querySelector<HTMLElement>('.masthead')!;
  let pocket = false;
  let reading = -1;
  function clear() {
    section.classList.remove('pocket');
    plates.forEach((plate) => {
      for (const key of ['transform', 'z-index', 'pointer-events']) plate.style.removeProperty(key);
    });
    reading = -1;
  }
  // Measure the tallest entry before pinning. A short screen or a long
  // description must be able to scroll past the bottom of every page.
  function fit() {
    const available = innerHeight * 0.96 - head.offsetHeight;
    const fits =
      plates.length > 1 &&
      innerWidth < 1000 &&
      book.querySelector('h2')!.offsetHeight + 30 + Math.max(...plates.map((p) => p.offsetHeight)) <=
        available;
    if (pocket === fits) return;
    pocket = fits;
    clear();
    if (pocket) {
      section.classList.add('pocket');
      plates.forEach((plate, i) => (plate.style.zIndex = String(plates.length - i)));
    }
  }
  function turn(progress: number) {
    if (!pocket) return;
    const at = progress * (plates.length - 1);
    const active = Math.round(at);
    plates.forEach((plate, i) => {
      const angle = ease(at - i, 0.27, 0.73);
      plate.style.transform = 'rotateY(' + -102 * angle + 'deg)';
      plate.style.pointerEvents = i === active ? 'auto' : 'none';
    });
    if (reading !== active && section.getBoundingClientRect().top < innerHeight) {
      reading = active;
      void uncover(plates[active], signal);
    }
  }
  fit();
  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    onRefreshInit: fit,
    onEnter: (s) => turn(s.progress),
    onRefresh: (s) => turn(s.progress),
    onUpdate: (s) => turn(s.progress),
  });
  plates.forEach((plate, i) => {
    plate.addEventListener(
      'focus',
      () => {
        if (!pocket) return;
        scrollTo({
          top:
            scrollY +
            section.getBoundingClientRect().top +
            (i * (section.offsetHeight - innerHeight)) / (plates.length - 1),
          behavior: 'instant',
        });
      },
      { signal },
    );
    ScrollTrigger.create({
      trigger: plate,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        if (!pocket) void uncover(plate, signal);
      },
    });
  });
  return () => {
    events.abort();
    clear();
    plates.forEach(stopPreview);
  };
}
