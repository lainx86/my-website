import { ease, mix } from './perspective';

export function printingPress() {
  const proof = document.querySelector<SVGRectElement>('.proof-frame')!;
  const study = document.querySelector<HTMLElement>('.chronicle .dial-study')!;
  const experience = document.querySelector<HTMLElement>('#experience')!;
  const skills = document.querySelector<HTMLElement>('#skills')!;
  const shaft = skills.querySelector<HTMLElement>('.shaft img')!;
  const guides = document.querySelector<SVGSVGElement>('.press-guides')!;
  const stop = guides.querySelector('circle.index')!;
  const spine = guides.querySelector('line.spine')!;
  let active: HTMLElement | undefined;

  function resetFrame() {
    if (!active) return;
    active.querySelector<HTMLElement>('.plate-frame')!.style.removeProperty('transform');
    active.querySelector<HTMLElement>('.cover')!.style.removeProperty('clip-path');
    active.querySelector<HTMLElement>('.plate-frame')!.style.removeProperty('background');
    active.style.removeProperty('--trim');
    active = undefined;
  }

  function release() {
    if (!guides.classList.contains('engaged')) return;
    resetFrame();
    study.style.removeProperty('clip-path');
    guides.classList.remove('engaged');
  }

  function axis(x: number, y: number, end: number) {
    spine.setAttribute('x1', String(x));
    spine.setAttribute('x2', String(x));
    spine.setAttribute('y1', String(y));
    spine.setAttribute('y2', String(end));
  }

  function draw(project?: HTMLElement) {
    const exp = experience.getBoundingClientRect();
    const p = -exp.top / exp.height;
    // Hash navigation can land a fractional pixel before the chapter edge.
    if (p <= 0.75 || exp.bottom <= 1) return release();
    if (active !== project) resetFrame();
    active = project;

    const stone = shaft.getBoundingClientRect();
    const center = stone.left + stone.width / 2;
    const slot = project?.querySelector<HTMLElement>('.plate-slot')?.getBoundingClientRect();
    const frame = project?.querySelector<HTMLElement>('.plate-frame');
    const cover = project?.querySelector<HTMLElement>('.cover');

    guides.classList.add('engaged');

    // Match the real proof rectangle before uncovering the chosen print.
    const base = proof.getBoundingClientRect();
    const open = ease(p, 0.82, 0.993);
    const pageX = mix(base.left, slot?.left ?? center, open);
    const pageY = mix(base.top + base.height / 2, slot ? slot.top + slot.height / 2 : stone.top, open);
    const size = slot ? mix(base.width / slot.width, 1, open) : 1;
    study.style.clipPath = 'inset(' + 100 * ease(p, 0.75, 0.94) + '% 0 0)';
    if (project && frame && slot && cover) {
      frame.style.transform = `translate(${pageX - slot.left}px,${pageY - slot.top - slot.height / 2}px) scale(${size})`;
      frame.style.background = 'transparent';
      cover.style.clipPath = 'inset(0 ' + 100 * (1 - ease(p, 0.76, 0.88)) + '% 0 0)';
      project.style.setProperty('--trim', 100 * (1 - ease(p, 0.97, 1)) + '%');
    }
    stop.setAttribute('cx', String(pageX));
    stop.setAttribute('cy', String(pageY));
    stop.setAttribute('r', String(8 * (1 - open)));
    axis(pageX, pageY, project ? pageY : mix(pageY, stone.top, open));
  }
  return { draw, release };
}
