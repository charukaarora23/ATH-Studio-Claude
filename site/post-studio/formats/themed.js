/* ATH Post Studio · FORMATS · Themed artists v2 (owner's reference: the @tsz.arts Georgia O'Keeffe carousel, Dec 4 2026).
   One artist in their own words: cover = their photo full bleed + their name huge (first name Inter Tight, last name Baskerville
   italic); then pairs: a photo of the artist full bleed with one short quote of theirs in big white type, and one of their works
   WHOLE on White with its caption under it; the newsletter slide at the end (the reference's last slide).
   Reel: the same story at the one-word-reel pace (approved): photos full frame with the quote, works whole on their own blur,
   music for the painter, no voice. Data: docs/series/themed-*.json -> python3 tools/themed-data.py -> formats/data/themed.js
   (window.THEMED). Local prefix th2. */

const TH2_SH = 'text-shadow:0 2px 4px rgba(0,0,0,.35),0 0 40px rgba(0,0,0,.45)';
const th2Bleed = (im, slot, pos = 'center') => `<div class="a img" data-slot="${slot}" data-nolabel style="inset:0;background-image:url(${bkPic(slot, im.path)});background-size:cover;background-position:${pos}"></div>`;
const th2Shade = a => `<div class="a" style="inset:0;background:rgba(20,9,12,${a})"></div>`;
const th2Top = () => `<p class="a cn" style="left:72px;top:64px;color:#FFFFFF">Arts to Hearts Project</p><p class="a" style="right:72px;top:46px;${T_REG};font-size:54px;line-height:1;color:#FFFFFF">&rarr;</p>`;
const th2Name = (T, top, fs) => `<p class="a" style="left:72px;right:60px;top:${top}px;${T_MED};font-size:${fs}px;line-height:.95;letter-spacing:-.045em;color:#FFFFFF;${TH2_SH}">${esc(T.first)} <span style="${BASK};font-style:italic;font-weight:400;letter-spacing:-.03em">${esc(T.last)}</span></p>`;
const th2Quote = (q, fs) => `<p style="${T_MED};font-size:${fs}px;line-height:1.02;letter-spacing:-.035em;color:#FFFFFF;text-indent:-.42em;${TH2_SH}">“${esc(q)}”</p>`;
const th2Cap = im => `${esc(im.title || '')}${im.date ? ', ' + esc(im.date) : ''}${im.medium ? ', ' + esc(im.medium) : ''}${im.source ? ' | Courtesy of ' + esc(String(im.source).replace(/^The /, 'the ')) : ''}`;

function th2Slides(T){
  const S = [], qfs = q => q.length > 110 ? 68 : q.length > 70 ? 80 : 92;
  S.push({bg: FC.ink, html: `${th2Bleed(T.cover, `th2_${T.id}_c`, T.cover.pos || 'center')}${th2Shade(.12)}${th2Top()}${ivMono('white', 'left:72px;top:110px;width:112px;height:63px')}${th2Name(T, 1350 - 120 - 150, 150)}`});
  T.pairs.forEach((p, k) => {
    const q = th2Quote(p.quote, qfs(p.quote)), qH = stH(q, 900);
    S.push({bg: FC.ink, html: `${th2Bleed(p.photo, `th2_${T.id}_p${k}`, p.photo.pos || 'center')}${th2Shade(.2)}${th2Top()}<div class="a" style="left:96px;width:900px;top:${1350 - 110 - qH}px">${q}</div>`});
    const box = {w: 1080, h: 960}, n = p.artwork.w ? bkFitBox({w: p.artwork.w, h: p.artwork.h}, box.w, box.h) : fmFit(bkPic(`th2_${T.id}_a${k}`, p.artwork.path), box.w, box.h);
    const x = Math.round((1080 - n.w) / 2);
    S.push({bg: FC.white, html: `<div class="a img" data-slot="th2_${T.id}_a${k}" style="left:${x}px;top:0;width:${n.w}px;height:${n.h}px;background:url(${bkPic(`th2_${T.id}_a${k}`, p.artwork.path)}) center/contain no-repeat"></div>
      <p class="a" style="right:96px;width:820px;top:${Math.max(n.h + 120, 1120)}px;text-align:right;${T_REG};font-size:30px;line-height:1.3;letter-spacing:-.01em;color:${FC.ink}">${th2Cap(p.artwork)}</p>`});
  });
  S.push(fmNewsletter(T.pairs[T.pairs.length - 1].artwork, `th2_${T.id}_nl`));
  return S;
}
function th2Reel(T){
  const B = [], mood = T.mood || 'impressionist';
  B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${T.id}_c`, vo: '', bed: mood, xf: 1.6, dur: 3.6, label: 'Cover beat',
    html: `${th2Bleed(T.cover, `rfm_${T.id}_c`, T.cover.pos || 'center')}${th2Shade(.12)}${ivMono('white', 'left:484px;top:200px;width:112px;height:63px')}${th2Name(T, 1500, 150)}`});
  T.pairs.forEach((p, k) => {
    const q = th2Quote(p.quote, p.quote.length > 90 ? 74 : 86), qH = stH(q, 900);
    B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${T.id}_p${k}`, vo: '', bed: mood, xf: 1.6, dur: 4.6,
      html: `${th2Bleed(p.photo, `rfm_${T.id}_p${k}`, p.photo.pos || 'center')}${th2Shade(.22)}<div class="a" style="left:96px;width:900px;top:${1920 - 300 - qH}px">${q}</div>`});
    const a = ow2Whole(p.artwork, `rfm_${T.id}_a${k}`, {x: 130, y: 420, w: 820, h: 1080}, true);
    B.push({h: 1920, bg: FC.ink, photoKey: `rfm_${T.id}_a${k}`, vo: '', bed: mood, xf: 1.6, dur: 4.4,
      html: `${ow2Blur(p.artwork, `rfm_${T.id}_a${k}`)}${a.html}<p class="a" style="left:60px;right:60px;top:1600px;text-align:center;${T_REG};font-size:28px;line-height:1.3;color:#FFFFFF;${TH2_SH}">${th2Cap(p.artwork)}</p>`});
  });
  B.push({h: 1920, bg: FC.burg, vo: '', bed: mood, xf: 1.2, dur: 3,  label: 'End',
    html: `${ivMono('white', 'left:430px;width:220px;top:300px;height:124px')}<p class="a" style="left:60px;width:960px;top:760px;${T_MED};font-size:104px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:#FFFFFF">${stEm(T.question || 'Which line **stays with you?**', FC.pink)}</p>
      <p class="a" style="left:60px;width:960px;top:1120px;${T_MED};font-size:46px;color:${FC.pink}">Follow @artstoheartsproject</p>`});
  return B;
}
(window.THEMED || []).forEach(T => fmtPost({id: T.id, format: 'themed-artists', story: true, title: `${T.first} ${T.last}, in their own words`,
  what: 'Owner\'s @tsz.arts reference: their photo + name, then their own words over their photos and their works whole, ending on the newsletter. Reel at the one-word-reel pace.',
  cap: T.caption || '', pin: T.pin || '', checks: (T.pairs || []).map(p => ({claim: p.quote, url: p.quote_url, source: p.quote_source, status: 'confirmed'})),
  note: 'Quotes checked against the pages named in the caption notes. Pictures public domain.', slides: () => th2Slides(T), reel: () => th2Reel(T)}));
