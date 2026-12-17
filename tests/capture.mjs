import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const target = process.env.BASE_URL || 'http://127.0.0.1:4321';
const args = process.argv.slice(2);
const [width, height] = (args.shift() || "1440x900").split("x").map(Number);
const page = await browser.newPage({
  viewport: {width, height},
  reducedMotion: process.env.REDUCE ? "reduce" : "no-preference",
  deviceScaleFactor: Number(process.env.DPR || 1),
  hasTouch: width < 800,
  isMobile: width < 800,
});
page.on("pageerror", e=>console.log(e));
page.on("console", msg=>{if(["error","warning"].includes(msg.type())) console.log(msg.text())});
await page.goto(target + (process.env.URL_PATH || "/"),{waitUntil:"networkidle"});
await page.waitForTimeout(Number(process.env.DELAY || 2200));
if (!args.length) args.push('home');
for (const section of args) {
  if (section === 'social') {
    await page.setViewportSize({width:1200, height:630});
    await page.addStyleTag({content: `
      .masthead, .hero-intro, .scroll-hint, .folio, figcaption { display:none !important }
      .hero-stage { padding:0 !important; }
      .hero-body { height:630px; padding:0 !important; }
      .hero h1 { font-size:152px !important; margin-bottom:0 !important; }
      .hero .plate { width:584px !important; }
      .profession { font-size:19px !important; }
    `});
    await page.waitForSelector('.muse.ready');
    await page.screenshot({path:'public/images/compass-mark.jpg', quality:92});
    continue;
  }
  if (section !== 'home' && section !== 'full') {
    const [name,offset] = section.split('+');
    await page.locator('#'+name).evaluate((el,offset) => {
      if (offset === undefined) el.scrollIntoView({behavior:'instant'});
      else window.scrollTo({top:el.getBoundingClientRect().top + scrollY + Number(offset), behavior:'instant'});
    }, offset);
    await page.waitForTimeout(1600);
  }
  const path = 'test-results/' + (process.env.URL_PATH?.split('/')[2] || '')+section+'-'+width+'.png';
  await page.screenshot({path,fullPage:section==='full'});
  console.log(path, await page.evaluate(()=>[window.scrollY, document.documentElement.scrollWidth]));
}
await browser.close();
