import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { passage } from '../scene/binding';

// The run starts after the last readable spread. Its length is independent
// of the number of case studies, including the single-entry layout.
export function binding() {
  const section = document.querySelector<HTMLElement>('#projects')!;
  if (!section.querySelector('.project')) return;
  const cut = document.querySelector<HTMLElement>('.binding-cut')!;
  const stage = document.querySelector<HTMLElement>('.skill-stage')!;
  const toggle = document.querySelector<HTMLButtonElement>('.ascii-toggle')!;
  const parts = Array.from(stage.querySelectorAll<HTMLImageElement>('.print img'));
  let render: ReturnType<typeof passage> | undefined;
  let dead = false;
  function release() {
    section.classList.remove('departing');
    stage.style.removeProperty('transform');
    render?.clear();
  }
  function sync() {
    if (!render || !cut.offsetHeight) return release();
    const rect = cut.getBoundingClientRect();
    const p = (innerHeight - rect.top) / (rect.height + innerHeight);
    if (p <= 0 || p >= 1) return release();
    section.classList.add('departing');
    // Place the real engraving under the assembled letters before the
    // canvas opens onto it. At the end the offset naturally returns to 0.
    if (p > 0.72) stage.style.transform = 'translateY(' + -rect.bottom + 'px)';
    else stage.style.removeProperty('transform');
    render.draw(p, toggle.getAttribute('aria-pressed') === 'true');
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || !cut.offsetHeight) return;
      observer.disconnect();
      for (const img of parts) img.loading = 'eager';
      void import('../scene/binding')
        .then(({ passage }) => {
          if (dead) return;
          render = passage(section, cut, parts);
          sync();
        })
        .catch(() => {
          if (dead) return;
          release();
          cut.hidden = true;
          ScrollTrigger.refresh();
        });
    },
    { rootMargin: '1800px' },
  );
  observer.observe(cut);
  ScrollTrigger.create({
    trigger: cut,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: sync,
    onRefresh: sync,
  });
  toggle.addEventListener('click', sync);
  for (const img of parts) img.addEventListener('load', sync);
  return () => {
    dead = true;
    release();
    observer.disconnect();
    render?.dispose();
    toggle.removeEventListener('click', sync);
    for (const img of parts) img.removeEventListener('load', sync);
    cut.hidden = false;
  };
}
