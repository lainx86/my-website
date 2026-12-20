import { expect, test, type Page } from '@playwright/test';

test.use({
  viewport: { width: 1440, height: 900 },
  launchOptions: { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] },
});

async function seek(page: Page, section: string, fraction: number) {
  await page.locator(section).evaluate(async (el, progress) => {
    const top = scrollY + el.getBoundingClientRect().top + progress * el.clientHeight;
    scrollTo({ top, behavior: 'instant' });
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  }, fraction);
}

test('the gap becomes the delivery mark, then the proofreader’s mark, in either direction',async ({page})=>{
  await page.goto('/#about');
  await expect(page.locator('#about')).toHaveClass(/journey/,{timeout:15000});
  const dot = page.locator('.pivot');
  const record = page.locator('.mechanism .record');
  await seek(page,'#about',.88);
  await expect(page.locator('body > canvas')).toBeVisible();
  await seek(page,'#about',.985);
  const check = async () => {
    await expect(dot).toBeInViewport();
    const point = (await dot.boundingBox())!;
    const plate = (await page.locator('.mechanism').boundingBox())!;
    expect(Math.hypot(point.x+point.width/2-plate.x-plate.width/2,
      point.y+point.height/2-plate.y-plate.height*84/370)).toBeLessThan(1);
    await expect(record).toBeHidden();
  };
  await check();
  await seek(page,'#experience',0);
  await expect(dot).toBeHidden();
  await expect(record).toBeVisible();
  await expect(page.locator('body > canvas')).toHaveCount(0);
  const pose = async (p:number)=>{
    await seek(page,'#experience',p);
    return page.evaluate(()=>['.mechanism .record','.parcel','.editor'].map(s=>{
      const b=document.querySelector(s)!.getBoundingClientRect();
      return [b.left+b.width/2,b.bottom];
    }));
  };
  const harbour = page.locator('.delivery figcaption');
  const letter = page.locator('.letter figcaption');
  const proof = page.locator('.proof');
  const stop=await pose(.19);
  await expect(harbour).toBeVisible();
  await expect(letter).toBeHidden();
  await expect(page.locator('.mechanism image')).toHaveAttribute('href',/vermeer-delft.*webp/);
  await expect(proof.locator('image')).toHaveAttribute('href',/vermeer-writing.*webp/);
  expect(stop).toEqual(await pose(.24));
  const retry=await pose(.32);
  expect(retry[0][1]).toBeLessThan(stop[0][1]);
  expect(Math.abs(retry[0][0]-retry[1][0])).toBeLessThan(1);
  const delivered=await pose(.41);
  expect(delivered[0][0]).toBeGreaterThan(stop[0][0]+100);
  await pose(.50);
  await expect(page.locator('.editor')).toHaveAttribute('cx','183');
  await expect(page.locator('.editor')).toHaveAttribute('cy','425');
  await pose(.53);
  const aperture = await proof.evaluate(el=>getComputedStyle(el).clipPath);
  expect(aperture).toContain('circle(');
  const correction=await pose(.59);
  await expect(proof).toHaveCSS('clip-path','none');
  await expect(harbour).toBeHidden();
  await expect(letter).toBeVisible();
  await expect(record).toBeHidden();
  await expect(page.locator('.editor')).toBeVisible();
  await pose(.74);
  await expect(page.locator('.editor')).toHaveAttribute('cx','374');
  expect(await pose(.59)).toEqual(correction);
  await pose(.53);
  await expect(proof).toHaveCSS('clip-path',aperture);
  expect(await pose(.32)).toEqual(retry);
  expect(await pose(.19)).toEqual(stop);
  await seek(page,'#about',.985);
  await check();
});

for(const [width,height] of [[390,844],[844,390]]) {
  test(`each role precedes its own painting at ${width} × ${height}`,async({page})=>{
    await page.setViewportSize({width,height});
    await page.goto('/#about');
    await expect(page.locator('#about')).toHaveClass(/journey/,{timeout:15000});
    await seek(page,'#about',.86);
    await expect(page.locator('.pivot')).toBeVisible();
    await seek(page,'#experience',.3);
    await expect(page.locator('#experience')).toHaveCSS('opacity','1');
    await expect(page.locator('.pivot')).toBeHidden();
    const positions = await page.evaluate(()=>['.chronicle li','.mechanism','.chronicle li:nth-child(2)','.proof']
      .map(s=>document.querySelector(s)!.getBoundingClientRect().top));
    expect(positions).toEqual([...positions].sort((a,b)=>a-b));
    await seek(page,'#about',.86);
    await expect(page.locator('.pivot')).toBeVisible();
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect(page.locator('body > canvas')).toHaveCount(0);
    await expect(page.locator('.mechanism .record')).toBeVisible();
  });
}
