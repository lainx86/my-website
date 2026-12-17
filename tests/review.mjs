// Run against a production preview without concurrent browser tests.
import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base = process.env.BASE_URL || 'http://127.0.0.1:4321';
const output = process.argv[2] || 'test-results/review';
await mkdir(output, {recursive:true});
const browser = await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
const report = {browser:browser.version(), views:[]};
try {
  for (const [width,height] of [[1440,900],[390,844],[844,390]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<1000,deviceScaleFactor:1});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Performance.enable');
    async function metrics() {
      const {metrics} = await cdp.send('Performance.getMetrics');
      return Object.fromEntries(metrics.map(({name,value})=>[name,value]));
    }
    await page.addInitScript(() => {
      Object.defineProperty(navigator,'gpu',{value:undefined});
      const gl = WebGL2RenderingContext.prototype;
      window.reviewObjects = {};
      for (const kind of ['Texture','Buffer','Program']) {
        const live = new WeakSet();
        window.reviewObjects[kind] = 0;
        for (const action of ['create','delete']) {
          const name = action + kind;
          const original = gl[name];
          gl[name] = function(...args) {
            const result = original.apply(this,args);
            if (result && action === 'create') {
              live.add(result);
              window.reviewObjects[kind]++;
            } else if (action === 'delete' && live.delete(args[0])) window.reviewObjects[kind]--;
            return result;
          };
        }
      }
      new MutationObserver((_,observer) => {
        if (document.querySelector('.aperture canvas')) {
          window.readyAt = performance.now();
          observer.disconnect();
        }
      }).observe(document,{childList:true,subtree:true});
    });
    await page.goto(base+'/#home');
    await page.waitForSelector('.aperture canvas[data-backend="webgl2"]');
    const view = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource');
      const js = resources.filter(r => r.name.endsWith('.js'));
      return {width:innerWidth,height:innerHeight,load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
        fcp:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,ready:Math.round(window.readyAt),
        initialJS:js.filter(r=>!/(studio|david)\./.test(r.name)).reduce((n,r)=>n+r.decodedBodySize,0)};
    });
    report.views.push(view);
    await page.waitForTimeout(400);
    if (width === 1440) {
      await page.evaluate(() => {
        window.reviewWheel = [];
        window.addEventListener('wheel', () => {
          const t = performance.now();
          const record = () => window.reviewWheel.push([Math.round(performance.now()-t),scrollY]);
          window.addEventListener('scroll',record);
          setTimeout(()=>window.removeEventListener('scroll',record),1150);
        },{once:true});
      });
      await page.mouse.wheel(0,250);
      await page.waitForTimeout(1200);
      view.wheel = await page.evaluate(()=>[window.reviewWheel[0],window.reviewWheel.at(-1)]);
    }
    const seek = async (id,p) => {
      await page.locator('#'+id).evaluate((el,p) => {
        const travel = el.id === 'contact' ? el.offsetHeight-el.firstElementChild.offsetHeight : el.offsetHeight;
        scrollTo({top:el.offsetTop+travel*p,behavior:'instant'});
      },p);
      await page.waitForTimeout(280);
    };
    async function sample(id,from,to) {
      await seek(id,from);
      const before = await metrics();
      const frames = await page.evaluate(async ({id,from,to}) => {
        const el = document.getElementById(id);
        const height = el.offsetHeight - (id === 'contact' ? el.firstElementChild.offsetHeight : 0);
        const top = el.offsetTop;
        const stamps = [];
        for(let i=0;i<=50;i++) {
          stamps.push(await new Promise(requestAnimationFrame));
          const p = from + (to-from)*(1-Math.abs(i-25)/25);
          scrollTo({top:top+height*p,behavior:'instant'});
        }
        return stamps.slice(1).map((stamp,i)=>Math.round((stamp-stamps[i])*10)/10).sort((a,b)=>a-b);
      },{id,from,to});
      const after = await metrics();
      return {median:frames[24],p95:frames[47],layouts:after.LayoutCount-before.LayoutCount};
    }
    view.home = await sample('home',.22,.89);
    view.home.buffer = await page.locator('.aperture canvas').evaluate(canvas=>[canvas.width,canvas.height]);
    const chapters = {home:.42,about:.45,experience:.35,projects:.48,skills:.52,journal:.32,interlude:.69,contact:1};
    for (const [id,p] of Object.entries(chapters)) {
      if (id === 'interlude') await page.waitForSelector('#interlude.travel');
      await seek(id,width < 1000 && ['experience','projects','skills','journal'].includes(id) ? 0 : p);
      await page.screenshot({path:output+'/'+width+'-'+id+'.jpg',quality:86});
    }
    await page.waitForSelector('.hall canvas[data-backend="webgl2"]',{state:'attached'});
    view.hall = await sample('interlude',.25,.92);
    view.contact = await sample('contact',.14,.79);
    view.travel = await page.evaluate(() => document.querySelector('#contact').offsetTop +
      document.querySelector('#contact').offsetHeight-document.querySelector('.contact-page').offsetHeight);
    view.resources = await page.evaluate(() => {
      const assets = performance.getEntriesByType('resource');
      return {decodedJS:assets.filter(r=>r.name.endsWith('.js')).reduce((sum,r)=>sum+r.decodedBodySize,0),
        images:assets.filter(r=>/\.(webp|jpg|svg)$/.test(r.name)).reduce((sum,r)=>sum+r.encodedBodySize,0)};
    });
    view.roundTrips = [];
    for(let i=0;i<2;i++) {
      await seek('home',.44);
      await page.waitForSelector('.aperture canvas');
      await seek('interlude',.57);
      await page.waitForSelector('.hall canvas');
      view.roundTrips.push(await page.evaluate(()=>window.reviewObjects));
    }
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForSelector('[data-backend]',{state:'detached'});
    await page.waitForTimeout(300);
    view.released = await page.evaluate(()=>window.reviewObjects);
    await page.screenshot({path:output+'/'+width+'-still.jpg',quality:86});
    assert.deepEqual(view.roundTrips[0],view.roundTrips[1]);
    assert.deepEqual(view.released,{Texture:0,Buffer:0,Program:0});
    assert.deepEqual(errors,[]);
    await page.close();
    console.log(view);
    await writeFile(output+'/metrics.json',JSON.stringify(report,null,2)+'\n');
  }
} finally {
  await browser.close();
}
