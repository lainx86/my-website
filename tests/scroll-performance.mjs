// Run separately from Playwright against a production preview.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(() => Object.defineProperty(navigator,'gpu',{value:undefined}));
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  await page.goto((process.env.BASE_URL || 'http://127.0.0.1:4321')+'/#home');
  await page.waitForSelector('.aperture canvas[data-backend="webgl2"]');
  console.log(browser.version());
  for (const [name,selector,a,b,ready] of [
    ['Home','#home',.22,.89,'.aperture canvas'],
    ['Book','#projects',.09,.28,'.turn-layer canvas'],
    ['Leaves','.binding-cut',.06,.36,'.binding-cut canvas'],
    ['Tear','.binding-cut',.45,.85,'.binding-cut canvas'],
    ['Hall','#interlude',.25,.92,'.hall canvas'],
  ]) {
    const seek = async () => page.locator(selector).evaluate((el,a)=>{
      const extra = el.matches('.binding-cut') ? innerHeight : 0;
      const start = el.offsetTop-extra, distance=el.offsetHeight+extra;
      scrollTo(0,start+a*distance);
      return {start,distance};
    },a);
    await seek();
    if (name==='Hall') await page.waitForSelector('#interlude.travel');
    const range=await seek();
    await page.waitForSelector(ready);
    await page.waitForTimeout(750);
    const before = await metrics();
    const intervals = await page.evaluate(async ({start,distance,a,b})=>{
      const stamps=[];
      for(let i=0;i<=40;i++){
        stamps.push(await new Promise(requestAnimationFrame));
        scrollTo(0,start+distance*(a+(b-a)*(1-Math.abs(i-20)/20)));
      }
      return stamps.slice(1).map((v,i)=>v-stamps[i]).sort((x,y)=>x-y);
    },{...range,a,b});
    const after = await metrics();
    const delta = key => after[key]-before[key];
    console.log(name, {median: +intervals[19].toFixed(1),p95:+intervals[37].toFixed(1),
      layouts:delta('LayoutCount'),styles:delta('RecalcStyleCount'),scriptMs:Math.round(delta('ScriptDuration')*1000)});
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
