// Render Formats posts to PNGs for review.  node tools/render-formats.cjs <outDir> [postId ...]   (no ids = every post)
// Needs the studio served on :8765 (cd site/post-studio && python3 -m http.server 8765). Writes <id>-<n>.png per slide/frame
// at full size and <id>-sheet.png (all slides scaled). Prints text-box overlaps it finds.
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path');
const out = process.argv[2] || '.'; const want = process.argv.slice(3); fs.mkdirSync(out, {recursive: true});
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({viewport: {width: 1200, height: 1000}}); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route('**/api/**', r => r.fulfill({json: {}}));
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
  const ids = await p.evaluate(w => FMT_POSTS.map(x => x.id).filter(id => !w.length || w.includes(id)), want);
  for (const id of ids) {
    // first pass loads natural sizes, second pass renders with them
    for (let pass = 0; pass < 2; pass++) await p.evaluate(id => { FMTVIEW = {id}; const P = FMT_POSTS.find(x => x.id === id); window.__S = [...(P.slides ? P.slides() : []), ...(P.frames ? P.frames().map(s => ({h: 1920, ...s})) : []), ...(P.reel ? P.reel().map(s => ({h: 1920, ...s})) : [])]; window.__S.forEach(s => { const d = document.createElement('div'); d.innerHTML = slideNode(s); d.querySelectorAll('[style*=background-image]').forEach(() => {}); }); }, id), await p.waitForTimeout(1200);
    const n = await p.evaluate(() => window.__S.length);
    for (let j = 0; j < n; j++) {
      const h = await p.evaluate(j => window.__S[j].h || 1350, j);
      await p.setViewportSize({width: 1080, height: h});
      const ov = await p.evaluate(j => { document.querySelectorAll('#fmshot').forEach(x => x.remove()); const d = document.createElement('div'); d.id = 'fmshot';
        d.style.cssText = `position:fixed;left:0;top:0;z-index:999999;width:1080px;height:${window.__S[j].h || 1350}px;overflow:hidden`; d.innerHTML = slideNode(window.__S[j]); document.body.appendChild(d);
        const t = [...d.querySelectorAll('.a')].filter(e => e.textContent.trim() && getComputedStyle(e).display !== 'none').map(e => [e.textContent.trim().slice(0, 30), e.getBoundingClientRect()]);
        const hits = []; for (let a = 0; a < t.length; a++) for (let c = a + 1; c < t.length; c++) { const A = t[a][1], B = t[c][1]; if (A.left < B.right - 2 && B.left < A.right - 2 && A.top < B.bottom - 2 && B.top < A.bottom - 2) hits.push(t[a][0] + ' × ' + t[c][0]); }
        const off = t.filter(x => x[1].right > 1082 || x[1].bottom > (window.__S[j].h || 1350) + 2).map(x => 'off-canvas: ' + x[0]); return [...hits, ...off]; }, j);
      await p.waitForTimeout(500); await p.screenshot({path: path.join(out, `${id}-${j + 1}.png`)});
      if (ov.length) console.log(id, 'slide', j + 1, 'OVERLAP/OFF', ov.join(' | '));
    }
    await p.evaluate(() => document.querySelectorAll('#fmshot').forEach(x => x.remove()));
    // sheet
    await p.setViewportSize({width: 1400, height: 1000});
    await p.evaluate(() => { const d = document.createElement('div'); d.id = 'fmsheet'; d.style.cssText = 'position:absolute;left:0;top:0;z-index:999999;background:#777;display:flex;flex-wrap:wrap;gap:8px;padding:8px;width:1384px';
      d.innerHTML = window.__S.map(s => { const h = s.h || 1350; return `<div style="width:324px;height:${Math.round(h * .3)}px;overflow:hidden;position:relative;flex:none"><div style="transform:scale(.3);transform-origin:0 0;width:1080px;height:${h}px">${slideNode(s)}</div></div>`; }).join(''); document.body.appendChild(d); window.scrollTo(0, 0); });
    await p.waitForTimeout(1200); await p.locator('#fmsheet').screenshot({path: path.join(out, `${id}-sheet.png`)}); await p.evaluate(() => document.getElementById('fmsheet').remove());
    console.log('rendered', id, n);
  }
  console.log('errors', errs.length ? errs : 'none'); await b.close();
})();
