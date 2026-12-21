import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { printingPress } from './press';
import { ease } from './perspective';
import type { bindBook } from '../scene/book';

const plates = Array.from(document.querySelectorAll<HTMLElement>('#projects .project'));
// Keep an explicit choice across layout changes. The scroll slot only
// selects a project until the reader makes a deliberate choice.
let selected: HTMLElement | undefined;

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
    // Measure only the pinned distance. Each turn and its pauses span 140 svh,
    // with 40 svh on either side of the turn midpoint.
    const travel = Math.max(1, section.offsetHeight - innerHeight);
    const progress = gsap.utils.clamp(0, 1, -section.getBoundingClientRect().top / travel);
    const position = progress * (plates.length - 1) + 0.5;
    const index = choice >= 0 ? choice : Math.min(plates.length - 1, Math.floor(position));
    const boundary = Math.round(position);
    const turn =
      choice < 0 && boundary > 0 && boundary < plates.length
        ? ease(position, boundary - 40 / 140, boundary + 40 / 140)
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
  function clear() {
    section.classList.remove('pocket');
    plates.forEach((plate) => {
      for (const key of ['transform', 'z-index', 'pointer-events']) plate.style.removeProperty(key);
    });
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
      const angle = ease(at - i, 0.21, 0.79);
      plate.style.transform = 'rotateY(' + -102 * angle + 'deg)';
      plate.style.pointerEvents = i === active ? 'auto' : 'none';
    });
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
  });
  return () => {
    events.abort();
    clear();
  };
}
