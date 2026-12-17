import { flutes } from './flutes';
import { ease, mix } from './perspective';

export function printingPress() {
  const proof = document.querySelector<SVGRectElement>('.proof-frame')!;
  const study = document.querySelector<HTMLElement>('.chronicle figure')!;
  const experience = document.querySelector<HTMLElement>('#experience')!;
  const skills = document.querySelector<HTMLElement>('#skills')!;
  const shaft = skills.querySelector<HTMLElement>('.shaft img')!;
  const guides = document.querySelector<SVGSVGElement>('.press-guides')!;
  const stop = guides.querySelector('circle.index')!;
  const lines = guides.querySelector('path.flutes')!;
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
    const h = innerHeight;
    const exp = experience.getBoundingClientRect();
    const p = -exp.top / exp.height;
    const skillsBox = skills.getBoundingClientRect();
    const exit = 1 - skillsBox.top / h;
    // Hash navigation can land a fractional pixel before the chapter edge.
    const entering = p > 0.75 && exp.bottom > 1;
    const departing = exit * h > 1 && exit < 1 + (0.22 * skillsBox.height) / h;
    if (!entering && !departing) return release();
    if (active !== project) resetFrame();
    active = project;

    const stone = shaft.getBoundingClientRect();
    const center = stone.left + stone.width / 2;
    const slot = project?.querySelector<HTMLElement>('.plate-slot')?.getBoundingClientRect();
    const frame = project?.querySelector<HTMLElement>('.plate-frame');
    const cover = project?.querySelector<HTMLElement>('.cover');

    guides.classList.add('engaged');
    if (entering) {
      // Match the real proof rectangle before uncovering the chosen print.
      const base = proof.getBoundingClientRect();
      const open = ease(p,.82,.993);
      const pageX = mix(base.left,slot?.left ?? center,open);
      const pageY = mix(base.top+base.height/2,slot ? slot.top+slot.height/2 : stone.top,open);
      const size = slot ? mix(base.width/slot.width,1,open) : 1;
      study.style.clipPath = 'inset('+100*ease(p,.75,.94)+'% 0 0)';
      if (project && frame && slot && cover) {
        frame.style.transform = `translate(${pageX-slot.left}px,${pageY-slot.top-slot.height/2}px) scale(${size})`;
        frame.style.background = 'transparent';
        cover.style.clipPath = 'inset(0 '+100*(1-ease(p,.76,.88))+'% 0 0)';
        project.style.setProperty('--trim',100*(1-ease(p,.97,1))+'%');
      }
      stop.setAttribute('cx',String(pageX));
      stop.setAttribute('cy',String(pageY));
      stop.setAttribute('r',String(8*(1-open)));
      lines.setAttribute('d','');
      axis(pageX,pageY,project ? pageY : mix(pageY,stone.top,open));
      return;
    }

    study.style.removeProperty('clip-path');
    stop.setAttribute('r', '0');
    // The final viewport of any selection has the same duration here.
    // Carry the two center ticks together while the caption leaves the page.
    const align = ease(exit, 0.09, 0.58);
    const lift = ease(exit, 0.53, 0.94);
    const settle = ease(-skillsBox.top / skillsBox.height, 0.07, 0.22);
    const cx = mix(slot ? slot.left + slot.width / 2 : center, center, align);
    const size = slot ? mix(1, stone.width / slot.width, align) : 1;
    const height = (slot?.height ?? 0) * size;
    const bottom = slot
      ? mix(slot.bottom, h * 0.39, align) - lift * h * 0.48
      : h * 0.46 * (1 - ease(exit, 1, 1.18));
    if (project && frame && slot && cover) {
      frame.style.transform =
        'translate(' +
        (cx - slot.left - (slot.width * size) / 2) +
        'px,' +
        (bottom - height / 2 - slot.top - slot.height / 2) +
        'px) scale(' +
        size +
        ')';
      frame.style.removeProperty('background');
      cover.style.removeProperty('clip-path');
      project.style.setProperty('--trim', 100 * ease(exit, 0, 0.22) + '%');
    }
    const top = bottom - height;
    const extension = slot ? ease(exit, 0.06, 0.62) : 1;
    const start = mix(bottom, stone.top + stone.height * 0.05, settle);
    const end = mix(bottom, stone.top + stone.height * 0.05, extension);
    // Trace the spine between the two frame marks before extending below them.
    const join = ease(exit, 0, 0.12);
    axis(cx, mix(top, stone.top, settle), mix(mix(top, bottom, join), stone.top + stone.height, extension));
    let grooves = '';
    for (const edge of flutes) {
      const offset = (edge - 240) / 480;
      const from = cx + offset * mix(slot?.width ?? stone.width, stone.width, align);
      const to = center + offset * stone.width;
      grooves += `M${from} ${start}L${mix(from, to, extension)} ${end}`;
    }
    lines.setAttribute('d', grooves);
  }
  return { draw, release };
}
