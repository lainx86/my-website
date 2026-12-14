import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderer } from '../ascii/renderer';

const plates = Array.from(document.querySelectorAll<HTMLElement>('.project'));
const prints = new WeakMap<HTMLCanvasElement, ReturnType<typeof renderer>>();

async function uncover(project: HTMLElement) {
  const image = project.querySelector('img')!;
  const canvas = project.querySelector('canvas')!;
  const context = canvas.getContext('2d');
  if (!context) return;
  try { await image.decode(); } catch { return; }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches ||
      document.querySelector('.ascii-toggle[aria-pressed="true"]')) return;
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

export function archive() {
  if (!plates.length) return;
  const events = new AbortController();
  let current = 0;
  let scrollIndex = -1;
  function select(index: number) {
    if (index === current) return;
    const previous = plates[current].querySelector('canvas')!;
    gsap.killTweensOf(previous);
    previous.style.removeProperty('display');
    plates[current].classList.remove('active');
    plates[index].classList.add('active');
    current = index;
    uncover(plates[index]);
  }
  plates.forEach((plate,i) => {
    plate.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') select(i);
    }, {signal: events.signal});
    plate.addEventListener('focus', () => select(i), {signal: events.signal});
  });
  ScrollTrigger.create({
    trigger: '#work',
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: ({progress}) => {
      const next = Math.min(plates.length - 1, Math.floor(progress * plates.length));
      if (scrollIndex === next) return;
      scrollIndex = next;
      select(next);
    },
  });
  const enter = ScrollTrigger.create({
    trigger: '#work', start: 'top 80%', once: true,
    onEnter: () => uncover(plates[current]),
  });
  return () => {
    events.abort();
    enter.kill();
    plates.forEach((p,i) => p.classList.toggle('active', i === 0));
  };
}

export function stackedArchive() {
  plates.forEach(plate => ScrollTrigger.create({
    trigger: plate, start: 'top 85%', once: true, onEnter: () => uncover(plate),
  }));
}
