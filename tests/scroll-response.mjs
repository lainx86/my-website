// Run alone against a production preview. Output is JSON, one entry per trial.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const base = process.env.BASE_URL || 'http://127.0.0.1:4321';
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] });
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'gpu', { value: undefined });
    window.samples = [];
    for (const type of ['wheel', 'scroll', 'keydown', 'pointerdown']) {
      window.addEventListener(
        type,
        (e) => {
          window.samples.push([type, performance.now(), scrollY, e.deltaY ?? 0]);
        },
        { capture: true, passive: true },
      );
    }
  });
  await page.goto(base + '/#home');
  await page.waitForSelector('html.lenis .aperture canvas[data-backend="webgl2"]');
  await page.mouse.move(900, 440);
  const results = [];
  async function seek(selector, progress) {
    await page.locator(selector).evaluate((el, p) => {
      const extra = el.matches('.binding-cut') ? innerHeight : 0;
      scrollTo({ top: el.offsetTop - extra + (el.offsetHeight + extra) * p, behavior: 'instant' });
    }, progress);
    await page.waitForTimeout(350);
  }
  async function trial(name, input) {
    await page.evaluate(() => {
      window.samples.length = 0;
    });
    await input();
    await page.waitForFunction(
      () =>
        window.samples.some((e) => e[0] === 'wheel') &&
        !document.documentElement.classList.contains('lenis-smooth'),
    );
    await page.waitForTimeout(200);
    const samples = await page.evaluate(() => window.samples);
    const wheels = samples.filter((e) => e[0] === 'wheel');
    const [, start, y] = wheels[0];
    const [, last, atLast] = wheels.at(-1);
    const moves = samples.filter((e) => e[0] === 'scroll' && e[1] >= start);
    const net = wheels.reduce((n, e) => n + e[3], 0);
    const end = await page.evaluate(() => scrollY);
    const elapsed = (e) => (e ? Math.round(e[1] - start) : null);
    const row = {
      name,
      wheels: wheels.length,
      inputPx: net,
      distancePx: end - y,
      firstMs: elapsed(moves.find((e) => e[2] !== y)),
      t90Ms: wheels.length === 1 ? elapsed(moves.find((e) => e[2] - y >= net * 0.9)) : null,
      lastMoveMs: elapsed(moves.at(-1)),
      lastInputMs: Math.round(last - start),
      travelAfterLastPx: end - atLast,
      tailMs: Math.round((moves.at(-1)?.[1] ?? last) - last),
    };
    if (wheels.at(-1)[3] < 0) {
      row.firstUpMs = elapsed(moves.find((e) => e[1] >= last && e[2] < atLast));
      if (row.firstUpMs !== null) row.firstUpMs -= row.lastInputMs;
    }
    if (name === 'burst') row.maxStepPx = Math.max(...moves.map((e, i) => e[2] - (moves[i - 1]?.[2] ?? y)));
    if (name === 'interrupt') row.travelAfterKeyPx = end - samples.find((e) => e[0] === 'keydown')[2];
    results.push(row);
    console.error(JSON.stringify(row));
  }
  const wheel = (delta) => page.mouse.wheel(0, delta);
  if (process.argv.includes('--compare-book')) {
    for (const mode of ['turn', 'fallback']) {
      await page.route('**/book.*.js', (route) => (mode === 'turn' ? route.continue() : route.abort()));
      await page.goto(base + '/#projects');
      await page.reload();
      await page.waitForSelector('html.lenis #projects');
      await seek('#projects', 0.11);
      if (mode === 'turn') await page.waitForSelector('.turn-layer canvas');
      else assert.equal(await page.locator('.turn-layer canvas').count(), 0);
      for (let i = 0; i < 3; i++) {
        await seek('#projects', 0);
        await trial('burst', async () => {
          for (let n = 0; n < 4; n++) await wheel(480);
        });
        results.at(-1).mode = mode;
      }
      await page.unroute('**/book.*.js');
    }
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ browser: browser.version(), results }, null, 2));
  } else {
    for (const [name, selector, progress, ready] of [
      ['Home', '#home', 0.51],
      ['About', '#about', 0.4],
      ['Experience', '#experience', 0.32],
      ['Book', '#projects', 0.11, '.turn-layer canvas'],
      ['Tear', '.binding-cut', 0.54, '.binding-cut canvas'],
      ['Skills', '#skills', 0.38],
      ['Journal', '#journal', 0.36],
      ['Hall', '#interlude', 0.31, '.hall canvas'],
    ]) {
      await seek(selector, progress);
      if (ready) await page.waitForSelector(ready);
      for (let i = 0; i < 3; i++) {
        await seek(selector, progress);
        await trial(name, () => wheel(250));
      }
    }
    for (const [name, delta] of [
      ['small reverse', -60],
      ['full reverse', -250],
      ['fine', 12],
      ['burst', 480],
      ['interrupt', 0],
    ]) {
      for (let i = 0; i < 3; i++) {
        await seek('#projects', 0);
        await trial(name, async () => {
          if (delta > 0) {
            for (let n = 0; n < (name === 'fine' ? 12 : 4); n++) await wheel(delta);
          } else {
            await wheel(250);
            await page.waitForTimeout(50);
            if (delta) await wheel(delta);
            else await page.keyboard.press('Shift');
          }
        });
      }
    }
    await seek('#projects', 0);
    await page.locator('.project-name').last().hover();
    await page.mouse.move(900, 440);
    const selected = () => page.locator('.project.active').getAttribute('data-study');
    const manual = await selected();
    await trial('manual', () => wheel(12));
    const resumed = await selected();
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ browser: browser.version(), manual, resumed, results }, null, 2));
  }
} finally {
  await browser.close();
}
