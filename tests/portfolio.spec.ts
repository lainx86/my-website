import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function jump(page: Page, id: string, fraction = 0) {
  await page.locator('#' + id).evaluate((el, fraction) => {
    const top = window.scrollY + el.getBoundingClientRect().top + innerHeight * fraction;
    window.scrollTo({ top, behavior:'instant' });
  },fraction);
}

test('the opening settles, the folio follows scroll, and all prints load', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/calibrating|introducing/);
  await expect(page.getByRole('heading', { level:1 })).toBeVisible();
  await expect(page.locator('.muse')).toHaveClass(/ready/);
  const sections = ['home','about','experience','projects','skills','journal','interlude','contact'];
  for (const [index,id] of sections.entries()) {
    await jump(page,id);
    await expect(page.locator('.folio span')).toHaveText('0'+(index+1));
  }
  await expect(page.locator('.print.ready')).toHaveCount(12);
  await page.getByRole('link', {name:'Back to top'}).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(2);
  expect(errors).toEqual([]);
});

// Measure canvas pixels directly so a CSS transform alone can't pass as a new frame.
async function ink(page: Page, selector: string) {
  return page.locator(selector + ' canvas').evaluate((el: HTMLCanvasElement) => {
    const { data } = el.getContext('2d')!.getImageData(0, 0, el.width, el.height);
    let total = 0;
    for (let i=3; i<data.length; i+=16) total += data[i];
    return total;
  });
}

test('the artwork reprints on scroll, responds to pause and returns on reverse scroll', async ({page}) => {
  await page.goto('/');
  await expect(page.locator('.muse')).toHaveClass(/ready/);
  await expect(page.locator('html')).not.toHaveClass(/calibrating|introducing/);
  const toggle = page.getByRole('button', {name:'Pause ASCII animation'});
  const start = await ink(page, '.muse');
  await expect.poll(() => ink(page, '.muse')).not.toEqual(start);
  await toggle.click();
  const paused = await ink(page, '.muse');
  await jump(page,'home',.32);
  await page.waitForTimeout(350);
  expect(await ink(page, '.muse')).toEqual(paused);
  await toggle.click();
  await expect.poll(() => ink(page, '.muse')).toBeLessThan(paused * .6);
  await jump(page,'home');
  await expect.poll(() => ink(page, '.muse')).toBeGreaterThan(paused * .92);

  await jump(page,'skills');
  await expect(page.locator('.shaft .print')).toHaveClass(/ready/);
  await expect(page.locator('.skill-stage')).toHaveCSS('position','sticky');
  expect(Math.abs((await page.locator('.skill-stage').boundingBox())!.y)).toBeLessThan(2);
  const shaft = await ink(page, '.shaft');
  await jump(page,'skills',.23);
  await expect.poll(() => ink(page,'.shaft')).not.toEqual(shaft);
  await expect.poll(() => page.locator('.capital .print').evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).m42)).toBeGreaterThan(35);
});

test('scroll, keyboard and pointer can choose different studies', async ({ page }) => {
  await page.goto('/#projects');
  await expect(page.locator('.workroom')).toHaveCSS('position','sticky');
  await jump(page,'projects',.5);
  await expect(page.locator('.active h3')).toHaveText('Strata');
  await jump(page,'projects',.91);
  await expect(page.locator('.active h3')).toHaveText('The Compass Mark');
  await page.locator('.project').first().focus();
  await expect(page.locator('.active h3')).toHaveText('Relay');
  await page.keyboard.press('Tab');
  await expect(page.locator('.active h3')).toHaveText('Strata');
  await page.locator('.project-name').last().hover();
  await expect(page.locator('.active h3')).toHaveText('The Compass Mark');
  await page.locator('.active .project-name').click();
  await expect(page).toHaveURL(/\/work\/compass-mark\/$/);
  await expect(page.locator('h1')).toHaveText('The Compass Mark');
  await page.goBack();
  await expect(page.locator('#projects')).toBeInViewport();
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  const restored = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 150);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(restored + 100);
});

test('small screens have an accessible menu and three static studies', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  const menu = page.getByRole('button',{name:'Menu'});
  await menu.click();
  await expect(page.getByRole('navigation')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await menu.click();
  await page.getByRole('navigation').getByText('Projects').click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('.workroom')).toBeInViewport();
  await expect(page.locator('.project-plate:visible')).toHaveCount(3);
  await expect(page.getByRole('navigation')).not.toBeVisible();
  await page.setViewportSize({width:667,height:320});
  await menu.click();
  await page.getByRole('navigation').getByText('Journal').click();
  await expect(page).toHaveURL(/#journal$/);
  await expect(page.getByRole('navigation')).not.toBeVisible();
});

test('the open menu scrolls independently and releases wheel input on desktop', async ({page}) => {
  await page.setViewportSize({width:568, height:320});
  await page.goto('/#home');
  await page.getByRole('button', {name:'Menu'}).click();
  const nav = page.getByRole('navigation');
  await nav.hover();
  await page.mouse.wheel(0, 120);
  await expect.poll(() => nav.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.setViewportSize({width:1366, height:768});
  await expect(page.locator('.menu-toggle')).toHaveAttribute('aria-expanded', 'false');
  await nav.hover();
  await page.mouse.wheel(0, 250);
  await expect(page.locator('html')).toHaveClass(/lenis-smooth/);
});

test.describe('touch-only devices', () => {
  test.use({hasTouch:true, viewport:{width:390, height:844}});

  test('touch navigation works with native scrolling', async ({page}) => {
    await page.goto('/#home');
    await expect(page.locator('.muse')).toHaveClass(/ready/);
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
    await page.getByRole('button', {name:'Menu'}).tap();
    await page.getByRole('navigation').getByText('Projects').tap();
    await expect(page.locator('.workroom')).toBeInViewport();
  });
});

test('the hero fits portrait, landscape and large desktop viewports', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('.muse')).toHaveClass(/ready/);
  const card = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect((await page.request.get(card!)).status()).toBe(200);
  for (const [width,height] of [[320,640],[375,812],[430,932],[768,1024],[844,390],[1024,768],[1280,720],[1440,900],[1920,1080]]) {
    await page.setViewportSize({ width,height });
    await page.evaluate(() => document.fonts.ready.then(()=>undefined));
    await page.locator('.muse img').evaluate(async (image: HTMLImageElement) => {
      await new Promise(requestAnimationFrame);
      await image.decode();
    });
    await expect.poll(() => ink(page, '.muse'), {message:'Missing painting at width ' + width}).toBeGreaterThan(1000);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), String(width)).toBeLessThanOrEqual(width);
    const intro = (await page.locator('.hero-intro').boundingBox())!;
    const hint = await page.locator('.scroll-hint').boundingBox();
    if (hint) expect(hint.y, String(width)).toBeGreaterThan(intro.y + intro.height);
  }
});

test('reduced motion is honored at load and when changed', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveClass(/calibrating|introducing|lenis/);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior','auto');
  await expect(page.locator('.project-plate:visible')).toHaveCount(3);
  await expect(page.locator('.philosophers')).toHaveCSS('transform','none');
  await expect(page.locator('.ascii-toggle')).toBeHidden();
  await expect(page.locator('.muse')).toHaveClass(/ready/);
  const still = await ink(page,'.muse');
  await jump(page, 'home', .22);
  await expect.poll(() => ink(page,'.muse')).toEqual(still);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('html')).toHaveClass(/\blenis\b/);
  await expect(page.locator('.workroom')).toHaveCSS('position','sticky');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  await expect(page.locator('html')).toHaveCSS('scroll-behavior','auto');
  await expect(page.locator('.project-plate:visible')).toHaveCount(3);
  await expect(page.locator('.geometry')).toHaveCSS('transform','none');
});

test('a wheel gesture moves through the sticky projects and navigation can interrupt it', async ({page}) => {
  await page.goto('/#projects');
  const root = page.locator('html');
  await expect(root).toHaveClass(/\blenis\b/);
  const top = (id: string) => page.locator('#' + id).evaluate(el => Math.abs(el.getBoundingClientRect().top));
  await expect.poll(() => top('projects')).toBeLessThan(2);
  await page.mouse.move(800, 350);
  await page.mouse.wheel(0, 384);
  await expect(root).toHaveClass(/lenis-smooth/);
  await expect(page.locator('.active h3')).toHaveText('Strata');
  await expect(root).not.toHaveClass(/lenis-smooth/);
  await expect.poll(() => top('projects')).toBeCloseTo(384, -1);

  await page.mouse.wheel(0, 450);
  await expect(root).toHaveClass(/lenis-smooth/);
  await page.getByRole('navigation').getByText('About').click();
  await expect(page).toHaveURL(/#about$/);
  await expect.poll(() => top('about')).toBeLessThan(2);
  await expect(page.locator('.folio span')).toHaveText('02');
});

test('reading pages support smooth wheel input and keyboard scrolling', async ({page}) => {
  await page.goto('/journal/rendering-renaissance-paintings-with-ascii/');
  await page.mouse.move(300, 400);
  await page.mouse.wheel(0, 250);
  await expect(page.locator('html')).toHaveClass(/lenis-smooth/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(200);
  await page.keyboard.press('Home');
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);
});

test('email copy and image credits work without leaving the page', async ({page}) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: {writeText: async (value:string) => sessionStorage.setItem('copied',value)},
  }));
  await page.goto('/#contact');
  await page.getByRole('button', {name:'Copy email'}).click();
  await expect(page.locator('.copy')).toHaveText('Copied');
  expect(await page.evaluate(() => 'mailto:' + sessionStorage.getItem('copied'))).toEqual(await page.locator('.address').getAttribute('href'));
  await page.locator('summary').click();
  for (const title of ['The Death of Socrates', 'The Creation of Adam', 'The School of Athens', 'Girl with a Pearl Earring']) {
    await expect(page.locator('details').getByRole('link', {name:title})).toBeVisible();
  }
  await page.locator('summary').press('Escape');
  await expect(page.locator('details')).not.toHaveAttribute('open','');
});

test('all local links resolve, with no overflow on narrow screens', async ({page}) => {
  await page.setViewportSize({width:320,height:640});
  await page.goto('/');
  const urls = await page.locator('.project, .article-link').evaluateAll(links => links.map(a => a.getAttribute('href')!));
  expect(urls).toHaveLength(5);
  for (const url of ['/', ...urls, '/about/', '/now/', '/uses/', '/resume/', '/colophon/', '/projects/', '/journal/']) {
    expect([200,304]).toContain((await page.goto(url))?.status());
    await expect(page.getByRole('heading', {level:1})).toHaveCount(1);
    await page.evaluate(() => document.fonts.ready.then(()=>undefined));
    expect(await page.evaluate(() => document.documentElement.scrollWidth), url).toBeLessThanOrEqual(320);
    if (urls.includes(url)) {
      await expect(page.locator('.prose p').first()).toBeVisible();
      await expect(page.locator('.article-end a')).toHaveCount(2);
    }
  }
});

test('content and direct navigation survive without JavaScript', async ({browser, baseURL}) => {
  const page = await browser.newPage({javaScriptEnabled:false, baseURL, viewport:{width:375,height:812}});
  await page.goto('/');
  await expect(page.locator('.muse img')).toBeVisible();
  await expect(page.locator('.project-plate:visible')).toHaveCount(3);
  await expect(page.locator('.address')).toBeVisible();
  await page.locator('.article-link').first().click();
  await expect(page.locator('.prose')).toBeVisible();
  await page.close();
});

test('WCAG automated checks on home and both reading templates', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const url of ['/','/resume/','/projects/','/colophon/','/journal/','/about/','/uses/','/now/','/work/relay/','/journal/rendering-renaissance-paintings-with-ascii/']){
    await page.goto(url);
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect.soft(scan.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),url).toEqual([]);
  }
});

test('clockwork follows scroll and stops when reduced motion is requested', async ({page}) => {
  await page.goto('/#experience');
  const wheel = page.locator('[data-teeth="48"]');
  // WebKit can report CSS transform "none" for a rotated SVG group.
  const angle = () => wheel.evaluate((element: SVGGElement) => {
    const {a,b} = element.getCTM()!;
    return Math.round(Math.atan2(b,a) * 180 / Math.PI);
  });
  await jump(page, 'experience');
  await expect.poll(angle).toBeGreaterThan(10);
  await page.waitForTimeout(450);
  const initial = await angle();
  await jump(page, 'experience', .25);
  await expect.poll(angle).toBeGreaterThan(initial + 5);
  await page.emulateMedia({ reducedMotion:'reduce' });
  await expect.poll(angle).toBe(0);
  await jump(page, 'experience');
  await page.waitForTimeout(300);
  expect(await angle()).toBe(0);
});

test('the archives, profile and downloadable résumé are reachable', async ({page, request}) => {
  await page.goto('/');
  const profile = JSON.parse((await page.locator('[type="application/ld+json"]').textContent())!);
  expect(profile.mainEntity.name).toBe('Feby Syarief');
  expect(profile.mainEntity.jobTitle).toBe('Software Engineer');
  await expect(page.locator('main .action, main a[download]')).toHaveCount(0);
  await expect(page.locator('a[href="/resume/"]')).toHaveCount(1);
  await page.locator('#contact').getByRole('link', {name:'Résumé'}).click();
  await expect(page.locator('.resume')).toContainText('Feby Syarief');
  const pdf = await page.getByRole('link', {name:'Download PDF'}).getAttribute('href');
  const response = await request.get(pdf!);
  expect((await response.body()).subarray(0,5).toString()).toBe('%PDF-');
  for (const url of ['/projects/', '/journal/']) {
    await page.goto(url);
    const links = page.locator('a.entry');
    expect(await links.count()).toBeGreaterThanOrEqual(url === '/projects/' ? 3 : 2);
    await links.first().click();
    await expect(page.locator('.prose')).toBeVisible();
  }
});
