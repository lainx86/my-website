// Export the same résumé visitors can read and a plate from the live renderer.
import { chromium } from 'playwright';
import sharp from 'sharp';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const target = process.env.BASE_URL || 'http://127.0.0.1:4321';
try {
  const page = await browser.newPage({ viewport: {width:1440, height:1080}, reducedMotion:'reduce' });
  await page.emulateMedia({media:'print'});
  await page.goto(target + '/resume/');
  await page.locator('.resume').waitFor();
  await page.evaluate(async () => {
    document.querySelectorAll('.resume a[href^="/"]').forEach(link => link.removeAttribute('href'));
    await document.fonts.ready;
  });
  await page.pdf({path:'public/feby-syarief.pdf', preferCSSPageSize:true, tagged:true});

  await page.emulateMedia({media:'screen'});
  await page.goto(target + '/');
  await page.locator('.tableau .print.ready').last().waitFor();
  await page.addStyleTag({content:`
    .masthead, .hero-copy, .scroll-hint, .folio, .hero figcaption { display:none !important }
    .hero, .hero-body { width:100%; height:100vh; display:grid; padding:0 !important; place-items:center; grid-template-columns:1fr !important; width:100% !important; max-width:none !important }
    .hero .plate { width:1100px; }
    astro-dev-toolbar { display:none !important }
  `});
  await page.waitForFunction(() => document.querySelector('.muse canvas').width >= 1000);
  await sharp(await page.screenshot()).webp({quality:90}).toFile('public/images/compass-plate.webp');
} finally {
  await browser.close();
}
