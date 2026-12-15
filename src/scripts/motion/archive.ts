import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderer } from '../ascii/renderer';

const plates = Array.from(document.querySelectorAll<HTMLElement>('#projects .project'));
const prints = new WeakMap<HTMLCanvasElement, ReturnType<typeof renderer>>();

async function uncover(project: HTMLElement, signal: AbortSignal) {
  const image = project.querySelector('img')!;
  const canvas = project.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return;
  try { await image.decode(); } catch { return; }
  // The selected row, breakpoint or motion preference may have changed during decode.
  if (signal.aborted || getComputedStyle(canvas).visibility === 'hidden') return;
  if (!prints.has(canvas)) {
    canvas.width = 760;
    canvas.height = 570;
    prints.set(canvas, renderer(image, context, 'cover', 6));
  }
  const paint = prints.get(canvas)!;
  gsap.fromTo(canvas, { display: 'block', opacity: 1 }, {
    duration: 1.12, opacity: 1, overwrite: true, clearProps: 'all',
    onUpdate() { paint(this.progress(), 0); }
  });
}

function stopPreview(project: HTMLElement) {
  const canvas = project.querySelector('canvas')!;
  gsap.killTweensOf(canvas);
  canvas.style.removeProperty('display');
}

export function archive() {
  if (!plates.length) return;
  const events = new AbortController();
  let current = 0;
  let scrollIndex = -1;
  function select(index: number) {
    if (index === current) return;
    stopPreview(plates[current]);
    plates[current].classList.remove('active');
    plates[index].classList.add('active');
    current = index;
    uncover(plates[index], events.signal);
  }
  plates.forEach((plate,i) => {
    plate.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') select(i);
    }, {signal: events.signal});
    plate.addEventListener('focus', () => select(i), {signal: events.signal});
  });
  if (plates.length > 1) ScrollTrigger.create({
    trigger: '#projects',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: ({progress}) => {
      const next = Math.min(plates.length - 1, Math.floor(progress * plates.length));
      if (scrollIndex === next) return;
      scrollIndex = next;
      select(next);
    },
  });
  ScrollTrigger.create({
    trigger: '#projects', start: 'top 80%', once: true,
    onEnter: () => uncover(plates[current], events.signal),
  });
  return () => {
    events.abort();
    stopPreview(plates[current]);
    plates.forEach((p,i) => p.classList.toggle('active', i === 0));
  };
}

export function stackedArchive() {
  const events = new AbortController();
  plates.forEach(plate => ScrollTrigger.create({
    trigger: plate, start: 'top 85%', once: true, onEnter: () => uncover(plate, events.signal),
  }));
  return () => {
    events.abort();
    plates.forEach(stopPreview);
  };
}
