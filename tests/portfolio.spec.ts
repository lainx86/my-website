import { test, expect, type Page } from '@playwright/test';
import { profile as siteProfile } from '../src/profile';
import AxeBuilder from '@axe-core/playwright';

async function jump(page: Page, id: string, fraction = 0) {
  await page.locator('#' + id).evaluate((el, fraction) => {
    const top = window.scrollY + el.getBoundingClientRect().top + innerHeight * fraction;
    window.scrollTo({ top, behavior:'instant' });
  },fraction);
}

async function chapter(page: Page, id: string, fraction: number) {
  await page.locator('#' + id).evaluate((el, fraction) => {
    const top = scrollY + el.getBoundingClientRect().top + el.clientHeight * fraction;
    window.scrollTo({top, behavior:'instant'});
  }, fraction);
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
  await expect(page.locator('.foot .annotation')).toHaveCSS('opacity','0');
  const shaft = await ink(page, '.shaft');
  await jump(page,'skills',.23);
  await expect.poll(() => ink(page,'.shaft')).not.toEqual(shaft);
  await expect.poll(() => page.locator('.capital .print').evaluate(el =>
    new DOMMatrix(getComputedStyle(el).transform).m42)).toBeGreaterThan(35);
});

test('scroll, keyboard and pointer can choose different studies', async ({ page }) => {
  await page.goto('/#projects');
  await expect(page.locator('.workroom')).toHaveCSS('position','sticky');
  await chapter(page,'projects',.5);
  await expect(page.locator('.active h3')).toHaveText('Strata');
  await chapter(page,'projects',.8);
  await expect(page.locator('.active h3')).toHaveText('The Compass Mark');
  await chapter(page,'projects',.15);
  await expect(page.locator('.active h3')).toHaveText('Relay');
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
  await expect(page.locator('.active h3')).toHaveText('The Compass Mark');
  await page.goForward();
  await expect(page).toHaveURL(/\/work\/compass-mark\/$/);
  await page.goBack();
  await expect(page.locator('.active h3')).toHaveText('The Compass Mark');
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

test('the original illustration survives a missing scene module', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  const scene = /\/_astro\/david\.[^/]+\.js$/;
  await page.route(scene, route => route.abort());
  const failed = page.waitForEvent('requestfailed', req => scene.test(req.url()));
  await page.goto('/#home');
  await failed;
  await expect(page.locator('.muse')).toHaveClass(/ready/);
  await jump(page, 'home', .3);
  await expect(page.locator('.aperture canvas')).toHaveCount(0);
  await expect(page.locator('.muse')).toHaveCSS('opacity', '1');
  await page.getByRole('link', {name:'Contact', exact:true}).click();
  await expect(page.locator('.address')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('reduced motion skips the 3D assets and reading pages skip all homepage scripts', async ({page}) => {
  const resources: string[] = [];
  page.on('request', req => resources.push(req.url()));
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.goto('/');
  await expect(page.locator('.muse')).toHaveClass(/ready/);
  expect(resources.filter(url => /\/(studio\.|raphael\.|david\.|death-of-socrates\.)/.test(url))).toEqual([]);
  const homepage = resources.find(url => url.includes('/_astro/index.astro'));
  expect(homepage).toBeDefined();
  await page.emulateMedia({ reducedMotion:'no-preference' });
  for (const url of ['/work/relay/', '/journal/rendering-renaissance-paintings-with-ascii/', '/resume/', '/work/strata/']) {
    await page.goto(url);
    await expect(page.locator('html')).toHaveClass(/\blenis\b/);
    const loaded = await page.evaluate(() => performance.getEntriesByType('resource').map(entry => entry.name));
    expect(loaded).not.toContain(homepage);
    expect(loaded.filter(url => /\/(studio\.|raphael\.|david\.|gsap[.-]|death-of-socrates\.)/.test(url))).toEqual([]);
  }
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
  await expect(page.locator('.active h3')).toHaveText('Relay');
  await expect(root).not.toHaveClass(/lenis-smooth/);
  await expect.poll(() => top('projects')).toBeCloseTo(384, -1);

  await page.mouse.wheel(0, 450);
  await expect(root).toHaveClass(/lenis-smooth/);
  await page.getByRole('navigation').getByText('About').click();
  await expect(page).toHaveURL(/#about$/);
  await expect.poll(() => page.locator('#about').evaluate(el => {
    const hold = el.classList.contains('journey') ? el.clientHeight * .26 : 0;
    return Math.abs(el.getBoundingClientRect().top + hold);
  })).toBeLessThan(2);
  await expect(page.locator('.study-copy')).toHaveCSS('opacity','1');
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

test('keyboard navigation skips the masthead and restores the Journal on Shift+Tab', async ({page}) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await page.keyboard.press('Tab');
  await expect(page.locator('.scroll-hint')).toBeFocused();
  await page.goto('/#journal');
  const title = page.locator('.article-link').last();
  await title.focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('.address')).toBeFocused();
  await expect(page.locator('.address')).toBeInViewport();
  await expect(page.locator('.contact-actions')).toHaveCSS('opacity','1');
  await page.keyboard.press('Shift+Tab');
  await expect(title).toBeFocused();
  await expect(title).toBeInViewport({ratio:.99});
});

test('compact credits fit below the masthead and scroll to the last source', async ({page}) => {
  await page.setViewportSize({width:568,height:320});
  await page.goto('/#contact');
  const summary = page.locator('footer summary');
  await summary.click();
  const panel = page.locator('details div');
  await expect(panel).toBeInViewport({ratio:.99});
  const header = (await page.locator('.masthead').boundingBox())!;
  expect((await panel.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height);
  const last = panel.getByRole('link',{name:'Natural Earth'});
  await last.focus();
  await expect(last).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(summary).toBeFocused();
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
  for (const title of ['The Death of Socrates', 'The Creation of Adam', 'The School of Athens', 'Melencolia I', 'Harmonia Macrocosmica', 'Girl with a Pearl Earring']) {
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
  await expect(page.locator('.chronicle image:visible')).toHaveCount(2);
  await expect(page.locator('.chronicle figcaption:visible')).toHaveCount(2);
  await expect(page.locator('.project-plate:visible')).toHaveCount(3);
  await page.goto('/#contact');
  await expect(page.locator('.address')).toBeInViewport();
  await page.goto('/#journal');
  await page.locator('.article-link').first().click();
  await expect(page.locator('.prose')).toBeVisible();
  await page.close();
});

test('WCAG automated checks on home and both reading templates', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const url of ['/','/resume/','/projects/','/colophon/','/journal/','/about/','/uses/','/now/','/work/relay/','/work/strata/','/work/compass-mark/','/journal/when-socrates-disappeared/','/journal/rendering-renaissance-paintings-with-ascii/']){
    await page.goto(url);
    const scan = await new AxeBuilder({ page }).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
    expect.soft(scan.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),url).toEqual([]);
  }
});

test('the missing parcel follows the retry and reduced motion keeps both finished studies', async ({page}) => {
  await page.goto('/#experience');
  const record = page.locator('.mechanism .record');
  await chapter(page,'experience',.20);
  await expect(record).toHaveAttribute('cx','360');
  await expect(page.locator('.delivery figcaption')).toBeVisible();
  await chapter(page,'experience',.41);
  await expect.poll(async()=>Number(await record.getAttribute('cx'))).toBeCloseTo(578,0);
  await chapter(page,'experience',.20);
  await expect(record).toHaveAttribute('cx','360');
  await page.emulateMedia({ reducedMotion:'reduce' });
  await expect(record).toHaveAttribute('cx','578');
  await expect(page.locator('.proof .preview')).toHaveCSS('clip-path','none');
  await expect(page.locator('.proof')).toHaveCSS('clip-path','none');
  await expect(page.locator('.chronicle figcaption:visible')).toHaveCount(2);
  await expect(page.locator('.mechanism .retry')).toHaveCSS('stroke-dasharray','none');
});

test('the archives, profile and downloadable résumé are reachable', async ({page, request}) => {
  await page.goto('/');
  const profile = JSON.parse((await page.locator('[type="application/ld+json"]').textContent())!);
  expect(profile.mainEntity.name).toBe('Feby Syarief');
  expect(profile.mainEntity.jobTitle).toBe('Software Engineer');
  await expect(page.locator('main .action, main a[download]')).toHaveCount(0);
  if (siteProfile.draft) {
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content','noindex');
    await expect(page.locator('#skills .section-mark')).toContainText('Draft');
    await expect(page.locator('#experience .sample')).toContainText('Sample work history');
  }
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

async function registration(page: Page) {
  return page.evaluate(() => {
    const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    const frame = rect('.project.active .plate-frame');
    const proof = rect('.proof-frame');
    const index = rect('.press-guides .index');
    const dot = rect('.project.active .register');
    return {
      x: dot.left+dot.width/2-index.left-index.width/2,
      y: dot.top+dot.height/2-index.top-index.height/2,
      error: Math.max(Math.abs(frame.left-proof.left), Math.abs(frame.top-proof.top),
        Math.abs(frame.width-proof.width), Math.abs(frame.height-proof.height)),
      width:frame.width, overflow:document.documentElement.scrollWidth-innerWidth,
    };
  });
}

test('the preview registers with the chosen cover and the book tears into the column', async ({page}) => {
  await page.goto('/#experience');
  const overlay = page.locator('.press-guides');
  await chapter(page,'experience',.78);
  await expect(overlay).toBeVisible();
  await expect.poll(async()=> (await registration(page)).error).toBeLessThan(2);
  const start = await registration(page);
  expect(Math.hypot(start.x,start.y)).toBeLessThan(1);
  expect(start.overflow).toBeLessThanOrEqual(0);
  await chapter(page,'experience',.93);
  await expect.poll(async()=> (await registration(page)).width).toBeGreaterThan(start.width*1.4);
  const stop = await registration(page);
  expect(Math.hypot(stop.x,stop.y)).toBeLessThan(1);
  await chapter(page,'projects',0);
  await expect(overlay).toBeHidden();
  await expect(page.locator('.active .plate-frame')).toBeInViewport({ratio:.99});
  await expect(page.locator('.active .summary')).toBeInViewport();
  const passage=page.locator('.binding-cut canvas');
  const seekCut=async (value:number)=>{
    await page.locator('.binding-cut').evaluate((el,t)=>{
      scrollTo({top:el.getBoundingClientRect().top+scrollY-innerHeight+t*(innerHeight+el.clientHeight),behavior:'instant'});
    },value);
    await expect(passage).toBeVisible();
    await page.waitForTimeout(150);
  };
  const sample=()=>passage.evaluate((canvas:HTMLCanvasElement)=>{
    const ctx=canvas.getContext('2d')!;
    const {width:w,height:h}=canvas;
    const data=ctx.getImageData(0,0,w,h).data;
    let middle=0,sides=0;
    for(let y=0;y<h;y+=2) for(let x=0;x<w;x+=2){
      const i=4*(w*y+x);
      if (data[i+3]>80 && data[i]<190){
        if(Math.abs(x/w-.5)<.12) middle++;
        else sides++;
      }
    }
    return {middle,sides};
  });
  await seekCut(.18);
  await expect(overlay).toBeHidden();
  await expect(page.locator('#projects')).toHaveClass(/departing/);
  await seekCut(.68);
  const torn=await sample();
  expect(torn.sides).toBeGreaterThan(1000);
  await page.locator('.ascii-toggle').click();
  expect(await sample()).not.toEqual(torn);
  await page.locator('.ascii-toggle').click();
  await seekCut(.88);
  const pillar=await sample();
  expect(pillar.middle).toBeGreaterThan(1000);
  expect(pillar.sides).toBeLessThan(torn.sides*.1);
  await chapter(page,'skills',.3);
  await expect(passage).toHaveCount(0);
  await seekCut(.68);
  expect(await sample()).toEqual(torn);
  await chapter(page,'experience',.78);
  await expect.poll(async()=> (await registration(page)).error).toBeLessThan(2);
  await seekCut(.55);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(passage).toHaveCount(0);
  await expect(page.locator('#projects')).not.toHaveClass(/departing/);
  await expect(overlay).toBeHidden();
  await expect(page.locator('.mechanism')).toHaveCSS('transform','none');
});

test('the three independent studies scrub in either direction', async ({page}) => {
  await page.goto('/#work');
  await expect(page.locator('.active')).toHaveAttribute('href','/work/relay/');
  await expect(page.locator('.active .summary')).toContainText('webhook');
  const atlas = page.locator('.relay-atlas');
  const packet = page.locator('.packet');
  const destination = page.locator('.destination');
  const removed = page.locator('.deleted');
  const grid = page.locator('[data-study="compass-mark"] canvas');
  await chapter(page,'projects',.06);
  await expect(destination).toHaveCSS('opacity','0');
  await expect(atlas).toHaveCSS('clip-path','circle(0%)');
  const first = await packet.getAttribute('transform');
  await chapter(page,'projects',.13);
  await expect(destination).toHaveCSS('opacity','1');
  await chapter(page,'projects',.2);
  await expect(packet).not.toHaveAttribute('transform',first!);
  await expect(destination).toHaveCSS('opacity','1');
  await chapter(page,'projects',.32);
  await expect(page.locator('.active .table')).toHaveCSS('opacity','1');

  await chapter(page,'projects',.42);
  await expect(page.locator('.active')).toHaveAttribute('href','/work/strata/');
  await expect(page.locator('.active .summary')).toContainText('migration');
  const height = () => removed.evaluate(el => el.getBoundingClientRect().height);
  await expect.poll(height).toBeGreaterThan(30);
  await chapter(page,'projects',.55);
  await expect.poll(height).toBeLessThan(1);
  await chapter(page,'projects',.69);
  await expect(page.locator('.active')).toHaveAttribute('href','/work/compass-mark/');
  await expect(grid).toBeVisible();
  await expect(grid).toHaveCSS('opacity','1');
  const cells = () => grid.evaluate(el => (el as HTMLCanvasElement).toDataURL().length);
  const detail = await cells();
  await chapter(page,'projects',.81);
  await expect(grid).toHaveCSS('opacity','0');
  await chapter(page,'projects',.89);
  await expect(grid).toHaveCSS('opacity','1');
  expect(await cells()).not.toBe(detail);
  await chapter(page,'projects',.69);
  await expect.poll(cells).toBe(detail);
  await chapter(page,'projects',.42);
  await expect.poll(height).toBeGreaterThan(30);
  await chapter(page,'projects',.06);
  await expect(destination).toHaveCSS('opacity','0');
  await expect(packet).toHaveAttribute('transform',first!);
});

// Sample the ink layer independently of the live ASCII letters behind it.
async function inkFrame(page: Page) {
  return page.locator('.ink-study').evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext('2d')!;
    const {width:w,height:h} = el;
    const data = ctx.getImageData(0,0,w,h).data;
    const unit = Math.min(w/10,h/7.8,128);
    const cy = (h+document.querySelector('.masthead')!.getBoundingClientRect().height)/2;
    const ax = w/2-.925*unit, ay = cy+.72*unit;
    const blue = (x:number,y:number) => {
      const i = (Math.round(y)*w+Math.round(x))*4;
      return data[i+3]>220 && data[i+2]-data[i]>60;
    };
    function bar(y:number) {
      let left=w,right=0;
      for (let x=Math.round(w/2-2.2*unit);x<w/2+2.6*unit;x++) {
        if (blue(x,y)) {left=Math.min(left,x);right=x;}
      }
      return Math.max(0,right-left);
    }
    const period=document.querySelector('#journal-title .lapis')!.getBoundingClientRect();
    let registered=false, dark=0, marks=0;
    for (let x=Math.floor(period.left);x<period.right;x++) {
      for (let y=Math.floor(period.top);y<period.bottom;y++) {
        if (blue(x,y)) registered=true;
      }
    }
    for (let i=0;i<data.length;i+=64) {
      if (data[i+3] && data[i]<150) dark++;
      if (data[i+3] && data[i+2]-data[i]>60) marks++;
    }
    const span=unit*1.85/Math.hypot(228,40);
    return {dark,marks,registered,unit,width:w,
      anchor:blue(ax,ay),straight:blue(ax+unit*1.85,ay),
      turned:blue(ax+228*span,ay-40*span),
      bars:[bar(cy-1.15*unit),bar(cy+1.15*unit)]};
  });
}

test('the dividers measure one cell and its ink typesets the Journal heading in both directions', async ({page}) => {
  await page.goto('/#skills');
  const canvas = page.locator('.ink-study');
  await page.locator('.engraving').evaluate((el:HTMLImageElement)=>el.decode());
  await chapter(page,'skills',.858);
  await expect(canvas).toBeVisible();
  await expect.poll(()=>inkFrame(page)).toMatchObject({anchor:true,straight:true});
  await chapter(page,'skills',.905);
  await expect.poll(()=>inkFrame(page)).toMatchObject({anchor:true,turned:true});
  await expect.poll(async()=>(await inkFrame(page)).dark).toBeGreaterThan(10000);
  await chapter(page,'journal',.05);
  await expect.poll(async()=>(await inkFrame(page)).bars[0]).toBeGreaterThan(300);
  const sample=await inkFrame(page);
  expect(Math.min(...sample.bars)).toBeGreaterThan(sample.unit*2);
  expect(Math.abs(sample.bars[0]-sample.bars[1])).toBeGreaterThan(3);
  await chapter(page,'journal',.13);
  await expect.poll(async()=>(await inkFrame(page)).marks).toBeGreaterThan(120);
  await page.locator('.ascii-toggle').click();
  await expect.poll(async()=>(await inkFrame(page)).marks).toBeLessThan(100);
  await page.locator('.ascii-toggle').click();
  await expect.poll(async()=>(await inkFrame(page)).marks).toBeGreaterThan(120);
  await chapter(page,'journal',.184);
  await expect.poll(async()=>(await inkFrame(page)).registered).toBe(true);
  await chapter(page,'journal',.25);
  await expect(canvas).toBeHidden();
  await expect(page.locator('#journal-title')).toHaveText('Journal.');
  await chapter(page,'journal',.05);
  await expect.poll(async()=>(await inkFrame(page)).bars).toEqual(sample.bars);
  await chapter(page,'skills',.905);
  await expect.poll(()=>inkFrame(page)).toMatchObject({anchor:true,turned:true});
  await page.setViewportSize({width:1024,height:700});
  await expect.poll(()=>inkFrame(page)).toMatchObject({width:1024,anchor:true,turned:true});
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(canvas).toBeHidden();
  await expect.poll(()=>page.locator('#skills').evaluate(el=>el.clientHeight)).toBeLessThan(1800);
});

test('a delayed or missing engraving leaves the gauge and the reading links usable', async ({page}) => {
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/melencolia*.webp',async route=>{await gate;await route.abort();});
  await page.goto('/#skills',{waitUntil:'domcontentloaded'});
  await expect(page.locator('.shaft .print')).toHaveClass(/ready/);
  await chapter(page,'skills',.905);
  await expect.poll(()=>inkFrame(page)).toMatchObject({anchor:true,turned:true});
  release();
  await expect(page.locator('.engraving')).toBeHidden();
  await chapter(page,'journal',.05);
  await expect.poll(async()=>(await inkFrame(page)).bars[1]).toBeGreaterThan(200);
  await page.locator('.article-link').first().focus();
  await expect(page.locator('.ink-study')).toBeHidden();
  await expect(page.locator('.article-link').first()).toBeInViewport();
  expect(errors).toEqual([]);
});

test('the column leads to a stable Journal and returns from the miniature', async ({page}) => {
  await page.goto('/#skills');
  await expect(page.locator('.annotation h3')).toHaveText(['Applications','Systems','Infrastructure']);
  await expect(page.locator('.foot .annotation')).toHaveCSS('opacity','1');
  await expect(page.locator('.folio span')).toHaveText('05');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.caliper')).toBeHidden();
  await expect(page.locator('.shaft')).toBeInViewport();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.caliper')).toBeVisible();
  await expect(page.locator('.shaft')).toBeInViewport();
  const study = page.locator('.ink-study');
  await jump(page,'journal');
  await expect(study).toBeVisible();
  const articles = page.locator('.article-link');
  await chapter(page,'journal',.25);
  await expect(articles.last()).toBeInViewport({ratio:.99});
  const hold = await articles.first().boundingBox();
  await chapter(page,'journal',.74);
  await expect(page.locator('.folio span')).toHaveText('06');
  await expect(page.locator('#interlude')).toHaveCSS('opacity','0');
  expect(await articles.first().boundingBox()).toEqual(hold);
  await articles.first().hover();
  const hand = page.locator('.manicule');
  const start = (await hand.boundingBox())!.y;
  await page.mouse.move(0,0);
  await articles.last().focus();
  await expect.poll(async () => (await hand.boundingBox())!.y).toBeGreaterThan(start + 90);
  await articles.first().hover();
  await expect.poll(async () => (await hand.boundingBox())!.y).toBeLessThan(start + 5);
  await chapter(page,'journal',.92);
  await expect(page.locator('.miniature')).toHaveCSS('opacity','1');
  await expect(page.locator('.miniature')).toBeInViewport();
  await jump(page,'journal');
  await expect(study).toBeVisible();
  await chapter(page,'skills',.5);
  await expect(study).toBeHidden();
  await expect(page.locator('.blueprint')).toHaveCSS('opacity','1');
  await chapter(page,'skills',.18);
  await expect(page.locator('.foot .annotation')).toHaveCSS('opacity','0');
});

test('direct Journal links and focus survive changes of motion and layout', async ({page}) => {
  await page.goto('/#journal');
  const articles = page.locator('.article-link');
  await expect(articles.last()).toBeInViewport({ratio:.99});
  await articles.last().focus();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.engraving')).toBeHidden();
  await expect(page.locator('.ink-detail')).toBeInViewport();
  await expect(articles.last()).toBeInViewport();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('.engraving')).toBeVisible();
  await expect(articles.last()).toBeInViewport();
  await page.setViewportSize({width:390,height:844});
  await expect(page.locator('.ink-study')).toBeHidden();
  await expect(page.locator('.ink-detail')).toBeVisible();
  await expect(articles.last()).toBeFocused();
  await expect(articles.last()).toBeInViewport();
  await page.setViewportSize({width:1440,height:900});
  await expect(articles.last()).toBeInViewport();
  for (const i of [1,0]) {
    const link = articles.nth(i);
    const title = await link.locator('h3').innerText();
    await link.press('Enter');
    await expect(page.locator('h1')).toHaveText(title);
    await page.goBack();
    await expect(articles.nth(i)).toBeInViewport();
  }
});

test('the masthead jumps directly to each reading composition', async ({page}) => {
  await page.goto('/#contact');
  const masthead = page.locator('.masthead');
  for (const [id,content] of [
    ['experience','.chronicle li:last-child'], ['projects','.active .summary'],
    ['skills','.foot h3'], ['journal','.article-link:last-child'],
    ['contact','.address'], ['about','.study-copy'], ['home','.hero-copy'],
  ]) {
    const link = masthead.locator(`a[href="/#${id}"]`);
    await link.click();
    await expect(link).toHaveAttribute('aria-current','location');
    await expect(page.locator(content)).toBeInViewport();
  }
});

test('one study uses a linked cover without extra travel', async ({page}) => {
  // Match the markup Astro emits for a one-entry collection before modules run.
  await page.addInitScript(() => {
    document.addEventListener('readystatechange', () => {
      if (document.readyState !== 'interactive') return;
      document.querySelectorAll('.project:not(.active)').forEach(el => el.remove());
      document.querySelector('.archive')?.classList.remove('multiple');
    });
  });
  await page.goto('/#projects');
  await expect(page.locator('.project')).toHaveCount(1);
  await expect(page.locator('.project-plate .cover > img:first-child')).toBeInViewport();
  await expect(page.locator('.relay-atlas')).toBeHidden();
  await expect(page.locator('.route')).toBeHidden();
  await expect(page.locator('.workroom')).not.toHaveCSS('position','sticky');
  await page.locator('.project h3').click();
  await expect(page).toHaveURL(/\/work\/relay\/$/);
});
