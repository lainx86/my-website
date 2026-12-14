import { gsap } from 'gsap';

export function introduce() {
  const root = document.documentElement;
  if (!root.classList.contains('calibrating')) return;
  root.classList.remove('calibrating');
  const reduce = matchMedia('(prefers-reduced-motion:reduce)');
  if (scrollY > 8 || reduce.matches) return;

  const intro = gsap.timeline({
    defaults: { ease: 'power3.out' },
    onComplete: () => {
      window.removeEventListener('scroll', finish);
      reduce.removeEventListener('change', finish);
      root.classList.remove('introducing');
    }
  });
  function finish() { intro.progress(1); }
  window.addEventListener('scroll', finish, { once: true });
  reduce.addEventListener('change', finish, { once: true });
  root.classList.add('introducing');
  intro
    .from('.needle', { scale: 0, transformOrigin: 'center', duration: .22 }, 0)
    .from('.axes', { scaleX: 0, transformOrigin: '50% 50%', duration: .68 }, 0)
    .from('.measure, .arc', { strokeDasharray: 1, strokeDashoffset: 1, duration: 1.04, ease: 'power2.inOut' }, .04)
    .from('.dial > :not(.measure, .arc), .pins > :not(.lapis)', { opacity: 0, duration: .48 }, .35)
    .from('.tableau', { yPercent:6, duration: 1.14, ease: 'power2.out' }, .09)
    .from('.bearer', { xPercent:-24, duration:.94 }, .06)
    .from('.pupil', { xPercent:18, duration:1.15 }, .13)
    .from('#name span span, #name em', { yPercent: 129, duration: .88, stagger: .105 }, .02)
    .from('.hero figcaption', { clipPath: 'inset(0 100% 0 0)', duration: .7, clearProps: 'clipPath' }, .75);
  if (window.innerWidth <= 760) intro.timeScale(1.6);
  try { sessionStorage.setItem('calibrated', '1'); } catch { /* Storage is optional. */ }
}

export function illustrate() {
  const exit = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '#home', start: 'top top', end: '65% top', scrub: .2 },
  });
  exit.to('.dial', { rotation: 110, transformOrigin:'50% 50%' }, 0)
    .to('.axes', { scaleX:.63, transformOrigin:'50% 50%' }, 0)
    .to('.instrument', { yPercent:20 }, 0)
    .to('.tableau', {opacity:0,duration:.18},.32)
    .to('.hero figcaption', {opacity:0,duration:.1},0)
    .to('.muse', { scale:1.1, yPercent:-3 }, 0)
    .to('.bearer', { xPercent:-26, yPercent:53 }, 0)
    .to('.pupil', { xPercent:18, yPercent:17, scale:1.15 }, 0);

  const hands = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hands', start: 'top 95%', end: 'center 56%', scrub: .25 },
  });
  const reach = gsap.timeline({
    defaults: { ease:'none' },
    scrollTrigger: {trigger:'.hands', start:'top bottom',end:'bottom top', scrub:.2}
  });
  reach.fromTo('.hands .print', {xPercent:i=>i ? 36 : -36},{xPercent:0,duration:.42},0)
    .to('.hands .print', {xPercent:i=>i ? 24 : -24,duration:.4},.6);
  hands.from('.focus-ring', {scale: 6.4, transformOrigin:'50% 50%', duration:.86}, 0)
    .from('.callouts path', {strokeDasharray:1, strokeDashoffset:1, stagger:.1, duration:.5},.19)
    .fromTo('.note', {clipPath:'inset(0 100% 0 0)'}, {clipPath:'inset(0 0% 0 0)', duration:.36, stagger:.09}, .45);
  gsap.from('#work > .rule', { scaleX: 0, transformOrigin: 'left', ease: 'none',
    scrollTrigger: { trigger: '#work', start: 'top bottom', end: 'top 30%', scrub: true }});

  gsap.from('.margin-axis', {scaleY:0, transformOrigin: 'top center', duration:.9,
    scrollTrigger:{trigger:'.marginalia', start:'top 82%', once:true}});
  const marker = document.querySelector<HTMLElement>('.manicule')!;
  const point = gsap.quickTo(marker, 'y', {duration: .48, ease: 'power3.out'});
  const events = new AbortController();
  document.querySelectorAll<HTMLElement>('.article-link').forEach(link => {
    const follow = () => {
      if (window.innerWidth > 900) point(link.offsetTop + link.offsetHeight/2 - marker.offsetTop);
    };
    link.addEventListener('focus', follow, { signal: events.signal });
    link.addEventListener('pointerenter', follow, { signal: events.signal });
  });
  window.addEventListener('resize', () => point(0), { signal: events.signal });
  return () => events.abort();
}
