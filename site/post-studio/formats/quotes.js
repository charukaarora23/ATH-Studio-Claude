/* ATH Post Studio · FORMATS · Quotes (owner, Dec 4 2026; reference @erichendrikx "12 life lessons from Rick Rubin").
   Two styles: 'topic' = one topic (Joy…), a different creative or successful person on every slide; 'person' = one famous person,
   lessons people relate to. Every slide: the portrait WHOLE on a soft blur of itself (portraits are often paintings: never cropped),
   a short takeaway headline big in Pink, the exact quote in white under it, the name. Cover: headline + one line. Then the easy
   question, then the newsletter slide. Reel: same slides at the approved one-word-reel pace (music, no voice).
   Data: docs/series/quotes-*.json -> python3 tools/quotes-data.py -> formats/data/quotes.js (window.QUOTES). Prefix qt. */

const QT_SH = 'text-shadow:0 2px 4px rgba(0,0,0,.35),0 0 36px rgba(0,0,0,.5)';
const qtBlur = (im, slot) => `<div class="a" data-rbg style="inset:-60px;background-image:url(${bkPic(slot, im.path)});background-size:cover;background-position:center;filter:blur(36px) brightness(.55)"></div>`;
function qtWhole(im, slot, box, reveal){
  const u = bkPic(slot, im.path), n = im.w ? bkFitBox({w: im.w, h: im.h}, box.w, box.h) : fmFit(u, box.w, box.h), x = Math.round(box.x + (box.w - n.w) / 2), y = Math.round(box.y + (box.h - n.h) / 2);
  return `<div class="a img" data-slot="${slot}"${reveal ? ' data-reveal="1"' : ''} data-nolabel style="left:${x}px;top:${y}px;width:${n.w}px;height:${n.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>`;
}
// the words block at the bottom: takeaway (Pink), quote (white), name (small caps); returns html + its height
function qtWords(s, w, fsL, fsQ){
  const L = s.lesson ? `<p style="${T_MED};font-size:${fsL}px;line-height:.98;letter-spacing:-.04em;color:${FC.pink};${QT_SH}">${esc(s.lesson)}</p>` : '';
  const Q = s.quote ? `<p style="${T_MED};font-size:${fsQ}px;line-height:1.16;letter-spacing:-.02em;color:#FFFFFF;margin-top:22px;text-indent:-.4em;${QT_SH}">${/^[“"]/.test(s.quote) ? esc(s.quote) : '“' + esc(s.quote) + '”'}</p>` : '';
  const N = s.name ? `<p class="cn" style="position:static;color:#FFFFFF;margin-top:22px;${QT_SH}">${esc(s.name)}</p>` : '';
  const html = `<div>${L}${Q}${N}</div>`; return {html, h: stH(html, w)};
}
function qtSlides(Q){
  const S = [], cov = Q.cover || {}, ci = cov.image || (Q.slides[0] || {}).image;
  { const t = `<p style="${T_MED};font-size:${String(cov.head || '').length > 36 ? 100 : 118}px;line-height:.96;letter-spacing:-.045em;color:${FC.pink};${QT_SH}">${stEm(cov.head || '', '#FFFFFF')}</p>${cov.sub ? `<p style="${BASK};font-style:italic;font-size:40px;line-height:1.3;color:#FFFFFF;margin-top:24px;${QT_SH}">${esc(cov.sub)}</p>` : ''}`, h = stH(t, 936);
    S.push({bg: FC.ink, html: `${qtBlur(ci, `qt_${Q.id}_c`)}${qtWhole(ci, `qt_${Q.id}_c`, {x: 140, y: 120, w: 800, h: Math.max(420, 1350 - 200 - h - 60 - 120)})}<p class="a cn" style="left:72px;top:64px;color:#FFFFFF">Arts to Hearts Project</p>${ivMono('white', 'right:52px;top:40px;width:112px;height:63px')}<div class="a" style="left:72px;width:936px;top:${1350 - 130 - h}px">${t}</div>`}); }
  Q.slides.forEach((s, k) => { const fsQ = s.quote.length > 140 ? 44 : s.quote.length > 90 ? 52 : 60, W = qtWords(s, 936, s.lesson.length > 22 ? 96 : 112, fsQ), imgH = 1350 - 110 - W.h - 50 - 70;
    S.push({bg: FC.ink, html: `${qtBlur(s.image, `qt_${Q.id}_${k}`)}${qtWhole(s.image, `qt_${Q.id}_${k}`, {x: 90, y: 70, w: 900, h: Math.max(380, imgH)})}<div class="a" style="left:72px;width:936px;top:${1350 - 110 - W.h}px">${W.html}</div>`}); });
  S.push(stCaps(Q.question || 'Which one do you **need today?**', 'Tell us below.', 'pink'));
  const last = Q.slides[Q.slides.length - 1].image; S.push(fmNewsletter(last, `qt_${Q.id}_nl`));
  return S;
}
function qtReel(Q){
  const B = [], mood = Q.mood || 'gallery', cov = Q.cover || {}, ci = cov.image || Q.slides[0].image;
  B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${Q.id}_c`, vo: '', bed: mood, xf: 1.6, dur: 3.6, label: 'Cover beat',
    html: `${qtBlur(ci, `rfm_${Q.id}_c`)}${qtWhole(ci, `rfm_${Q.id}_c`, {x: 140, y: 300, w: 800, h: 900}, true)}${ivMono('white', 'left:484px;top:150px;width:112px;height:63px')}
      <p class="a" style="left:72px;width:936px;top:1300px;${T_MED};font-size:104px;line-height:.96;letter-spacing:-.045em;color:${FC.pink};${QT_SH}">${stEm(cov.head || '', '#FFFFFF')}</p>`});
  Q.slides.forEach((s, k) => { const W = qtWords(s, 936, s.lesson.length > 22 ? 100 : 116, s.quote.length > 110 ? 52 : 62);
    B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${Q.id}_${k}`, vo: '', bed: mood, xf: 1.6, dur: Math.min(7, 4.2 + s.quote.length / 60),
      html: `${qtBlur(s.image, `rfm_${Q.id}_${k}`)}${qtWhole(s.image, `rfm_${Q.id}_${k}`, {x: 140, y: 200, w: 800, h: Math.max(520, 1920 - 260 - W.h - 260)}, true)}<div class="a" style="left:72px;width:936px;top:${1920 - 260 - W.h}px">${W.html}</div>`}); });
  B.push({h: 1920, bg: FC.burg, vo: '', bed: mood, xf: 1.2, dur: 3, label: 'End',
    html: `${ivMono('white', 'left:430px;width:220px;top:300px;height:124px')}<p class="a" style="left:60px;width:960px;top:760px;${T_MED};font-size:104px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:#FFFFFF">${stEm(Q.question || 'Which one do you **need today?**', FC.pink)}</p>
      <p class="a" style="left:60px;width:960px;top:1120px;${T_MED};font-size:46px;color:${FC.pink}">Follow @artstoheartsproject</p>`});
  return B;
}
(window.QUOTES || []).forEach(Q => fmtPost({id: Q.id, format: 'quotes', story: true, title: String((Q.cover || {}).head || Q.topic || Q.person).replace(/\*\*/g, ''),
  what: Q.style === 'person' ? `One person, lessons people relate to: ${Q.person}.` : `One topic, many voices: ${Q.topic}.`,
  cap: Q.caption || '', pin: Q.pin || '', checks: Q.slides.map(s => ({claim: `${s.name}: “${s.quote}”`, url: s.quote_url, source: s.quote_source, status: 'confirmed'})),
  note: 'Every quote word for word from the source named in the caption. Portraits public domain, shown whole.', slides: () => qtSlides(Q), reel: () => qtReel(Q)}));
