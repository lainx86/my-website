import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { renderer } from './renderer';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const pause = document.querySelector<HTMLButtonElement>('.ascii-toggle')!;
const moving = () => !reduced.matches && pause.getAttribute('aria-pressed') !== 'true';

export function registerPrints() {
  pause.hidden = false;
  pause.addEventListener('click', () => {
    const paused = pause.getAttribute('aria-pressed') === 'true';
    pause.setAttribute('aria-pressed', String(!paused));
    pause.title = paused ? 'Pause ASCII animation' : 'Resume ASCII animation';
  });
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      prepare(target as HTMLElement).catch(() => { /* Keep the printed image. */ });
    }
  }, { rootMargin: '350px' });
  document.querySelectorAll<HTMLElement>('[data-print]').forEach(el => {
    if (!el.closest('.tableau')) observer.observe(el);
  });
  const opening = document.querySelectorAll<HTMLElement>('.tableau [data-print]');
  return Promise.all(Array.from(opening, prepare));
}

async function prepare(element: HTMLElement) {
  const source = element.querySelector('img')!;
  const canvas = element.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  await Promise.all([document.fonts.load('14px "IBM Plex Mono"'), source.decode()]);
  const mode = element.dataset.print!;
  const hero = mode === 'hero';
  const tableau = !!element.closest('.tableau');
  const closing = element.closest('#interlude');
  const about = element.closest<HTMLElement>('#about');
  const stage = () => about?.classList.contains('journey') || mode === 'hand' ? still : trigger.progress;
  const instrument = element.closest<HTMLElement>('.instrument');
  const fadeTarget = tableau ? element.parentElement! : element;
  const still = tableau ? 0 : .53;
  const trigger = ScrollTrigger.create({
    trigger: tableau ? '#home' : mode === 'column' ? '#skills' : element.parentElement!,
    start: tableau ? 'top top' : 'top bottom',
    end: tableau ? () => '+=' + innerHeight * .7 : 'bottom top',
  });
  const layer = element.parentElement!.classList;
  const level = layer.contains('capital') ? 0 : layer.contains('foot') ? 2 : 1;
  const lens = hero ? loupe(ctx, element) : null;
  let draw: ReturnType<typeof renderer>;
  let visible = false, frame = 0, last = 0, time = 0;
  let progress = stage();
  let opening = tableau && document.documentElement.classList.contains('calibrating') ? 1 : 0;

  function render(now: number) {
    frame = requestAnimationFrame(render);
    const dt = Math.min(80, now - last);
    const delta = stage() - progress;
    if (Math.abs(delta) < .0001 && !opening && !lens?.active() && dt < 48) return;
    time += dt / 1000;
    last = now;
    progress += delta * (1 - Math.exp(-dt / 78));
    opening = Math.max(0, opening - dt / 1250);
    // A fully faded plate can still intersect the viewport.
    if (closing?.classList.contains('travel')) return;
    if (fadeTarget.style.opacity === '0' || instrument?.style.getPropertyValue('--cutouts') === '0') return;
    const scan = mode === 'column' ? 3 * (.595 - progress) / .19 - level : 0;
    // The book hands over a complete column. Keep the print assembled
    // until the caliper reaches it, then retain the existing exit scatter.
    draw(mode === 'column' ? Math.max(.39,progress) : progress, time, opening, scan);
    lens?.draw();
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!moving()) {
      opening = 0;
      progress = still;
      lens?.reset();
      draw(still, 0);
    } else if (visible && !document.hidden) {
      last = performance.now();
      progress = stage();
      // Refresh the paused frame once, even if the painting now covers it.
      if (tableau) draw(progress, time, opening);
      frame = requestAnimationFrame(render);
    }
  }
  function resize(force = false) {
    const width = element.clientWidth;
    if (!width || !element.clientHeight || !source.complete) return;
    const dpr = Math.min(devicePixelRatio, width < 440 ? 1.25 : 1.5, 1440 / width);
    const pixels = Math.round(width * dpr);
    if (!force && pixels === canvas.width && element.classList.contains('ready')) return;
    canvas.width = pixels;
    canvas.height = Math.round(element.clientHeight * dpr);
    draw = renderer(source, ctx!, mode, dpr * (mode === 'column' || mode === 'hand' ? 3.8 : width < 440 ? 4.4 : 5.6));
    if (moving()) draw(stage(), time, opening);
    else draw(still, 0);
    element.classList.add('ready');
  }
  // A srcset change can finish after ResizeObserver, without a second layout change.
  source.addEventListener('load', () => resize(true));
  resize();
  new ResizeObserver(() => resize()).observe(element);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(element);
  pause.addEventListener('click', sync);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
}

function loupe(ctx: CanvasRenderingContext2D, hero: HTMLElement) {
  const layers = hero.parentElement!.querySelectorAll<HTMLImageElement>('img');
  const canvas = ctx.canvas;
  let x = 0, y = 0, tx = 0, ty = 0, radius = 0, target = 0;
  let detail: HTMLCanvasElement;
  const compose = () => {
    detail = document.createElement('canvas');
    detail.width = detail.height = 1424;
    const plate = detail.getContext('2d')!;
    const zoom = detail.width / hero.clientWidth;
    for (const layer of layers) {
      if (!layer.naturalWidth) continue;
      const rect = layer.parentElement!;
      plate.drawImage(layer, rect.offsetLeft * zoom, rect.offsetTop * zoom,
        rect.offsetWidth * zoom, rect.offsetHeight * zoom);
    }
  };
  canvas.addEventListener('pointermove', e => {
    if (!moving() || e.pointerType === 'touch') return;
    const scale = canvas.width / canvas.clientWidth;
    tx = e.offsetX * scale;
    ty = e.offsetY * scale;
    if (!detail) compose();
    if (!radius) { x = tx; y = ty; }
    target = Math.min(96 * scale, canvas.width * .18);
  });
  function close() { target = 0; }
  canvas.addEventListener('pointerleave', close);
  window.addEventListener('scroll', close, { passive: true });
  return {
    active: () => target !== 0 || radius > .4,
    reset() { target = radius = 0; },
    draw() {
      x += (tx - x) * .22;
      y += (ty - y) * .22;
      radius += (target - radius) * .19;
      if (radius < .4) { radius = 0; return; }
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = '#263f83';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.clip();
      ctx.fillStyle = '#faf9f4';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(detail, -x * .7, -y * .7, canvas.width * 1.7, canvas.height * 1.7);
      ctx.restore();
    }
  };
}
