import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderer, robe } from '../ascii/renderer';
import { printingPress } from './press';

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
  const bounds = plates.length === 3 ? [0, 0.34, 0.67, 1] : plates.length === 2 ? [0, 0.5, 1] : [0, 1];
  let current = plates.findIndex((p) => p.classList.contains('active'));
  const focused = plates.find((p) => p === document.activeElement);
  if (focused) selected = focused;
  let choice = plates.findIndex((p) => p === selected);
  function sync() {
    if (!plates.length) return press.draw();
    const progress = gsap.utils.clamp(0, 1, -section.getBoundingClientRect().top / section.offsetHeight);
    const index =
      choice >= 0
        ? choice
        : Math.min(
            plates.length - 1,
            bounds.findLastIndex((p) => progress >= p),
          );
    if (index !== current) {
      plates[current]?.classList.remove('active');
      plates[index].classList.add('active');
      current = index;
    }
    // A manual choice has a complete reading pose even outside its scroll slot.
    const local = (progress - bounds[index]) / (bounds[index + 1] - bounds[index]);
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
    press.release();
    plates.forEach((p, i) => {
      p.classList.toggle('active', i === 0);
      p.querySelector('canvas')?.removeAttribute('style');
    });
  };
}

export function stackedArchive() {
  const events = new AbortController();
  watchCovers(events.signal);
  plates.forEach((plate) =>
    ScrollTrigger.create({
      trigger: plate,
      start: 'top 85%',
      once: true,
      onEnter: () => uncover(plate, events.signal),
    }),
  );
  return () => {
    events.abort();
    plates.forEach(stopPreview);
  };
}
