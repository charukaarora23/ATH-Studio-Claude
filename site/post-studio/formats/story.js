/* ATH Post Studio · FORMATS · the reusable STORY template (v2, Dec 2 2026, after the owner's feedback on v1).
   Any story script in docs/series/<name>.json becomes a feed carousel + a voiced reel with no new code (python3 tools/story-data.py).
   Her rules for this template:
   - pictures LARGE: photos full bleed; paintings whole and as big as the frame allows on black (never cropped)
   - text short, direct, simple, with the words people search for; the hook is one plain sentence
   - text sits over the pictures like subtitles (white, soft shadow, no bands, no gradients)
   - punchy text-only slides on Black, Maroon or Pink between the pictures to keep people swiping
   - reels under a minute; the narration (ATH voice) is shown as subtitles over the pictures, phrase by phrase
   Slide types: cover | photo (full bleed) | art (whole on black) | text (bg black|burg|pink) | question.
   Reel beat kinds: photo (full bleed, subtitles) | art (whole on black, subtitles) | text (big words on black|burg|pink, voiced). */

const ST_BG = {black: FC.black, burg: FC.burg, pink: FC.pink};
const ST_FG = {black: FC.white, burg: FC.white, pink: FC.burg};
const ST_SHADOW = 'text-shadow:0 2px 3px rgba(0,0,0,.35),0 0 28px rgba(0,0,0,.55)';
let STM = null;
function stH(html, w){
  if (!STM) { STM = document.createElement('div'); STM.className = 'post'; STM.setAttribute('aria-hidden', 'true'); STM.style.cssText = 'position:absolute;left:-30000px;top:0;height:auto;visibility:hidden;pointer-events:none'; document.body.appendChild(STM); }
  STM.innerHTML = `<div style="width:${w}px">${html}</div>`; return STM.firstElementChild.offsetHeight;
}
const stNW = t => esc(String(t || '')).replace(/ (\S+)\s*$/, '&nbsp;$1');
const stTxt = (fs, c, extra = '') => `${T_MED};font-size:${fs}px;line-height:1.06;letter-spacing:-.03em;color:${c};${extra}`;
const stSub = (fs, c, extra = '') => `${T_REG};font-size:${fs}px;line-height:1.35;color:${c};${extra}`;
const stWork = im => im ? {img: im.path, artist: im.artist || '', title: im.title || '', date: im.date || '', museum: (im.museum || im.source || '').replace(/ \(via .*$/, '').replace(/;.*$/, '').replace(/^Published in /, '')} : null;
const stCred = (im, style) => im ? `<p class="a" style="${style};${T_REG};font-size:16px;line-height:1.3;color:rgba(255,255,255,.6)">${esc(im.artist || '')}${im.title ? ', ' + fmIt(esc(im.title)) : ''}${im.date ? ', ' + esc(im.date) : ''}</p>` : '';
const stBleedDiv = (slot, path) => `<div class="a img" data-slot="${slot}" data-nolabel style="inset:0;background-image:url(${bkPic(slot, path)});background-size:cover;background-position:center"></div>`;
function stWhole(im, slot, box){   // a painting whole inside a box
  const u = bkPic(slot, im.path), b = im.w ? bkFitBox({w: im.w, h: im.h}, box.w, box.h) : fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - b.w) / 2), y = Math.round(box.y + (box.h - b.h) * (box.ay ?? .5));
  return {x, y, w: b.w, h: b.h, html: ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)};
}
// headline + line stacked from the bottom (over a photo: white with a soft shadow)
function stFoot(s, o){
  const W = o.w || 940, head = s.head ? `<p style="${stTxt(o.fs || 76, o.c, o.sh ? ST_SHADOW : '')}">${stNW(s.head)}</p>` : '', hH = head ? stH(head, W) : 0;
  const line = s.line ? `<p style="${stSub(o.ls || 36, o.c2 || o.c, o.sh ? ST_SHADOW : '')}">${stNW(s.line)}</p>` : '', lH = line ? stH(line, W) : 0;
  const lineTop = (o.bottom || 1350 - 92) - lH, headTop = lineTop - (lH && hH ? 22 : 0) - hH;
  return {top: headTop, html: `${hH ? `<div class="a" style="left:70px;width:${W}px;top:${headTop}px">${head}</div>` : ''}${lH ? `<div class="a" style="left:70px;width:${W}px;top:${lineTop}px">${line}</div>` : ''}`};
}

/* ---------- carousel ---------- */
function stSlide(S, s, j){
  const slot = `st_${S.id}_${j}`;
  if (s.type === 'text' || s.type === 'question' || !s.image) {
    const g = s.bg || (s.type === 'question' ? 'pink' : 'black'), c = ST_FG[g];
    const head = `<p style="${stTxt(s.type === 'question' ? 100 : 104, c)}">${stNW(s.head)}</p>`, hH = stH(head, 940);
    const line = s.line ? `<p style="${stSub(38, g === 'pink' ? FC.ink : 'rgba(255,255,255,.82)')}">${stNW(s.line)}</p>` : '', lH = line ? stH(line, 940) : 0;
    const top = Math.round((1350 - hH - (lH ? 36 + lH : 0)) / 2);
    return {bg: ST_BG[g], html: `${fmBrand(g === 'pink' ? FC.burg : FC.pink)}<div class="a" style="left:70px;width:940px;top:${top}px">${head}</div>
      ${lH ? `<div class="a" style="left:70px;width:940px;top:${top + hH + 36}px">${line}</div>` : ''}`};
  }
  if (s.type === 'art') {   // the painting whole and big on black, the words under it
    const f = stFoot(s, {c: FC.white, c2: 'rgba(255,255,255,.8)', fs: 62, ls: 34});
    const p = stWhole(s.image, slot, {x: 40, y: 110, w: 1000, h: f.top - 40 - 30 - 110, ay: 1});
    return {bg: FC.black, html: `${fmBrand(FC.pink)}${p.html}${stCred(s.image, `left:${p.x}px;width:${1000 - (p.x - 40)}px;top:${p.y + p.h + 10}px`)}${f.html}`};
  }
  // cover / photo: the photo full bleed, the words over it like subtitles
  const cover = s.type === 'cover' || j === 0, f = stFoot(s, {c: FC.white, sh: true, fs: cover ? 104 : 74, ls: cover ? 40 : 36});
  return {bg: FC.black, html: `${stBleedDiv(slot, s.image.path)}${fmBrand(FC.white)}${cover ? fmMonoCover('white') : stCred(s.image, 'right:40px;top:52px;text-align:right;width:600px')}${f.html}`};
}
const stSlides = S => S.slides.map((s, j) => stSlide(S, s, j));

/* ---------- reel: under a minute, narration as subtitles ---------- */
// static preview of the subtitle (the reel engine removes [data-sub] and animates the phrases in time with the voice)
const stSubPreview = vo => vo ? `<div class="a" data-sub style="left:60px;width:960px;top:1300px;text-align:center"><p style="${T_MED};font-size:58px;line-height:1.18;letter-spacing:-.01em;color:#fff;${ST_SHADOW}">${stNW(vo.split(/(?<=[.,?!])\s+/)[0])}</p></div>` : '';
function stBeats(S){
  return S.beats.map((b, j) => {
    const key = `rfm_${S.id}_${j}`, kind = b.kind || (b.image ? 'photo' : 'text'), label = j === 0 ? 'Hook' : j === S.beats.length - 1 ? 'End' : undefined;
    if (kind === 'text' || !b.image) {
      const g = b.bg || 'black', c = ST_FG[g], t = `<p style="${stTxt(118, c)}">${stNW(b.text || b.vo)}</p>`, tH = stH(t, 940);
      return {h: 1920, bg: ST_BG[g], photoKey: key, vo: b.vo || '', dur: 2.4, label,
        html: `${j === S.beats.length - 1 ? fmMonoEnd(g === 'pink' ? 'burgundy' : 'white', 260) : ''}<div class="a" style="left:70px;width:940px;top:${Math.round((1920 - tH) / 2)}px">${t}</div>`};
    }
    const tag = b.text ? `<p class="a" style="left:60px;top:240px;${T_MED};font-size:40px;letter-spacing:.01em;color:#fff;${ST_SHADOW}">${esc(b.text)}</p>` : '';
    if (kind === 'art') {   // painting whole, as big as the frame allows, on black
      const u = bkPic(key, b.image.path), n = b.image.w ? bkFitBox({w: b.image.w, h: b.image.h}, 1080, 1500) : fmFit(u, 1080, 1500);
      const x = Math.round((1080 - n.w) / 2), y = Math.round(200 + (1500 - n.h) / 2);
      return {h: 1920, bg: FC.black, photoKey: key, vo: b.vo || '', dur: 3, label,
        html: `<div class="a img" data-slot="${key}" data-fit="contain" data-box="0,200,1080,1500" style="left:${x}px;top:${y}px;width:${n.w}px;height:${n.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>${tag}${stSubPreview(b.vo)}${stCred(b.image, 'left:60px;width:960px;top:1760px')}`};
    }
    return {h: 1920, bg: FC.black, photoKey: key, vo: b.vo || '', dur: 3, label,
      html: `${stBleedDiv(key, b.image.path)}${j === 0 ? fmMonoCover('white') : ''}${tag}${stSubPreview(b.vo)}${stCred(b.image, 'left:60px;width:960px;top:1760px')}`};
  });
}

(window.STORIES || []).forEach(S => fmtPost({
  id: S.id, format: 'story', story: true, title: S.title, keyword: S.keyword || '',
  what: `${S.audience ? 'For ' + S.audience.replace(/^For /i, '') + '. ' : ''}${S.emotion ? 'Emotion: ' + S.emotion + '.' : ''}`,
  cap: S.caption || '', checks: S.checks && S.checks.length ? S.checks : undefined, proof: S.proof || undefined,
  slides: () => stSlides(S), reel: () => stBeats(S)
}));
