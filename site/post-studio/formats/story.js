/* ATH Post Studio · FORMATS · the reusable STORY template (Dec 2 2026).
   Any story script in docs/series/<name>.json (schema: mona-lisa.json; written to docs/storytelling.md, approved by the owner
   as words, fact-checked) becomes a feed carousel + a voiced reel with no new code: run `python3 tools/story-data.py`.
   Package (docs/formats-design.md v2): White / Pink / Burgundy only, Inter Tight + Libre Baskerville, brand line top-left,
   monogram on cover + end only, pictures whole and big with a quiet credit, text short and on solid ground, never on the picture.
   Reel: the voice tells the story (beat.vo, ATH voice), the screen shows only beat.text (a few words) + the picture.
   Helpers prefixed st. */

const ST_X = 72, ST_W = 936;
let STM = null;
function stH(html, w){
  if (!STM) { STM = document.createElement('div'); STM.className = 'post'; STM.setAttribute('aria-hidden', 'true'); STM.style.cssText = 'position:absolute;left:-30000px;top:0;height:auto;visibility:hidden;pointer-events:none'; document.body.appendChild(STM); }
  STM.innerHTML = `<div style="width:${w}px">${html}</div>`; return STM.firstElementChild.offsetHeight;
}
const stNW = t => String(t || '').replace(/ (\S+)\s*$/, '&nbsp;$1');   // no lonely last word
const stP = (style, t) => `<p style="${style}">${stNW(esc(t))}</p>`;
const stHead = (fs, c) => `${T_MED};font-size:${fs}px;line-height:1.04;letter-spacing:-.03em;color:${c}`;
const stBody = (fs, c) => `${T_REG};font-size:${fs}px;line-height:1.38;color:${c}`;
const stBask = (fs, c) => `${BASK};font-size:${fs}px;line-height:1.28;letter-spacing:-.01em;color:${c}`;
// the picture's credit object for fmMicro
const stWork = im => im ? {img: im.path, artist: im.artist || '', title: im.title || '', date: im.date || '', museum: (im.museum || im.source || '').replace(/;.*$/, '').replace(/^Published in /, '')} : null;
// a picture whole inside a box (anchor ax/ay 0..1); natural size from the data so it never waits
function stPic(im, slot, box){
  const u = bkPic(slot, im.path), n = im.w ? {w: im.w, h: im.h} : null, b = n ? bkFitBox(n, box.w, box.h) : fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - b.w) * (box.ax ?? .5)), y = Math.round(box.y + (box.h - b.h) * (box.ay ?? .5));
  return {x, y, w: b.w, h: b.h, html: ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)};
}

/* ---------- carousel layouts ---------- */
// COVER (Burgundy): the picture whole and big, the scene line large in Pink under it, the second line in Cream
function stCover(S, s, slot){
  const head = stP(stHead(84, FC.pink), s.head), hH = stH(head, ST_W), line = s.line ? stP(stBody(34, FC.cream), s.line) : '', lH = line ? stH(line, 860) : 0;
  const lineTop = 1350 - 70 - lH, headTop = lineTop - (lH ? 26 : 0) - hH;
  const p = s.image ? stPic(s.image, `st_${S.id}_0`, {x: ST_X, y: 140, w: ST_W, h: headTop - 56 - 140, ay: 1}) : {html: ''};
  return {bg: FC.burg, html: `${fmBrand(FC.pink)}${fmMonoCover('peony')}${p.html}
    <div class="a" style="left:${ST_X}px;width:${ST_W}px;top:${headTop}px">${head}</div>
    ${lH ? `<div class="a" style="left:${ST_X}px;width:860px;top:${lineTop}px">${line}</div>` : ''}`};
}
// PICTURE (White or Pink): the picture as large as the slide allows, its credit, then the headline and the line at the foot
function stPicture(S, s, j, g){
  const bg = g === 'pink' ? FC.pink : FC.white;
  const head = s.head ? stP(stHead(58, FC.ink), s.head) : '', hH = head ? stH(head, ST_W) : 0;
  const line = s.line ? stP(stBody(31, 'rgba(28,19,16,.78)'), s.line) : '', lH = line ? stH(line, 880) : 0;
  const lineTop = 1350 - 64 - lH, headTop = lineTop - (lH && hH ? 20 : 0) - hH;
  const p = stPic(s.image, `st_${S.id}_${j}`, {x: ST_X, y: 126, w: ST_W, h: headTop - 44 - 30 - 126, ay: 1});
  return {bg, html: `${fmBrand(FC.burg)}${p.html}
    ${fmMicro(stWork(s.image), false, `left:${p.x}px;width:${ST_W - (p.x - ST_X)}px;top:${p.y + p.h + 12}px`)}
    ${hH ? `<div class="a" style="left:${ST_X}px;width:${ST_W}px;top:${headTop}px">${head}</div>` : ''}
    ${lH ? `<div class="a" style="left:${ST_X}px;width:880px;top:${lineTop}px">${line}</div>` : ''}`};
}
// TEXT (White): headline + Baskerville paragraph, centred block
function stText(S, s){
  const head = stP(stHead(74, FC.ink), s.head || ''), hH = stH(head, ST_W);
  let fs = 52, body = s.line ? stP(stBask(fs, FC.ink), s.line) : '', bH = body ? stH(body, ST_W) : 0;
  while (bH && hH + 44 + bH > 1050 && fs > 42) { fs -= 2; body = stP(stBask(fs, FC.ink), s.line); bH = stH(body, ST_W); }
  const top = Math.round(Math.max(160, (1350 - hH - (bH ? 44 + bH : 0)) / 2));
  return {bg: FC.white, html: `${fmBrand(FC.burg)}
    <div class="a" style="left:${ST_X}px;width:${ST_W}px;top:${top}px">${head}</div>
    ${bH ? `<div class="a" style="left:${ST_X}px;width:${ST_W}px;top:${top + hH + 44}px">${body}</div>` : ''}`};
}
// QUESTION (Pink): the two-sided question large, the prompt in Burgundy; a picture whole above it when given
function stQuestion(S, s, j){
  const head = stP(stHead(80, FC.ink), s.head || ''), hH = stH(head, ST_W), line = s.line ? stP(`${T_MED};font-size:34px;line-height:1.35;color:${FC.burg}`, s.line) : '', lH = line ? stH(line, ST_W) : 0;
  const lineTop = 1350 - 80 - lH, headTop = lineTop - (lH ? 30 : 0) - hH;
  const p = s.image ? stPic(s.image, `st_${S.id}_${j}`, {x: ST_X, y: 126, w: ST_W, h: headTop - 60 - 30 - 126, ay: 1}) : null;
  return {bg: FC.pink, html: `${fmBrand(FC.burg)}${p ? p.html + fmMicro(stWork(s.image), false, `left:${p.x}px;width:${ST_W - (p.x - ST_X)}px;top:${p.y + p.h + 12}px`) : ''}
    <div class="a" style="left:${ST_X}px;width:${ST_W}px;top:${p ? headTop : Math.round((1350 - hH - lH - 30) / 2)}px">${head}</div>
    ${lH ? `<div class="a" style="left:${ST_X}px;width:${ST_W}px;top:${p ? lineTop : Math.round((1350 - hH - lH - 30) / 2) + hH + 30}px">${line}</div>` : ''}`};
}
function stSlides(S){
  let pics = 0;
  return S.slides.map((s, j) => {
    if (s.type === 'cover' || j === 0) return stCover(S, s, `st_${S.id}_0`);
    if (s.type === 'end') return fmEnd({bg: 'burg', head: esc(s.head || ''), sub: esc(s.line || ''), kw: S.keyword || ''});
    if (s.type === 'question') return stQuestion(S, s, j);
    if (s.image) return stPicture(S, s, j, (pics++ % 3 === 2) ? 'pink' : 'white');
    return stText(S, s);
  });
}

/* ---------- the reel: picture whole and big, a few words on screen, the ATH voice tells the story ---------- */
function stBeats(S){
  const n = S.beats.length;
  return S.beats.map((b, j) => {
    const ends = j === 0 || j === n - 1, bg = ends ? FC.burg : (j % 2 ? FC.white : FC.pink), tc = ends ? FC.pink : FC.ink;
    const txt = b.text ? stP(`${T_MED};font-size:${ends ? 78 : 66}px;line-height:1.05;letter-spacing:-.03em;color:${tc}`, b.text) : '', tH = txt ? stH(txt, 940) : 0;
    const top = 270, boxY = tH ? top + tH + 60 : 300, boxH = 1580 - 40 - boxY;
    const html = `${j === 0 ? fmMonoCover('peony') : ''}${tH ? `<div class="a" style="left:70px;width:940px;top:${top}px">${txt}</div>` : ''}
      ${b.image ? fmMicro(stWork(b.image), ends, `left:70px;width:940px;top:1600px`) : ''}`;
    const img = b.image ? {img: b.image.path, artist: b.image.artist, title: b.image.title, date: b.image.date, museum: ''} : null;
    return fmReelBeat({post: S.id, n: j, img, bg, box: [70, boxY, 940, boxH], vo: b.vo || '', dur: Math.max(4, +b.seconds || 5), label: j === 0 ? 'Hook' : j === n - 1 ? 'End' : undefined, html});
  });
}

(window.STORIES || []).forEach(S => fmtPost({
  id: S.id, format: 'story', story: true, title: S.title, keyword: S.keyword || '',
  what: `${S.audience ? 'For ' + S.audience.replace(/^For /i, '') + '. ' : ''}${S.emotion ? 'Emotion: ' + S.emotion + '.' : ''}`,
  cap: S.caption || '', checks: S.checks && S.checks.length ? S.checks : undefined, proof: S.proof || undefined,
  note: (S.flags || []).length ? 'Changed from the approved words: ' + S.flags.length + ' (see the script notes)' : '',
  slides: () => stSlides(S), reel: () => stBeats(S)
}));
