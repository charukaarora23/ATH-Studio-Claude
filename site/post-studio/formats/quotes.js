/* ATH Post Studio · FORMATS · Quotes (owner, Dec 4 2026; reference @erichendrikx "12 life lessons from Rick Rubin").
   Two styles: 'topic' = one topic (Joy…), a different creative or successful person on every slide; 'person' = one famous person,
   lessons people relate to. Every slide: the portrait WHOLE on a soft blur of itself (portraits are often paintings: never cropped),
   a short takeaway headline big in Pink, the exact quote in white under it, the name. Cover: headline + one line. Then the easy
   question, then the newsletter slide. Reel: same slides at the approved one-word-reel pace (music, no voice).
   Data: docs/series/quotes-*.json -> python3 tools/quotes-data.py -> formats/data/quotes.js (window.QUOTES). Prefix qt. */

const QT_SH = 'text-shadow:0 2px 6px rgba(0,0,0,.45),0 0 44px rgba(0,0,0,.6)';
const qtBlur = (im, slot) => `<div class="a" data-rbg style="inset:-60px;background-image:url(${bkPic(slot, im.path)});background-size:cover;background-position:center;filter:blur(36px) brightness(.55)"></div>`;
function qtWhole(im, slot, box, reveal){
  const u = bkPic(slot, im.path), n = im.w ? bkFitBox({w: im.w, h: im.h}, box.w, box.h) : fmFit(u, box.w, box.h), x = Math.round(box.x + (box.w - n.w) / 2), y = Math.round(box.y + (box.h - n.h) / 2);
  return `<div class="a img" data-slot="${slot}"${reveal ? ' data-reveal="1"' : ''} data-nolabel style="left:${x}px;top:${y}px;width:${n.w}px;height:${n.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>`;
}
// the words block at the bottom: takeaway (Pink), quote (white), name (small caps); returns html + its height
function qtWords(s, w, fsL, fsQ){
  const L = s.lesson ? `<p style="${T_MED};font-weight:700;font-size:${fsL}px;line-height:.96;letter-spacing:-.02em;color:#FFFFFF;${QT_SH}">${esc(s.lesson)}</p>` : '';
  const Q = s.quote ? `<p style="${T_MED};font-size:${fsQ}px;line-height:1.16;letter-spacing:-.02em;color:#FFFFFF;margin-top:22px;text-indent:-.4em;${QT_SH}">${(/^[“"]/.test(s.quote) ? esc(s.quote) : '“' + esc(s.quote) + '”').replace(/ \/ /g, '<br>')}</p>` : '';
  const N = s.name ? `<p class="cn" style="position:static;color:rgba(255,255,255,.85);margin-top:22px;${QT_SH}">${esc(s.name)}</p>` : '';
  const html = `<div>${L}${Q}${N}</div>`; return {html, h: stH(html, w)};
}
// QUOTES BY THEME: the theme leads, the person signs it: no takeaway headline; the quote is the big text, the name under it like a signature
function qtWordsTheme(s, w, fsQ){
  const q = (/^[“"]/.test(s.quote) ? esc(s.quote) : '“' + esc(s.quote) + '”').replace(/ \/ /g, '<br>');
  const html = `<div><p style="${T_MED};font-weight:600;font-size:${fsQ}px;line-height:1.08;letter-spacing:-.025em;color:#FFFFFF;text-indent:-.4em;${QT_SH}">${q}</p>
    <p style="${BASK};font-style:italic;font-size:${Math.round(fsQ * .78)}px;line-height:1.15;color:#FFFFFF;margin-top:28px;${QT_SH}">${esc(s.name)}</p></div>`;
  return {html, h: stH(html, w)};
}
// the tag at the top of every slide: 'On creativity' (theme) or the artist's name (artist), over the hairline + circles
// the credit every picture carries (owner's rule): photo = photographer + year; art = title, artist, date
const qtCredText = im => { if (!im) return ''; const t = String(im.title || '').replace(/\s*\(.*$/, ''); return im.kind === 'photo' ? `Photo: ${im.artist && !/unknown/i.test(im.artist) ? im.artist : 'photographer unknown'}${im.date ? ', ' + im.date : ''}` : `${t}${im.artist ? ', ' + im.artist : ''}${im.date ? ', ' + im.date : ''}`; };
const qtCred = (im, top) => `<p class="a" style="${CR_HIDE}left:72px;right:72px;top:${top}px;${T_REG};font-size:19px;line-height:1.25;color:rgba(255,255,255,.8);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${QT_SH}">${esc(qtCredText(im))}</p>`;
// a big word measured to fit the width (never runs off the slide)
const qtFit = (word, maxW, maxFs) => typeof ow2Fs === 'function' ? Math.min(maxFs, ow2Fs(word, maxW, maxFs)) : maxFs;
const qtTag = (t, top) => `<p class="a" style="left:72px;top:${top}px;${T_MED};font-size:30px;letter-spacing:.14em;text-transform:uppercase;color:#FFFFFF;${QT_SH}">${esc(t)}</p>`;
const qtTagOf = Q => Q.style === 'person' ? Q.person : 'On ' + String(Q.topic || '').toLowerCase();
// the picture: a photograph fills the frame (people, not artworks); a painting fills it as far as it can while staying WHOLE, on its own blur
// pale pictures (drawings, faded prints) get a flat, even darkening so white words stay readable (no gradients, no bands)
const qtDim = im => { const l = im.lum || 0; return l > 170 ? .42 : l > 135 ? .3 : l > 90 ? .16 : 0; };
function qtPic(im, slot, H, reveal){
  return qtPic0(im, slot, H, reveal) + (reveal || !qtDim(im) ? '' : `<div class="a" style="inset:0;background:rgba(20,9,12,${qtDim(im)})"></div>`);
}
function qtPic0(im, slot, H, reveal){
  if (im.kind === 'photo') return `<div class="a img" data-slot="${slot}" data-nolabel style="inset:0;background-image:url(${bkPic(slot, im.path)});background-size:cover;background-position:center 20%"></div>`;
  return `${qtBlur(im, slot)}${qtWhole(im, slot, {x: 0, y: 0, w: 1080, h: H}, reveal)}`;
}
// the reference's quiet ornament: a hairline across the top + four small open circles
const qtOrn = (top, H) => `<div class="a" style="left:170px;right:72px;top:${top}px;border-top:2px solid rgba(255,255,255,.75)"></div>
  <div class="a" style="left:72px;top:${top - 11}px;display:flex;gap:10px">${'<span style="width:20px;height:20px;border:2px solid #FFFFFF;border-radius:50%;display:block"></span>'.repeat(4)}</div>`;
const qtLow = (H, a) => `<div class="a" style="left:0;right:0;top:${Math.round(H * .52)}px;bottom:0;background:rgba(20,9,12,${a})"></div>`;
function qtSlides(Q){
  const S = [], cov = Q.cover || {}, ci = cov.image || (Q.slides[0] || {}).image;
  if (Q.style === 'topic') {   // theme cover: the theme word huge, the hook under it
    const word = `<p style="${T_MED};font-weight:700;font-size:${qtFit(Q.topic, 860, 230)}px;line-height:.86;letter-spacing:-.045em;text-transform:uppercase;color:#FFFFFF;${QT_SH}">${esc(Q.topic)}</p>`;
    const sub = `<p style="${BASK};font-style:italic;font-size:44px;line-height:1.3;color:#FFFFFF;margin-top:30px;${QT_SH}">${esc(Q.themeLine || `Seven creative minds on ${String(Q.topic).toLowerCase()}, in their own words.`)}</p>`, h = stH(word + sub, 900);
    S.push({bg: FC.ink, html: `${qtPic(ci, `qt_${Q.id}_c`, 1350)}<p class="a cn" style="left:72px;top:64px;color:#FFFFFF;${QT_SH}">Arts to Hearts Project</p>${ivMono('white', 'right:52px;top:40px;width:112px;height:63px')}<div class="a" style="left:72px;width:900px;top:${1350 - 110 - h}px">${word}${sub}</div>${qtCred(ci, 1290)}`});
    Q.slides.forEach((s, k) => { const fsQ = s.quote.length > 140 ? 56 : s.quote.length > 90 ? 66 : 78, W = qtWordsTheme(s, 900, fsQ);
      S.push({bg: FC.ink, html: `${qtPic(s.image, `qt_${Q.id}_${k}`, 1350)}${qtOrn(78)}${qtTag(qtTagOf(Q), 112)}<div class="a" style="left:72px;width:900px;top:${1350 - 100 - W.h}px">${W.html}</div>${qtCred(s.image, 1290)}`}); });
  } else {   // artist cover + slides (the Rick Rubin reference): the person's name on every slide, a takeaway, their words
    const t = `<p style="${T_MED};font-weight:700;font-size:${String(cov.head || '').length > 30 ? 118 : 136}px;line-height:.96;letter-spacing:-.025em;color:#FFFFFF;${QT_SH}">${stEm(cov.head || '', '#FFFFFF')}</p>${cov.sub ? `<p style="${BASK};font-style:italic;font-size:42px;line-height:1.3;color:#FFFFFF;margin-top:26px;${QT_SH}">${esc(cov.sub)}</p>` : ''}`, h = stH(t, 900);
    S.push({bg: FC.ink, html: `${qtPic(ci, `qt_${Q.id}_c`, 1350)}<p class="a cn" style="left:72px;top:64px;color:#FFFFFF;${QT_SH}">Arts to Hearts Project</p>${ivMono('white', 'right:52px;top:40px;width:112px;height:63px')}<div class="a" style="left:72px;width:900px;top:${1350 - 110 - h}px">${t}</div>${qtCred(ci, 1290)}`});
    Q.slides.forEach((s, k) => { const fsQ = s.quote.length > 140 ? 46 : s.quote.length > 90 ? 54 : 62, W = qtWords({...s, name: ''}, 900, s.lesson.length > 22 ? 104 : 120, fsQ), top = 1350 - 100 - W.h;
      S.push({bg: FC.ink, html: `${qtPic(s.image, `qt_${Q.id}_${k}`, 1350)}${qtOrn(78)}${qtTag(qtTagOf(Q), 112)}<div class="a" style="left:72px;width:900px;top:${top}px">${W.html}</div>${qtCred(s.image, 1290)}`}); });
  }
  S.push(stCaps(Q.question || 'Which one do you **need today?**', 'Tell us below.', 'burg'));
  const last = Q.slides[Q.slides.length - 1].image; S.push(fmNewsletter(last, `qt_${Q.id}_nl`));
  return S;
}
// reel: the approved basic edit (one-word reel): every picture WHOLE and still on its own blur, the words in their own space BELOW it
// (never on the picture), long enough to read, slow dissolves, music for the mood, no voice
const qtRead = t => +(Math.min(7.5, Math.max(4.5, 2.2 + String(t).split(/\s+/).length / 4))).toFixed(1);
function qtReel(Q){
  const B = [], mood = Q.mood || 'gallery', cov = Q.cover || {}, ci = cov.image || Q.slides[0].image;
  { const t = Q.style === 'topic' ? `<p style="${T_MED};font-weight:700;font-size:${qtFit(Q.topic, 860, 210)}px;line-height:.86;letter-spacing:-.045em;text-transform:uppercase;color:#FFFFFF">${esc(Q.topic)}</p><p style="${BASK};font-style:italic;font-size:44px;line-height:1.3;color:#FFFFFF;margin-top:26px">${esc(Q.themeLine || `Seven creative minds on ${String(Q.topic).toLowerCase()}, in their own words.`)}</p>` : `<p style="${T_MED};font-weight:700;font-size:96px;line-height:.98;letter-spacing:-.025em;color:#FFFFFF">${stEm(cov.head || '', '#FFFFFF')}</p>`, h = stH(t, 936), top = 1920 - 220 - h;
    B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${Q.id}_c`, vo: '', bed: mood, xf: 1.4, dur: qtRead(String(cov.head || '').replace(/\*\*/g, '')), label: 'Cover beat',
      html: `${qtBlur(ci, `rfm_${Q.id}_c`)}${qtWhole(ci, `rfm_${Q.id}_c`, {x: 90, y: 250, w: 900, h: top - 70 - 250}, true)}${ivMono('white', 'left:484px;top:130px;width:112px;height:63px')}<div class="a" style="left:72px;width:900px;top:${top}px">${t}</div>${qtCred(ci, 1800)}`}); }
  Q.slides.forEach((s, k) => { const W = Q.style === 'topic' ? qtWordsTheme(s, 900, s.quote.length > 110 ? 52 : 62) : qtWords({...s, name: ''}, 900, s.lesson.length > 22 ? 84 : 96, s.quote.length > 110 ? 44 : 52), top = 1920 - 200 - W.h;
    B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${Q.id}_${k}`, vo: '', bed: mood, xf: 1.4, dur: qtRead(s.lesson + ' ' + s.quote),
      html: `${qtBlur(s.image, `rfm_${Q.id}_${k}`)}${qtWhole(s.image, `rfm_${Q.id}_${k}`, {x: 90, y: 230, w: 900, h: top - 70 - 230}, true)}${qtTag(qtTagOf(Q), 140)}<div class="a" style="left:72px;width:900px;top:${top}px">${W.html}</div>${qtCred(s.image, 1800)}`}); });
  B.push({h: 1920, bg: FC.burg, vo: '', bed: mood, xf: 1.2, dur: 3.2, label: 'End',
    html: `${ivMono('white', 'left:430px;width:220px;top:300px;height:124px')}<p class="a" style="left:60px;width:960px;top:760px;${T_MED};font-size:104px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:#FFFFFF">${stEm(Q.question || 'Which one do you **need today?**', FC.rose)}</p>
      <p class="a" style="left:60px;width:960px;top:1120px;${T_MED};font-size:46px;color:#FFFFFF">Follow @artstoheartsproject</p>`});
  return B;
}
(window.QUOTES || []).forEach(Q => fmtPost({id: Q.id, format: Q.style === 'person' ? 'quotes-artist' : 'quotes-theme', story: true, title: String((Q.cover || {}).head || Q.topic || Q.person).replace(/\*\*/g, ''),
  what: Q.style === 'person' ? `One person, lessons people relate to: ${Q.person}.` : `One topic, many voices: ${Q.topic}.`,
  cap: Q.caption || '', pin: Q.pin || '', checks: Q.slides.map(s => ({claim: `${s.name}: “${s.quote}”`, url: s.quote_url, source: s.quote_source, status: 'confirmed'})),
  note: 'Every quote word for word from the source named in the caption. Portraits public domain, shown whole.', slides: () => qtSlides(Q), reel: () => qtReel(Q)}));

// 'Lessons in their own words' (@erichendrikx) IS quotes by artist: its earlier drafts live in that tab now (one tab per idea)
FMT_POSTS.forEach(p => { if (p.format === 'own-words') p.format = 'quotes-artist'; });
