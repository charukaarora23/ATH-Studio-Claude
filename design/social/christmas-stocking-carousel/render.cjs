const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const dir = __dirname;
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }).catch(() => chromium.launch({ args: ['--no-sandbox'] }));
  const page = await browser.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(dir, 'carousel.html'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  for (const id of ['s1', 's2', 's3', 's4']) {
    await page.locator('#' + id).screenshot({ path: path.join(dir, `slide-${id.slice(1)}.png`) });
  }
  await browser.close();
  console.log('done');
})();
