import { gsap } from 'gsap';

export function mechanism() {
  const plate = document.querySelector<SVGSVGElement>('.mechanism');
  if (!plate) return;
  const wheels = plate.querySelectorAll<SVGGElement>('[data-teeth]');
  // Each turn of the dial advances the same number of teeth on both pinions.
  gsap.to(wheels, {
    svgOrigin: '0 0',
    rotation: (i, wheel) => (i === 0 ? 1 : -1) * 180 * 48 / Number(wheel.dataset.teeth),
    ease: 'none',
    scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: .2 },
  });
}
