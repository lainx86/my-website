import Lenis from 'lenis';

type Driver = (lenis: Lenis) => () => void;

export function smoothScroll(drive?: Driver) {
  const enabled = matchMedia('(prefers-reduced-motion: no-preference) and (any-pointer: fine)');
  let dispose: (() => void) | undefined;

  function sync() {
    dispose?.();
    if (!enabled.matches) return;

    const lenis = new Lenis({ autoRaf: !drive, lerp: .16, syncTouch: false });
    const detach = drive?.(lenis);

    // Yield any remaining wheel momentum before native navigation or focus moves.
    const interrupt = () => {
      if (lenis.isSmooth) lenis.reset();
    };
    const listeners = new AbortController();
    for (const event of ['keydown', 'pointerdown', 'click', 'popstate', 'hashchange']) {
      window.addEventListener(event, interrupt, { signal: listeners.signal });
    }

    dispose = () => {
      listeners.abort();
      detach?.();
      lenis.destroy();
      dispose = undefined;
    };
  }

  enabled.addEventListener('change', sync);
  window.addEventListener('pagehide', () => dispose?.());
  window.addEventListener('pageshow', event => {
    if (event.persisted) sync();
  });
  sync();
}
