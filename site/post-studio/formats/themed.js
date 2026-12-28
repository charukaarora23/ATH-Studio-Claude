/* ATH Post Studio · FORMATS · Themed artists v3 (owner's reference: @tsz.arts "Studios", 2,772 likes; Dec 4 2026).
   One theme, many artists. Cover = one artist's short quote on the theme over their portrait, signed with their name.
   Then one artist per slide: the photograph WHOLE in a thin white frame, centred, over a dimmed, blurred copy of itself
   (the reference's look), the artist's name big at the bottom left, an optional one-line true fact, the credit.
   Ends on the easy question and the newsletter slide. Reel: the approved basic edit (picture whole + still on its blur,
   the name and line below it, slow dissolves, music, no voice).
   Data: docs/series/themed-*.json -> python3 tools/themed-data.py -> formats/data/themed.js (window.THEMED). Prefix th3. */

const TH3_SH = 'text-shadow:0 2px 6px rgba(0,0,0,.45),0 0 44px rgba(0,0,0,.6)';
const th3Bg = (im, slot) => `<div class="a" data-rbg style="inset:-60px;background-image:url(${bkPic(slot, im.path)});background-size:cover;background-position:center;filter:blur(30px) brightness(.5) saturate(.85)"></div>`;
function th3Frame(im, slot, box, reveal){
  const u = bkPic(slot, im.path), n = im.w ? bkFitBox({w: im.w, h: im.h}, box.w, box.h) : fmFit(u, box.w, box.h), x = Math.round(box.x + (box.w - n.w) / 2), y = Math.round(box.y + (box.h - n.h) / 2);
  return {x, y, w: n.w, h: n.h, html: `<div class="a img" data-slot="${slot}"${reveal ? ' data-reveal="1"' : ''} data-nolabel style="left:${x}px;top:${y}px;width:${n.w}px;height:${n.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center;outline:6px solid #FFFFFF;outline-offset:0"></div>`};
}
const th3Cred = (im, top) => { if (!im) return ''; const t = String(im.title || '').replace(/\s*\(.*$/, ''); const c = im.kind === 'photo' ? `Photo: ${im.artist && !/unknown/i.test(im.artist) ? im.artist : 'photographer unknown'}${im.date ? ', ' + im.date : ''}` : `${t}${im.artist ? ', ' + im.artist : ''}${im.date ? ', ' + im.date : ''}`;
  return `<p class="a" style="${CR_HIDE}left:72px;right:72px;top:${top}px;${T_REG};font-size:19px;line-height:1.25;color:rgba(255,255,255,.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${TH3_SH}">${esc(c)}</p>`; };
const th3Top = (T, last) => `<p class="a cn" style="left:72px;top:64px;color:#FFFFFF;${TH3_SH}">Arts to Hearts Project</p>${last ? '' : `<p class="a" style="right:72px;top:44px;${T_REG};font-size:54px;line-height:1;color:#FFFFFF">&rarr;</p>`}`;

function th3Slides(T){
  const S = [], c = T.cover;
  { const q = `<p style="${T_MED};font-weight:600;font-size:${c.quote.length > 90 ? 64 : 76}px;line-height:1.06;letter-spacing:-.025em;color:#FFFFFF;text-indent:-.4em;${TH3_SH}">“${esc(c.quote)}”</p><p style="${BASK};font-style:italic;font-size:44px;color:#FFFFFF;margin-top:24px;${TH3_SH}">${esc(c.name)}</p>`, h = stH(q, 900);
    const pic = c.image.kind === 'photo' ? `<div class="a img" data-slot="th3_${T.id}_c" data-nolabel style="inset:0;background-image:url(${bkPic(`th3_${T.id}_c`, c.image.path)});background-size:cover;background-position:center 25%"></div><div class="a" style="inset:0;background:rgba(20,9,12,.18)"></div>`
      : `${th3Bg(c.image, `th3_${T.id}_c`)}${th3Frame(c.image, `th3_${T.id}_c`, {x: 140, y: 150, w: 800, h: 1350 - 150 - h - 150}).html}`;
    S.push({bg: FC.ink, html: `${pic}${th3Top(T)}${ivMono('white', 'right:52px;top:110px;width:112px;height:63px')}<p class="a" style="left:72px;top:110px;${T_MED};font-size:30px;letter-spacing:.14em;text-transform:uppercase;color:#FFFFFF;${TH3_SH}">${esc(T.title || T.theme)}</p><div class="a" style="left:96px;width:900px;top:${1350 - 110 - h}px">${q}</div>${th3Cred(c.image, 1290)}`}); }
  T.slides.forEach((s, k) => {
    const name = `<p style="${T_MED};font-weight:700;font-size:${s.name.length > 18 ? 76 : 88}px;line-height:.96;letter-spacing:-.025em;color:#FFFFFF;${TH3_SH}">${esc(s.name)}</p>${s.line ? `<p style="${BASK};font-style:italic;font-size:36px;line-height:1.3;color:#FFFFFF;margin-top:14px;${TH3_SH}">${esc(s.line)}</p>` : ''}`, h = stH(name, 900);
    const f = th3Frame(s.image, `th3_${T.id}_${k}`, {x: 100, y: 160, w: 880, h: 1350 - 120 - h - 60 - 160});
    S.push({bg: FC.ink, html: `${th3Bg(s.image, `th3_${T.id}_${k}`)}${f.html}${th3Top(T)}<div class="a" style="left:72px;width:900px;top:${1350 - 110 - h}px">${name}</div>${th3Cred(s.image, 1290)}`});
  });
  S.push(stCaps(T.question || 'Which studio would you **work in?**', 'Tell us below.', 'burg'));
  S.push(fmNewsletter(T.slides[T.slides.length - 1].image, `th3_${T.id}_nl`));
  return S;
}
function th3Reel(T){
  const B = [], mood = T.mood || 'gallery', c = T.cover, rd = t => +(Math.min(6.5, Math.max(4, 2.4 + String(t).split(/\s+/).length / 4))).toFixed(1);
  { const q = `<p style="${T_MED};font-weight:600;font-size:64px;line-height:1.08;letter-spacing:-.025em;color:#FFFFFF;text-indent:-.4em">“${esc(c.quote)}”</p><p style="${BASK};font-style:italic;font-size:44px;color:#FFFFFF;margin-top:24px">${esc(c.name)}</p>`, h = stH(q, 900), top = 1920 - 220 - h;
    B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${T.id}_c`, vo: '', bed: mood, xf: 1.4, dur: rd(c.quote) + 1, label: 'Cover beat',
      html: `${th3Bg(c.image, `rfm_${T.id}_c`)}${th3Frame(c.image, `rfm_${T.id}_c`, {x: 140, y: 260, w: 800, h: top - 80 - 260}, true).html}${ivMono('white', 'left:484px;top:120px;width:112px;height:63px')}<div class="a" style="left:96px;width:900px;top:${top}px">${q}</div>${th3Cred(c.image, 1800)}`}); }
  T.slides.forEach((s, k) => {
    const name = `<p style="${T_MED};font-weight:700;font-size:96px;line-height:.96;letter-spacing:-.025em;color:#FFFFFF">${esc(s.name)}</p>${s.line ? `<p style="${BASK};font-style:italic;font-size:40px;line-height:1.3;color:#FFFFFF;margin-top:16px">${esc(s.line)}</p>` : ''}`, h = stH(name, 900), top = 1920 - 220 - h;
    B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${T.id}_${k}`, vo: '', bed: mood, xf: 1.4, dur: rd(s.name + ' ' + (s.line || '')),
      html: `${th3Bg(s.image, `rfm_${T.id}_${k}`)}${th3Frame(s.image, `rfm_${T.id}_${k}`, {x: 110, y: 220, w: 860, h: top - 80 - 220}, true).html}<p class="a" style="left:72px;top:130px;${T_MED};font-size:30px;letter-spacing:.14em;text-transform:uppercase;color:#FFFFFF">${esc(T.title || T.theme)}</p><div class="a" style="left:72px;width:900px;top:${top}px">${name}</div>${th3Cred(s.image, 1800)}`});
  });
  B.push({h: 1920, bg: FC.burg, vo: '', bed: mood, xf: 1.2, dur: 3.2, label: 'End',
    html: `${ivMono('white', 'left:430px;width:220px;top:300px;height:124px')}<p class="a" style="left:60px;width:960px;top:760px;${T_MED};font-size:104px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:#FFFFFF">${stEm(T.question || 'Which studio would you **work in?**', FC.rose)}</p>
      <p class="a" style="left:60px;width:960px;top:1120px;${T_MED};font-size:46px;color:#FFFFFF">Follow @artstoheartsproject</p>`});
  return B;
}
(window.THEMED || []).forEach(T => fmtPost({id: T.id, format: 'themed-artists', story: true, title: T.title || ('Artists and ' + T.theme),
  what: `One theme, many artists (the @tsz.arts Studios reference): ${T.slides.length} artists, each photo framed over its own blur, name big; ends on the newsletter.`,
  cap: T.caption || '', pin: T.pin || '', checks: [{claim: `${T.cover.name}: “${T.cover.quote}”`, url: T.cover.quote_url, source: T.cover.quote_source, status: 'confirmed'}, ...T.slides.filter(s => s.line).map(s => ({claim: `${s.name}: ${s.line}`, url: s.line_source, status: 'confirmed'}))],
  note: 'Photos public domain, credited on every slide.', slides: () => th3Slides(T), reel: () => th3Reel(T)}));

// the paused 'Portraits between friends' / 'Artists painting each other' series move to the Archive tab so Themed artists shows only the Studios format
FMT_POSTS.forEach(p => { if (/^(pbf|peo)-/.test(p.id)) p.format = 'archive'; });
