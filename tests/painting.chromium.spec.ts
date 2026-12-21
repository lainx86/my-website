import { test, expect, type Page } from '@playwright/test';
import sharp from 'sharp';

const flags = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'];
const vulkan = ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--disable-vulkan-surface', '--disable-gpu-compositing'];
const selector = '.aperture canvas';
test.use({ launchOptions: { args: [...flags, ...vulkan] } });

async function seek(page: Page, progress: number) {
  await page.locator('#home').evaluate((el, p) => {
    scrollTo({top: el.getBoundingClientRect().height * p, behavior: 'instant'});
  }, progress);
  // Wait for compositing on software backends.
  await page.waitForTimeout(450);
}

// Read composited pixels. A backend label alone can hide a disconnected device.
async function detail(page: Page) {
  const rect = (await page.locator(selector).boundingBox())!;
  const clip = { x:rect.x + rect.width * .36, y:rect.y + rect.height * .52, width:96, height:72 };
  return sharp(await page.screenshot({clip})).removeAlpha().raw().toBuffer();
}

function difference(a: Buffer, b: Buffer) {
  return a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0) / a.length;
}

// Read the letter layer in its own coordinates so camera motion alone cannot pass.
async function lettering(page: Page) {
  const layer = page.locator('.letter-flight');
  await expect(layer).toBeVisible();
  return layer.evaluate((canvas:HTMLCanvasElement) => {
    const pixels = canvas.getContext('2d')!.getImageData(0,0,canvas.width,canvas.height).data;
    let left = 0, right = 0, gap = 0, hash = 0;
    for (let i = 3; i < pixels.length; i+=4) {
      const a = pixels[i];
      if (!a) continue;
      const x = (i >> 2) % canvas.width;
      const y = Math.floor((i >> 2) / canvas.width);
      if (x < 670) left += a;
      else right += a;
      if (Math.abs(x-670) < 8 && Math.abs(y-544) < 8) gap += a;
      hash = Math.imul(hash ^ i ^ a,16777619);
    }
    return {left,right,gap,hash};
  });
}

for (const backend of ['webgpu', 'webgl2']) {
  test.describe(backend, () => {
    test.slow();

    test('the painting changes with scroll, reverses and releases its resources', async ({page}, info) => {
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(e.message));
      if (backend === 'webgl2') {
        await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', {value:undefined}));
      }
      await page.goto('/#home');
      const canvas = page.locator(selector);
      await expect(canvas).toHaveAttribute('data-backend', backend, {timeout:12000});
      await seek(page, .19);
      const ink = await detail(page);
      await seek(page, .42);
      const paint = await detail(page);
      expect(paint.reduce((sum, value) => sum + value, 0) / paint.length).toBeLessThan(180);
      expect(difference(ink, paint)).toBeGreaterThan(10);
      await page.screenshot({path:info.outputPath(backend + '.jpg'),quality:88});
      await seek(page, .73);
      expect(difference(paint, await detail(page))).toBeGreaterThan(8);
      // Once the rim drops, its old position must show the printed wall.
      await seek(page, .855);
      const view = (await canvas.boundingBox())!;
      const clip = { x:view.width * .54, y:view.y + view.height * .55, width:24, height:24 };
      const patch = await sharp(await page.screenshot({clip})).greyscale().stats();
      expect(patch.channels[0].mean).toBeGreaterThan(135);
      await seek(page, .922);
      const flying = await lettering(page);
      expect(flying.gap).toBe(0);
      await seek(page, .995);
      const formed = await lettering(page);
      expect(Math.min(formed.left,formed.right)).toBeGreaterThan(100000);
      expect(formed.gap).toBe(0);
      expect(formed.hash).not.toEqual(flying.hash);
      await expect(page.locator('.aperture')).toHaveCSS('opacity','0');
      await expect(page.locator('.adam')).toHaveCSS('opacity','0');
      await page.locator('.ascii-toggle').click();
      await expect(page.locator('.letter-flight')).toBeHidden();
      await expect(page.locator('.adam')).toHaveCSS('opacity','1');
      await page.locator('.ascii-toggle').click();
      expect(await lettering(page)).toEqual(formed);
      await seek(page, .922);
      expect(await lettering(page)).toEqual(flying);
      await seek(page, .42);
      expect(difference(paint, await detail(page))).toBeLessThan(4);

      const initial = await canvas.evaluate((el: HTMLCanvasElement) => el.width);
      await page.setViewportSize({width:390,height:844});
      await expect.poll(() => canvas.evaluate((el: HTMLCanvasElement) => el.width)).toBeLessThan(initial);
      await page.emulateMedia({reducedMotion:'reduce'});
      await expect(canvas).toHaveCount(0);
      await expect(page.locator('.letter-flight')).toHaveCount(0);
      await expect(page.locator('.muse')).toHaveCSS('opacity','1');
      await page.emulateMedia({reducedMotion:'no-preference'});
      await expect(canvas).toHaveCount(1);
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', {persisted:true})));
      await expect(canvas).toHaveCount(0);
      await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true})));
      await expect(canvas).toHaveCount(1);
      if (backend === 'webgl2') {
        await canvas.evaluate((el: HTMLCanvasElement) => {
          el.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext();
        });
        await expect(canvas).toHaveCount(0);
        await expect(page.locator('.muse')).toHaveCSS('opacity','1');
      }
      expect(errors).toEqual([]);
    });
  });
}

test('reduced motion keeps the static composition at the same camera checkpoint', async ({page}, info) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#home');
  await expect(page.locator('.muse')).toHaveClass(/ready/);
  await seek(page, .30);
  await expect(page.locator(selector)).toHaveCount(0);
  await expect(page.locator('.muse')).toHaveCSS('opacity','1');
  await page.screenshot({path:info.outputPath('static.jpg'),quality:88});
});

test('failed graphics initialization keeps the original plate', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'gpu', {value:undefined});
    const getContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type === 'webgl2') return null;
        return Reflect.apply(getContext, this, [type, ...args]);
      },
    });
  });
  const warning = page.waitForEvent('console', msg => msg.text().includes('Painting unavailable'));
  await page.goto('/#home');
  await warning;
  await seek(page, .30);
  await expect(page.locator(selector)).toHaveCount(0);
  await expect(page.locator('.muse')).toHaveCSS('opacity','1');
  await expect(page.locator('.muse')).toHaveClass(/ready/);
});

for (const [width, height] of [[1440,900],[390,844],[844,390]]) {
  test.describe(`opening at ${width} × ${height}`, () => {
    test.use({ viewport:{width,height}, hasTouch:width < 1000 });

    test('the matched gap, reading hold and delivery mark survive jumps and reversal', async ({page}) => {
      test.slow();
      await page.goto('/#about');
      await expect(page.locator('#about')).toHaveClass(/journey/, {timeout:12000});
      const bio = page.locator('.study-copy');
      const head = (await page.locator('.masthead').boundingBox())!.height;
      await expect(bio).toHaveCSS('opacity','1');
      const start = (await bio.boundingBox())!;
      expect(start.y).toBeGreaterThanOrEqual(head);
      expect(start.y + start.height).toBeLessThanOrEqual(height);
      const about = async (q: number) => {
        await page.locator('#about').evaluate((el: HTMLElement, q) => {
          scrollTo({top:el.offsetTop + q * el.offsetHeight,behavior:'instant'});
        },q);
        await page.waitForTimeout(200);
      };
      await about(.58);
      expect((await bio.boundingBox())!.y).toBeCloseTo(start.y,0);
      await about(.66);
      const dot = page.locator('.pivot');
      await expect(dot).toBeVisible();
      const point = (await dot.boundingBox())!;
      const ring = (await page.locator('.focus-ring').boundingBox())!;
      expect(point.x + point.width/2).toBeCloseTo(ring.x + ring.width/2,0);
      expect(point.y + point.height/2).toBeCloseTo(ring.y + ring.height/2,0);
      await about(.73);
      await expect(bio).toHaveCSS('opacity','0');
      await expect(page.locator('#experience')).toHaveCSS('opacity','0');
      // The first sketch sits beside the work history on desktop.
      // Compact sketches follow the role they describe.
      if (width >= 1000) await about(1);
      else await page.locator('.mechanism').evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
      await expect(dot).toBeHidden();
      await expect(page.locator('#experience')).toHaveCSS('opacity','1');

      for (const paused of [false,true]) {
        if (paused) await page.locator('.ascii-toggle').click();
        await about(.02);
        if (paused) await expect(page.locator('.letter-flight')).toBeHidden();
        else {
          const ink = await lettering(page);
          expect(Math.min(ink.left,ink.right)).toBeGreaterThan(100000);
          expect(ink.gap).toBe(0);
        }
        const left = (await page.locator('.adam').boundingBox())!;
        const right = (await page.locator('.creator').boundingBox())!;
        expect(left.x + left.width).toBeLessThan(width / 2);
        expect(right.x).toBeGreaterThan(width / 2);
        const focus = (await page.locator('.focus-ring').boundingBox())!;
        expect(Math.abs(focus.x + focus.width/2 - width/2)).toBeLessThan(1);
        expect(Math.abs(focus.y + focus.height/2 - (height+head)/2)).toBeLessThan(1);
        await seek(page,.73);
        await expect(page.locator('.aperture')).toHaveCSS('opacity','1');
        if (width < 1000 && !paused) {
          const session = await page.context().newCDPSession(page);
          const swipe = async (direction: number) => {
            for (let i=0; i<9; i++) {
              await session.send('Input.dispatchTouchEvent', {
                type:i ? 'touchMove' : 'touchStart',
                touchPoints:[{x:width/2,y:height*(.55 + direction*(.12 - i*.03))}],
              });
            }
            await page.waitForTimeout(180);
            await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
            return page.evaluate(() => scrollY);
          };
          const before = await page.evaluate(() => scrollY);
          const ahead = await swipe(1);
          expect(ahead).toBeGreaterThan(before);
          expect(await swipe(-1)).toBeLessThan(ahead);
        }
      }
      await page.keyboard.press('Home');
      await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
      await page.locator('.contact-link').focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('.address')).toBeInViewport();
    });
  });
}

test('rotation and live motion changes preserve the reading chapter', async ({page}) => {
  await page.goto('/#about');
  await expect(page.locator('#about')).toHaveClass(/journey/, {timeout:12000});
  for (const [width,height] of [[390,844],[844,390],[1440,900]]) {
    await page.setViewportSize({width,height});
    await expect.poll(() => page.locator('#about').evaluate(el =>
      -el.getBoundingClientRect().top/el.clientHeight)).toBeCloseTo(.4,2);
    await expect(page.locator('.study-copy')).toHaveCSS('opacity','1');
  }
  await page.locator('.ascii-toggle').focus();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator(selector)).toHaveCount(0);
  await expect(page.locator('#about-title')).toBeInViewport();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await expect(page.locator('#about')).toHaveClass(/journey/);
  await expect(page.locator('.study-copy')).toHaveCSS('opacity','1');
});

test('a missing painting leaves both chapters in normal flow', async ({page}) => {
  await page.route('**/death-of-socrates*.webp', route => route.abort());
  const failed = page.waitForEvent('requestfailed', r => r.url().includes('death-of-socrates'));
  await page.goto('/#home');
  await failed;
  await expect(page.locator(selector)).toHaveCount(0);
  await expect(page.locator('.journey')).toHaveCount(0);
  await page.locator('.scroll-hint').click();
  await expect(page.locator('#about-title')).toBeInViewport();
});

test('loading David respects a wheel return to Home despite the About hash', async ({page}) => {
  await page.setViewportSize({width:1440, height:900});
  await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', {value:undefined}));
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  const pending = page.waitForRequest('**/david.*.js');
  await page.route('**/david.*.js', async route => {
    await held;
    await route.continue();
  });
  await page.goto('/#about');
  await pending;
  const offset = () => page.evaluate(() => scrollY);
  try {
    await expect.poll(offset).toBe(900);
    await page.mouse.move(850, 520);
    await page.mouse.wheel(0, -550);
    await expect.poll(offset).toBe(350);
    await expect(page.locator('html')).not.toHaveClass(/lenis-smooth/);
    await expect(page).toHaveURL(/#about$/);
  } finally {
    release();
  }
  await expect(page.locator('#home')).toHaveClass(/journey/, {timeout:15000});
  await expect(page.locator('.folio span')).toHaveText('01');
  expect(await offset()).toBe(350);
});

test('a delayed texture cannot reinstate the room after motion is disabled', async ({page}) => {
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/death-of-socrates*.webp', async route => {
    await held;
    await route.continue();
  });
  const pending = page.waitForRequest('**/death-of-socrates*.webp');
  await page.goto('/#home');
  await pending;
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.contact-link').click();
  await expect(page.locator('.address')).toBeInViewport();
  const loaded = page.waitForResponse('**/death-of-socrates*.webp');
  release();
  await (await loaded).finished();
  await page.waitForTimeout(350);
  await expect(page.locator('.journey')).toHaveCount(0);
  await expect(page.locator(selector)).toHaveCount(0);
  await expect(page.locator('.address')).toBeInViewport();
});

async function closing(page:Page, hall:number, contact = 0) {
  const target = await page.locator('#interlude').evaluate((el,[p,q]) => {
    const end = document.querySelector<HTMLElement>('#contact')!;
    const extra = end.offsetHeight-end.querySelector<HTMLElement>('.contact-page')!.offsetHeight;
    const top = el.getBoundingClientRect().top + scrollY + p*el.clientHeight + q*extra;
    scrollTo({top,behavior:'instant'});
    return top;
  }, [hall,contact]);
  await page.waitForTimeout(450);
  expect(Math.abs(await page.evaluate(()=>scrollY) - target)).toBeLessThan(1);
}

async function threshold(page:Page) {
  return page.locator('.miniature').evaluate(el => {
    const frame = el.getBoundingClientRect();
    const dot = document.querySelector('.thread circle')!.getBoundingClientRect();
    const word = document.querySelector('.socrates')!.getBoundingClientRect();
    return {
      x:frame.x, y:frame.y, width:frame.width, height:frame.height,
      center:frame.left+frame.width/2, name:word.left+word.width/2,
      tip:dot.y+dot.height/2, joint:Math.hypot(dot.x+dot.width/2-frame.x-frame.width/2,dot.y+dot.height/2-frame.y),
    };
  });
}

test('the name leads to the Socrates detail and returns to the same word', async ({page}) => {
  await page.goto('/#journal');
  await expect(page.locator('#interlude')).toHaveClass(/travel/,{timeout:15000});
  await expect(page.locator('.article-link').last()).toContainText('When Socrates Disappeared');
  await closing(page,-.037);
  const title = await threshold(page);
  expect(Math.abs(title.name-title.center)).toBeLessThan(1);
  expect(title.tip).toBeGreaterThan(title.y);
  const end = await page.locator('.thread path').evaluate((line:SVGPathElement) => {
    const p = line.getPointAtLength(line.getTotalLength());
    return [p.x,p.y];
  });
  expect(Math.hypot(end[0]-title.center,end[1]-title.tip)).toBeLessThan(1);
  await closing(page,-.0005);
  const before = await threshold(page);
  await expect(page.locator('.hall canvas')).toBeInViewport();
  const crop = {x:Math.round(before.center-75),y:Math.round(before.y+before.height/2-48),width:150,height:96};
  const sample = async () => sharp(await page.screenshot({clip:crop})).removeAlpha().raw().toBuffer();
  const original = await sample();
  await closing(page,0);
  const after = await threshold(page);
  expect(Math.abs(after.center-before.center)).toBeLessThan(1);
  expect(Math.abs(after.y-before.y)).toBeLessThan(1);
  expect(after.joint).toBeLessThan(1);
  expect(difference(original,await sample())).toBeLessThan(3);
  await expect(page.locator('.miniature')).toBeHidden();
  await closing(page,.08);
  expect((await threshold(page)).width).toBeGreaterThan(after.width);
  await closing(page,.18);
  await expect(page.locator('.thread')).toBeHidden();
  await closing(page,-.037);
  expect(await threshold(page)).toEqual(title);
  await closing(page,.06);
  await page.setViewportSize({width:1440,height:900});
  await expect.poll(()=>page.locator('#interlude').evaluate(el=>-el.getBoundingClientRect().top/el.clientHeight)).toBeCloseTo(.06,2);
  const enlarged = await threshold(page);
  const resized = await sharp(await page.screenshot({clip:{
    x:Math.round(enlarged.center)-30, y:Math.round(enlarged.y+enlarged.height/2)-30, width:60,height:60,
  }})).stats();
  expect(resized.channels[0].stdev).toBeGreaterThan(15);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.thread')).toBeHidden();
  await expect(page.locator('.tracing,.transferred,.awaiting-scan')).toHaveCount(0);
});

test('a different last article keeps the painted entrance independent of its title', async ({page}) => {
  await page.route('**/',async route => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<span class="socrates"[^>]*>Socrates<\/span>/,'the image');
    await route.fulfill({response,body:html});
  });
  await page.goto('/#journal');
  await expect(page.locator('.socrates')).toHaveCount(0);
  await expect(page.locator('#interlude')).toHaveClass(/travel/,{timeout:15000});
  await closing(page,-.01);
  await expect(page.locator('.thread path')).toHaveAttribute('d','');
  await expect(page.locator('.hall canvas')).toBeInViewport();
  await closing(page,.91);
  await expect(page.locator('.fresco-digits')).toBeVisible();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.fresco-digits,.travel,[data-backend]')).toHaveCount(0);
  await expect(page.locator('.measure-stage')).toBeInViewport();
});

test('a delayed Raphael scan preserves the paper projection and scroll position', async ({page}) => {
  const response = await page.request.get('/');
  const markup = await response.text();
  const scan = new URL(markup.match(/data-hall="([^"]+)"/)![1],response.url()).href;
  let release!: () => void;
  const gate = new Promise<void>(resolve=>{ release=resolve; });
  await page.route(scan,async route=>{ await gate; await route.continue(); });
  const pending = page.waitForRequest(scan);
  await page.goto('/#journal');
  await pending;
  await page.locator('#interlude').evaluate(el=>scrollTo({top:scrollY+el.getBoundingClientRect().top+innerHeight*.24,behavior:'instant'}));
  await expect(page.locator('.awaiting-scan')).toHaveCount(1);
  const y = await page.evaluate(()=>scrollY);
  const paper = await threshold(page);
  await expect(page.locator('.miniature')).toBeInViewport();
  release();
  await expect(page.locator('#interlude')).toHaveClass(/travel/,{timeout:15000});
  await expect(page.locator('.hall canvas')).toBeVisible();
  const room = await threshold(page);
  expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(1);
  for (const key of ['center','y','width','height'] as const) {
    expect(Math.abs(room[key]-paper[key])).toBeLessThan(1);
  }
});

for (const backend of ['webgpu','webgl2']) {
  test(backend + ' carries the Journal print through Raphael to the period and back', async ({page},info) => {
    test.slow();
    const errors:string[] = [];
    page.on('pageerror',e => errors.push(e.message));
    if (backend === 'webgl2') await page.addInitScript(() => Object.defineProperty(navigator,'gpu',{value:undefined}));
    await page.goto('/#journal');
    await expect(page.locator('#interlude')).toHaveClass(/travel/,{timeout:15000});
    const canvas = page.locator('.hall canvas');
    await closing(page,0);
    await expect(canvas).toHaveAttribute('data-backend',backend);
    const print = await threshold(page);
    const frame = await sharp(await page.screenshot({clip:{
      x:Math.round(print.center)-60,y:Math.round(print.y+print.height/2)-45,width:120,height:90,
    }})).stats();
    expect(frame.channels[0].stdev).toBeGreaterThan(15);
    // Match the actual face and counting hand against a 100 × 100 unit
    // square from the original scan before pulling back to the full room.
    await closing(page,.165);
    const view = (await canvas.boundingBox())!;
    const cx = view.x+view.width/2, cy = view.y+view.height/2;
    const side = Math.round(100*view.width/354);
    const detail = async () => sharp(await page.screenshot({clip:{
      x:Math.round(cx-side/2), y:Math.round(cy-side/2), width:side, height:side,
    }})).removeAlpha().raw().toBuffer();
    const socrates = await detail();
    const source = await sharp('src/assets/school-of-athens.jpg')
      .extract({left:415*3,top:490*3,width:300,height:300}).resize(side,side).raw().toBuffer();
    expect(difference(socrates,source)).toBeLessThan(12);
    await closing(page,.22);
    expect(difference(socrates,await detail())).toBeLessThan(2);
    await closing(page,.44);
    // Compare the writer’s knees, boots and stone block with the source.
    // A depth-tested foreground can lose this whole strip to the floor.
    const wide = (await canvas.boundingBox())!;
    const unit = wide.width/3840;
    const crop = 2677*unit-wide.height;
    const clip = {x:Math.round(wide.width/2-300*unit),y:Math.round(wide.y+2340*unit-.94*crop),
      width:Math.round(420*unit),height:Math.round(255*unit)};
    const writer = await sharp(await page.screenshot({clip})).removeAlpha().raw().toBuffer();
    const scan = await sharp('src/assets/school-of-athens.jpg')
      .extract({left:1620,top:2340,width:420,height:255}).resize(clip.width,clip.height,{fit:'fill'}).raw().toBuffer();
    expect(difference(writer,scan)).toBeLessThan(14);
    const pixels = async () => sharp(await page.screenshot({clip:{x:490,y:270,width:386,height:330}})).removeAlpha().raw().toBuffer();
    const steps = await pixels();
    // Compare the lower stair during the lateral move, where the seated
    // figures reveal the reconstruction. The camera must retrace this view.
    const stair = async () => sharp(await page.screenshot({clip:{
      x:Math.round(cx-310),y:Math.round(cy+80),width:620,height:220,
    }})).removeAlpha().raw().toBuffer();
    const originalStair = await stair();
    // Sample both banks of listeners before they pass out of frame.
    const listeners = async () => {
      const frame = await page.screenshot();
      return Buffer.concat(await Promise.all([120,920].map(left =>
        sharp(frame).extract({left,top:245,width:310,height:270}).removeAlpha().raw().toBuffer())));
    };
    await closing(page,.54);
    const banks = await listeners();
    await closing(page,.58);
    const passage = await stair();
    // Capture both shoulder boundaries at peak separation from the listeners.
    await closing(page,.60);
    const shoulders = await pixels();
    expect(difference(originalStair,passage)).toBeGreaterThan(15);
    await closing(page,.69);
    const pair = await pixels();
    expect(difference(steps,pair)).toBeGreaterThan(20);
    expect(pair.reduce((a,b)=>a+b,0)/pair.length).toBeLessThan(205);
    await page.screenshot({path:info.outputPath('raphael-'+backend+'.jpg'),quality:90});
    await closing(page,.716);
    expect(difference(pair,await pixels())).toBeLessThan(2);
    await closing(page,.9);
    const point = page.locator('.sight');
    const digits = page.locator('.fresco-digits');
    await expect(digits).toBeVisible();
    // Compare composited ink. Reading the live drawing buffer repeatedly
    // can switch Chrome's 2D rasterizer midway through the reverse pass.
    const marks = async () => sharp(await page.screenshot({clip:{
      x:view.x,y:view.y,width:view.width,height:view.height,
    }})).removeAlpha().raw().toBuffer();
    const lift = await marks();
    const faces = await pixels();
    await expect(canvas).toHaveCSS('clip-path','none');
    const paper = async (dx:number) => {
      const {channels} = await sharp(await page.screenshot({clip:{
        x:Math.round(cx+dx)-12,y:Math.round(cy)-120,width:24,height:80,
      }})).stats();
      return channels[0].mean;
    };
    // Isolate the underlying etching from the type printed over it.
    const ascii = page.locator('.ascii-toggle');
    await ascii.click();
    await expect(digits).toBeHidden();
    expect(difference(lift,await marks())).toBeGreaterThan(1);
    // The group survives as the surrounding wall becomes paper.
    expect(await paper(-450)).toBeGreaterThan(230);
    expect(await paper(450)).toBeGreaterThan(230);
    expect(await paper(-90)).toBeLessThan(225);
    expect(await paper(125)).toBeLessThan(225);
    await ascii.click();
    expect(difference(lift,await marks())).toBeLessThan(2);
    await closing(page,.952);
    const etching = await marks();
    expect(difference(etching,lift)).toBeGreaterThan(5);
    await closing(page,.999);
    await expect(digits).toBeHidden();
    const before = (await point.boundingBox())!;
    await expect(page.locator('#contact-title')).toBeInViewport();
    await expect(canvas).toBeHidden();
    await closing(page,1,.38);
    const seated = (await point.boundingBox())!;
    expect(seated.x).toBeGreaterThan(before.x+80);
    await expect(page.locator('.ink-drop')).toBeHidden();
    await closing(page,1,.536);
    const landing = (await point.boundingBox())!;
    expect(landing.x).toBeGreaterThan(seated.x);
    await closing(page,1,.55);
    await expect(page.locator('.ink-drop')).toBeVisible();
    const period = (await page.locator('.ink-drop').boundingBox())!;
    expect(Math.hypot(landing.x-period.x,landing.y-period.y)).toBeLessThan(1);
    await expect(point).toBeHidden();
    await page.keyboard.press('End');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollHeight-innerHeight-scrollY)).toBeLessThan(1);
    await expect(page.locator('.contact-actions')).toHaveCSS('opacity','1');
    await expect(page.locator('.seal')).toHaveCSS('opacity','1');
    await expect(page.getByRole('link',{name:'GitHub'})).toHaveAttribute('href','https://github.com/lainx86');
    await closing(page,1,.38);
    expect(await point.boundingBox()).toEqual(seated);
    await closing(page,.999);
    expect(await point.boundingBox()).toEqual(before);
    await closing(page,.952);
    expect(difference(etching,await marks())).toBeLessThan(2);
    await closing(page,.9);
    expect(difference(lift,await marks())).toBeLessThan(2);
    expect(difference(faces,await pixels())).toBeLessThan(2);
    await closing(page,.69);
    expect(difference(pair,await pixels())).toBeLessThan(3);
    await closing(page,.60);
    expect(difference(shoulders,await pixels())).toBeLessThan(3);
    await closing(page,.58);
    expect(difference(passage,await stair())).toBeLessThan(3);
    await closing(page,.54);
    expect(difference(banks,await listeners())).toBeLessThan(3);
    await closing(page,.44);
    expect(difference(steps,await pixels())).toBeLessThan(3);
    await closing(page,.165);
    expect(difference(socrates,await detail())).toBeLessThan(2);
    if (backend === 'webgl2') {
      await canvas.evaluate((el:HTMLCanvasElement) => el.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
      await expect(page.locator('.travel')).toHaveCount(0);
      await expect(page.locator('.measure-stage')).toBeInViewport();
    } else {
      await page.emulateMedia({reducedMotion:'reduce'});
      await expect(page.locator('.travel')).toHaveCount(0);
      await expect(page.locator('.measure-stage')).toBeInViewport();
    }
    expect(errors).toEqual([]);
  });
}

for (const [width, height] of [[1440,900], [390,844], [844,390]]) {
  test(`direct Contact opens on the real period without waiting for either room at ${width} × ${height}`, async ({page}) => {
    await page.setViewportSize({width, height});
    await page.goto('/#contact');
    await expect(page.locator('.ink-drop')).toBeInViewport();
    await expect(page.locator('.sight')).toBeHidden();
    await expect(page.locator('.address')).toBeInViewport();
    await expect(page.locator('.contact-actions')).toHaveCSS('opacity','1');
    await expect(page.locator('[data-backend]')).toHaveCount(0);
    await expect(page.locator('.folio span')).toHaveText('08');
  });
}

test('the compact detail clears the caption and the blue point lands at the period', async ({page}) => {
  test.slow();
  await page.setViewportSize({width:390,height:844});
  await page.goto('/#interlude');
  await expect(page.locator('.hall canvas')).toBeInViewport({timeout:15000});
  await expect(page.locator('.thread')).toBeHidden();
  for (const [width,height] of [[390,844],[844,390],[915,501],[999,679]]) {
    await page.setViewportSize({width,height});
    // Wait for the resized camera before seeking within its new scroll range.
    await expect.poll(()=>page.locator('.hall canvas').evaluate((canvas:HTMLCanvasElement)=>canvas.width)).toBe(width);
    await closing(page,.004);
    await expect(page.locator('.thread')).toBeVisible();
    const print = await threshold(page);
    const caption = (await page.locator('#interlude figcaption').boundingBox())!;
    expect(caption.y).toBeGreaterThan(print.y+print.height);
    expect(caption.y+caption.height).toBeLessThan(height);
    await closing(page,.053);
    expect((await threshold(page)).width).toBeGreaterThan(print.width);
    await closing(page,.9);
    await expect(page.locator('.fresco-digits')).toBeVisible();
    await expect(page.locator('.sight')).toBeInViewport();
    await closing(page,1,.536);
    const dot = (await page.locator('.sight').boundingBox())!;
    await closing(page,1,.55);
    const period = (await page.locator('.ink-drop').boundingBox())!;
    expect(Math.hypot(period.x-dot.x,period.y-dot.y)).toBeLessThan(1);
    await closing(page,.62);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
});

test('the shared camera survives rotation, native touch, contact focus and Back to top', async ({browser}) => {
  test.slow();
  const page = await browser.newPage({hasTouch:true,viewport:{width:390,height:844}});
  await page.goto('/#interlude');
  const canvas = page.locator('.hall canvas');
  await expect(canvas).toBeInViewport({timeout:15000});
  await closing(page,.62);
  const session = await page.context().newCDPSession(page);
  for (const direction of [1,-1]) {
    const before = await page.evaluate(()=>scrollY);
    for(let i=0;i<9;i++) await session.send('Input.dispatchTouchEvent',{
      type:i?'touchMove':'touchStart',touchPoints:[{x:180,y:420+direction*(120-i*30)}],
    });
    await page.waitForTimeout(200);
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    expect(((await page.evaluate(()=>scrollY))-before)*direction).toBeGreaterThan(0);
  }
  for (const [width,height] of [[844,390],[1440,900],[390,844]]) {
    await closing(page,.66);
    await page.setViewportSize({width,height});
    await expect.poll(()=>page.locator('#interlude').evaluate(el=>-el.getBoundingClientRect().top/el.clientHeight)).toBeCloseTo(.66,2);
    await closing(page,1,.536);
    const point = (await page.locator('.sight').boundingBox())!;
    const dot = (await page.locator('.ink-drop').boundingBox())!;
    expect(Math.hypot(point.x-dot.x,point.y-dot.y)).toBeLessThan(1);
  }
  await closing(page,.97);
  await expect(page.locator('.fresco-digits')).toBeHidden();
  const shared = await canvas.elementHandle();
  await page.locator('.address').focus();
  await expect(page.locator('.address')).toBeInViewport();
  await expect(page.locator('.contact-actions')).toHaveCSS('opacity','1');
  await page.getByRole('link',{name:'Back to top'}).click();
  await expect(page.locator(selector)).toBeInViewport({timeout:15000});
  await expect(page.locator('[data-backend]')).toHaveCount(1);
  await expect(page.locator(selector)).toHaveCSS('clip-path','none');
  await expect(page.locator('.fresco-digits')).toBeHidden();
  expect(await page.locator(selector).evaluate((el,original)=>el===original,shared)).toBe(true);
  await expect(page.locator('.sight')).toBeHidden();
  await page.locator('.contact-link').click();
  await expect(page.locator('.address')).toBeInViewport();
  await expect(page.locator('.seal')).toHaveCSS('opacity','1');
  await page.close();
});

test('the original stone patches still work without the generated steps', async ({page}) => {
  await page.route('**/athens-steps*.webp',route=>route.abort());
  await page.goto('/#interlude');
  await expect(page.locator('#interlude')).toHaveClass(/travel/,{timeout:15000});
  await closing(page,.58);
  await expect(page.locator('.hall canvas')).toBeInViewport();
  await closing(page,.9);
  await expect(page.locator('.fresco-digits')).toBeVisible();
});

test('a missing fresco keeps the original perspective study and contact links', async ({page}) => {
  await page.route('**/school-of-athens*.webp',route=>route.abort());
  const warning = page.waitForEvent('console',message=>message.text().includes('Hall unavailable'));
  await page.goto('/#interlude');
  await warning;
  await expect(page.locator('.travel')).toHaveCount(0);
  await expect(page.locator('.measure-stage')).toBeInViewport();
  await page.locator('.contact-link').click();
  await expect(page.locator('.address')).toBeInViewport();
});

test('a Contact hash during a motion change wins over restoring the printed Interlude', async ({page}) => {
  await page.route('**/raphael.*.js',route=>route.abort());
  const failed = page.waitForEvent('console',message=>message.text().includes('Hall unavailable'));
  await page.goto('/#journal');
  await failed;
  await page.locator('#interlude').evaluate(el=>el.scrollIntoView({behavior:'instant'}));
  await expect(page.locator('.folio span')).toHaveText('07');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#contact');
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  await expect(page.locator('.address')).toBeInViewport();
  await expect(page.locator('.folio span')).toHaveText('08');
});

test('a late hall module cannot move Contact after motion is disabled', async ({page}) => {
  const module = '**/raphael.*.js';
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  await page.route(module, async route => {
    await held;
    await route.continue();
  });
  const pending = page.waitForRequest(module);
  await page.goto('/#interlude');
  await pending;
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('.contact-link').click();
  await expect(page.locator('.address')).toBeInViewport();
  const response = page.waitForResponse(module);
  release();
  await (await response).finished();
  await page.waitForTimeout(350);
  await expect(page.locator('.travel, [data-backend]')).toHaveCount(0);
  await expect(page.locator('.address')).toBeInViewport();
});

test('the binary layer clears the entire capped buffer before Contact on wide screens', async ({page},info) => {
  test.slow();
  await page.setViewportSize({width:1910,height:953});
  await page.goto('/#interlude');
  await expect(page.locator('#interlude')).toHaveClass(/travel/,{timeout:15000});
  const layer = page.locator('.fresco-digits');
  await closing(page,.44);
  await page.screenshot({path:info.outputPath('wide-hall.jpg'),quality:92});
  for (const x of [0,1910-32]) {
    const edge = await sharp(await page.screenshot({clip:{
      x,y:400,width:32,height:180,
    }})).stats();
    expect(edge.channels[0].stdev).toBeGreaterThan(10);
  }
  const coverage = () => layer.evaluate((el:HTMLCanvasElement) => {
    const {width,height} = el;
    const pixels = el.getContext('2d')!.getImageData(0,0,width,height).data;
    let total = 0, outer = 0;
    for (let i=0;i<width*height;i++) {
      if (!pixels[i*4+3]) continue;
      total++;
      if (i%width > width*.8 || i > width*height*.8) outer++;
    }
    return {total,outer};
  });
  await closing(page,.86);
  await expect(layer).toBeVisible();
  await expect.poll(async () => (await coverage()).outer).toBeGreaterThan(100);
  const first = await coverage();
  await closing(page,.9);
  await closing(page,.94);
  await closing(page,1,.23);
  await expect(layer).toBeHidden();
  expect((await coverage()).total).toBe(0);
  await expect(page.locator('.sight')).toBeInViewport();
  await closing(page,.86);
  await expect(layer).toBeVisible();
  await expect.poll(async () => Math.abs((await coverage()).outer-first.outer)).toBeLessThan(first.outer*.05);
});
