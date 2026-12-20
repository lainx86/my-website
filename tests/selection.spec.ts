import { test, expect, type Page } from '@playwright/test';

// Use the built HTML, including Astro's scoped attributes. Change the collection
// before the homepage module runs, including on a fresh request after Back.
async function selection(page: Page, variant: 'reordered' | 'replaced' | 'single' | 'empty' | 'five') {
  const response = await page.request.get('/');
  const body = await page.evaluate(
    ({ html, variant }) => {
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const archive = doc.querySelector<HTMLElement>('#projects')!;
      const rows = Array.from(archive.querySelectorAll<HTMLAnchorElement>('.project'));
      if (variant === 'reordered') rows.push(rows.shift()!);
      if (variant === 'five')
        rows.push(rows[0].cloneNode(true) as HTMLAnchorElement, rows[1].cloneNode(true) as HTMLAnchorElement);
      if (variant === 'single') rows.length = 1;
      if (variant === 'empty') rows.length = 0;
      rows.forEach((row, i) => {
        row.classList.toggle('active', i === 0);
        row.querySelector('.project-index')!.textContent = String(i + 1).padStart(2, '0');
        if (variant === 'reordered') return;
        const title = ['Tide', 'Grove', 'Loom', 'Atlas', 'North'][i];
        const id = title.toLowerCase();
        row.dataset.study = id;
        row.href = '/work/' + id + '/';
        row.querySelector('h3')!.textContent = title;
        row.querySelector('.summary')!.textContent = title + ' project summary.';
        row.querySelector('.plate-info span')!.textContent = title + ' tools';
        row.querySelector('.plate-details')!.textContent = title + ' engineering';
        row.querySelectorAll('.study,.relay-atlas').forEach((study) => study.remove());
        const cover = row.querySelector<HTMLElement>('.cover')!;
        cover.style.viewTransitionName = 'cover-' + id;
        const image = cover.querySelector('img')!;
        image.src = '/covers/' + id + '.svg';
        image.alt = title + ' print';
      });
      archive.querySelector('.catalog')!.replaceChildren(...rows);
      archive.classList.toggle('multiple', rows.length > 1);
      archive.style.setProperty('--travel', rows.length * 250 + 'svh');
      return '<!doctype html>' + doc.documentElement.outerHTML;
    },
    { html: await response.text(), variant },
  );

  await page.route('/', (route) => route.fulfill({ body, contentType: 'text/html; charset=utf-8' }));
  await page.route('**/covers/*.svg', (route) => {
    const url = route.request().url();
    if (url.endsWith('/grove.svg')) return route.fulfill({ status: 404 });
    const color = url.endsWith('/tide.svg') ? '#263f83' : '#b7371b';
    return route.fulfill({
      contentType: 'image/svg+xml',
      body: `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">
        <circle cx="200" cy="150" r="130" fill="${color}"/></svg>`,
    });
  });
}

async function seek(page: Page, section: string, progress: number) {
  await page.locator('#' + section).evaluate(async (el, p) => {
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + p * el.clientHeight, behavior: 'instant' });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, progress);
}

test('reordered studies keep their links, keyboard choice and Back destination', async ({ page }) => {
  await selection(page, 'reordered');
  await page.goto('/#work');
  const active = page.locator('.project.active');
  await expect(active.locator('h3')).toHaveText('Strata');
  await expect(active.locator('.summary')).toBeInViewport();
  await expect(active.locator('.concept')).toHaveText('Concept');
  await seek(page, 'experience', 0.89);
  await expect(page.locator('.press-guides')).toBeVisible();
  await seek(page, 'projects', 0.76);
  await expect(active.locator('h3')).toHaveText('Relay');
  await seek(page, 'projects', 0.14);
  await page.locator('.project').first().focus();
  await page.keyboard.press('Tab');
  await expect(active).toHaveAttribute('href', '/work/compass-mark/');
  await expect(active).toBeFocused();
  await expect(active.locator('.concept')).toHaveCount(0);
  await page.keyboard.press('Enter');
  await expect(page.locator('h1')).toHaveText('The Compass Mark');
  await page.goBack();
  await expect(active.locator('h3')).toHaveText('The Compass Mark');
  await expect(active.locator('.summary')).toBeInViewport();
});

test('ordinary covers keep the selected print through both cuts and a missing image', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await selection(page, 'replaced');
  await page.goto('/#projects');
  const active = page.locator('.project.active');
  const guides = page.locator('.press-guides');
  await expect(page.locator('.project .study')).toHaveCount(0);
  await expect(active.locator('h3')).toHaveText('Tide');
  await expect(active.locator('.plate-frame')).toBeInViewport();
  await seek(page, 'experience', 0.89);
  await expect(guides).toBeVisible();
  await seek(page, 'projects', 0.5);
  await expect(active.locator('.cover[data-missing]')).toBeInViewport();
  await expect(active.locator('.summary')).toHaveText('Grove project summary.');
  await expect(active).toHaveAttribute('href', '/work/grove/');
  await seek(page, 'projects', 0.76);
  await expect(active.locator('h3')).toHaveText('Loom');
  await page.locator('.project-name').first().hover();
  await expect(active.locator('h3')).toHaveText('Tide');
  await page.mouse.move(0, 0);
  await seek(page, 'projects', .95);
  await expect(page.locator('.binding-cut canvas')).toBeVisible();
  await seek(page, 'skills', 0.05);
  await expect(guides).toBeHidden();
  await seek(page, 'skills', 0.4);
  await expect(guides).toBeHidden();
  await seek(page, 'projects', 0.76);
  await expect(active).toHaveAttribute('href', '/work/tide/');
  await expect(active.locator('.summary')).toHaveText('Tide project summary.');
  await expect(active.locator('.plate-frame .register')).toBeVisible();
  await expect(active.locator('.cover img')).toHaveAttribute('src', '/covers/tide.svg');
  await expect
    .poll(() => active.locator('.cover img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBe(400);
  expect(errors).toEqual([]);
});

test('one unrecognized entry retains both cuts without adding a sticky reading interval', async ({
  page,
}) => {
  await selection(page, 'single');
  await page.goto('/#projects');
  await expect(page.locator('.workroom')).not.toHaveCSS('position', 'sticky');
  await expect(page.locator('.project')).toHaveCount(1);
  await expect(page.locator('.project .summary')).toBeInViewport();
  await seek(page, 'experience', 0.89);
  await expect(page.locator('.press-guides')).toBeVisible();
  await seek(page, 'projects', .5);
  await expect(page.locator('.binding-cut canvas')).toBeVisible();
  await seek(page, 'skills', 0.05);
  await expect(page.locator('.binding-cut canvas')).toHaveCount(0);
  await seek(page, 'projects', 0);
  await expect(page.locator('.project.active .plate-frame')).toBeInViewport();
  await expect(page.locator('.project.active')).toHaveAttribute('href', '/work/tide/');
});

test('an empty selection keeps the legacy anchor beside the column', async ({ page }) => {
  await selection(page, 'empty');
  await page.goto('/#work');
  await expect(page.locator('.project')).toHaveCount(0);
  await expect(page.locator('#projects')).toHaveCSS('height', '0px');
  await expect(page.locator('#skills')).toBeInViewport();
  await seek(page, 'experience', 0.89);
  await expect(page.locator('.press-guides')).toBeVisible();
  await seek(page, 'skills', 0.05);
  await expect(page.locator('.binding-cut')).toBeHidden();
  await seek(page, 'skills', 0.4);
  await expect(page.locator('.press-guides')).toBeHidden();
});

test('a late cover cannot displace a manual choice after resize or ASCII pause', async ({ page }) => {
  await selection(page, 'replaced');
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/covers/tide.svg', async (route) => {
    await gate;
    await route.fallback();
  });
  await page.goto('/#projects', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.workroom')).toHaveCSS('position', 'sticky');
  const chosen = page.locator('[data-study="loom"]');
  await chosen.focus();
  await expect(chosen).toHaveClass(/active/);
  await page.locator('.ascii-toggle').click();
  release();
  await page.locator('[data-study="tide"] img').evaluate((img: HTMLImageElement) => img.decode());
  await seek(page, 'experience', 0.93);
  await page.setViewportSize({ width: 1024, height: 700 });
  await seek(page, 'experience', 0.93);
  await expect(page.locator('.press-guides')).toBeVisible();
  await seek(page, 'projects', 0.12);
  await expect(chosen).toHaveClass(/active/);
  await expect(chosen.locator('.plate-frame')).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('.press-guides')).toBeHidden();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(chosen).toHaveClass(/active/);
});

test('five entries turn four leaves, retrace the last fold and release on motion changes', async ({
  page,
}) => {
  await selection(page, 'five');
  await page.goto('/#projects');
  const sheet = page.locator('.turn-layer canvas');
  await expect(page.locator('.project')).toHaveCount(5);
  for (let i = 1; i < 5; i++) {
    await seek(page, 'projects', (i - 0.04) / 5);
    await expect(sheet).toBeVisible();
    await expect(page.locator('.verso')).toHaveCount(1);
    await expect(page.locator('.recto')).toHaveCount(1);
  }
  const edge = () => sheet.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const before = await edge();
  await seek(page, 'projects', 0.87);
  await expect(page.locator('.active h3')).toHaveText('North');
  await expect(sheet).toHaveCount(0);
  await seek(page, 'projects', 0.792);
  await expect.poll(edge).toBe(before);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(sheet).toHaveCount(0);
  await expect(page.locator('.project-plate:visible')).toHaveCount(5);
});

test('the narrow book turns on its left edge and releases on a short screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#projects');
  const section = page.locator('#projects');
  await expect(section).toHaveClass(/pocket/);
  await seek(page, 'projects', 0.17);
  const angle = () =>
    page
      .locator('.project')
      .first()
      .evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m11);
  const start = await angle();
  expect(start).toBeGreaterThan(0);
  expect(start).toBeLessThan(1);
  await seek(page, 'projects', 0.36);
  await expect(page.locator('.project').nth(1)).toHaveCSS('pointer-events', 'auto');
  await seek(page, 'projects', 0.17);
  expect(await angle()).toBeCloseTo(start);
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(section).not.toHaveClass(/pocket/);
  await expect(page.locator('.project').first()).toHaveCSS('transform', 'none');
});
