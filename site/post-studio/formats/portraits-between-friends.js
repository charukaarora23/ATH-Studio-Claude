/* ATH Post Studio · FORMATS · Series "Portraits between friends" (format 'themed-artists'), v3 (Dec 2 2026).
   Replaces the rejected v2 pilot (formats/painting-each-other.js, now listed under Earlier drafts).
   Her v2 verdict: images first and at scale, covers that build continuity, slides that reconnect, slower reels with a voice.
   So, one package for the whole series:
   - COVER (Burgundy): the same grid on every post so the covers line up as a set: Pink series pill, the hook in Peony with
     its second sentence in Rose Baskerville italic, the portrait whole and as tall as the slide allows, standing on the foot margin.
   - THE THREAD: one thin line at the same height on every inside slide, edge to edge, so the carousel reads as one strip.
   - SPREAD: one work across the seam of two slides at one scale (slide A shows its left part, B the rest; credit on B).
   - HAND-OVER: a story slide followed by a plate shows the first edge of that next work at its right edge (the work
     crosses the seam), so the words lead into the picture.
   - PLATE (White): the work whole and large, its credit beside it like a wall label, the line under it (first sentence set
     Medium, the rest Regular). DETAIL (Pink): labelled detail crops big, the whole work under them with the area outlined.
   - STORY (White): Inter Tight headline + Baskerville paragraph. QUOTE (Burgundy): Peony Baskerville, source, Cream line.
   - END: fmEnd({bg:'burg'}) with the post's question.
   - REEL (1080×1920): one beat per line, the work whole and big, the words above it on the ground, never on the work;
     Burgundy hook and end, White and Pink alternating between; each beat carries its voice line (vo) for the ATH voice.
   Words, pictures, captions, checks: window.SERIES_PBF (formats/data/portraits-between-friends.js), built from
   docs/series/painting-each-other-v3.json by tools/series-pbf.py. No copy is written here.
   Measuring helpers peoH / peoW / peoNW come from formats/painting-each-other.js (loaded first). Local prefix pbf. */

const PBF = () => window.SERIES_PBF || null;
const PBX = 72, PBW = 936, PBTOP = 128, PBFOOT = 1246, PBTHREAD = 1292;
const PBG = {ink: FC.ink, soft: 'rgba(28,19,16,.74)'};

// ---------- type ----------
const pbP = (style, html) => `<p style="${style}">${html}</p>`;
const pbHead = (fs, c, lh = 1.02, ls = -.03) => `${T_MED};font-size:${fs}px;line-height:${lh};letter-spacing:${ls}em;color:${c}`;
const pbSup = (c, fs = 34, lh = 1.38) => `${T_REG};font-size:${fs}px;line-height:${lh};color:${c}`;
const pbBask = (fs, c, lh = 1.24) => `${BASK};font-size:${fs}px;line-height:${lh};letter-spacing:-.01em;color:${c}`;
const pbLab = c => `${T_MED};font-size:20px;line-height:1.2;letter-spacing:.1em;text-transform:uppercase;color:${c}`;
// the line under a picture: its first sentence in Medium (reads as the slide's title), the rest in Regular
function pbLine(t, dark){
  t = String(t || '').trim(); const m = t.match(/^(.+?[.!?”])\s+(\S[\s\S]*)$/), c1 = dark ? FC.pink : PBG.ink, c2 = dark ? FC.cream : PBG.soft;
  return m ? `<span style="font-weight:500;color:${c1}">${esc(m[1])}</span> <span style="color:${c2}">${peoNW(esc(m[2]))}</span>` : `<span style="font-weight:500;color:${c1}">${peoNW(esc(t))}</span>`;
}
// the hook: second sentence (or the last few words) in Rose Baskerville italic
function pbHook(t){
  t = String(t || '').trim(); const m = t.match(/^(.*?[.!?])\s+(\S.*)$/);
  const [a, b] = m ? [m[1] + ' ', m[2]] : (() => { const w = t.split(' '); return [w.slice(0, -3).join(' ') + ' ', w.slice(-3).join(' ')]; })();
  return `${esc(a.trim())}<br><span style="${BASK};font-style:italic;letter-spacing:-.04em;color:${FC.rose}">${esc(b).replace(/ (\S+)$/, '&nbsp;$1')}</span>`;
}
const pbPill = (t, bg, c, style) => `<div class="a" style="${style}"><span style="display:inline-flex;align-items:center;height:50px;padding:0 24px;border-radius:999px;background:${bg};color:${c};${T_MED};font-size:21px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap">${esc(t)}</span></div>`;
// the thread: same height on every inside slide, edge to edge
const pbThread = c => `<div class="a" data-thread style="left:0;width:1080px;top:${PBTHREAD}px;height:2px;background:${c}"></div>`;

// ---------- pictures ----------
const pbWork = img => img && img.path ? {img: img.path, artist: img.artist || '', title: img.title || '', date: img.date || '', museum: img.museum || '', pd: true} : null;
const pbArtDiv = (u, slot, x, y, w, h) => `<div class="a img" data-slot="${slot}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url(${u});background-size:100% 100%;background-repeat:no-repeat"></div>`;
const pbNat = u => fmNat(u) || {w: 1000, h: 1250};
// a wall label beside the work: artist, title in italic, date, museum (quiet greys, credit size)
const pbLabelHtml = w => `<p style="${T_MED};font-size:20px;line-height:1.3;color:rgba(28,19,16,.78)">${esc(w.artist)}</p>
  <p style="${BASK};font-style:italic;font-size:19px;line-height:1.35;color:rgba(28,19,16,.66);margin-top:4px">${esc(w.title)}</p>
  <p style="${T_REG};font-size:17px;line-height:1.35;color:rgba(28,19,16,.5);margin-top:4px">${esc(w.date)}${w.museum ? '<br>' + esc(w.museum) : ''}</p>`;
function pbWallLabel(w, x, bottom, width){ const h = pbLabelHtml(w), hh = peoH(`<div>${h}</div>`, width); return `<div class="a" style="${CR_HIDE}left:${x}px;width:${width}px;top:${bottom - hh}px">${h}</div>`; }

/* ================= carousel ================= */

// COVER: one grid for every post in the series
function pbCover(d, s, slot){
  // the hook's two sentences on two lines (the size steps down until the longer one fits, 84 at the least)
  const w = pbWork(s.image), HW = 960; let fs = 108, head, hH;
  for (;; fs -= 4) { head = pbP(pbHead(fs, FC.pink, .96, -.035), pbHook(s.head)); hH = peoH(head, HW); if (hH <= 2.2 * fs || fs <= 84) break; }
  // one grid for every cover: the hook's two sentences on two lines, the work in the same box (centred, standing on the foot margin)
  const hTop = 214, aTop = Math.max(452, hTop + hH + 44), aBot = 1350 - 64, u = bkPic(slot, w.img), b = fmFit(u, PBW, aBot - aTop);
  return {bg: FC.burg, html: `${fmBrand(FC.pink)}${fmMonoCover('peony')}
    ${pbPill(s.kicker || d.series, FC.pink, FC.burg, `left:${PBX}px;top:${PBTOP}px`)}
    <div class="a" style="left:${PBX}px;width:${HW}px;top:${hTop}px">${head}</div>
    ${pbArtDiv(u, slot, Math.round(540 - b.w / 2), aBot - b.h, b.w, b.h)}`};
}

// PLATE: returns the slide and where its work sits (a story before it can show the work's first edge)
function pbPlate(s, slot, o = {}){
  const w = pbWork(s.image), u = bkPic(slot, w.img), n = pbNat(u);
  const line = pbP(pbSup(PBG.ink), pbLine(s.line)), lH = peoH(line, 800), lTop = PBFOOT - lH;
  const peek = o.peek || 0, maxH = lTop - 44 - PBTOP;
  // the work as tall as the room allows; the label goes beside it when there is room, else under it
  let h = maxH, wd = Math.round(h * n.w / n.h);
  if (wd > PBW) { wd = PBW; h = Math.round(wd * n.h / n.w); }
  let side = PBW - wd >= 230;
  if (!side) { h = Math.min(h, maxH - 40); wd = Math.round(h * n.w / n.h); if (wd > PBW) { wd = PBW; h = Math.round(wd * n.h / n.w); } }
  const x = PBX - peek, y = PBTOP + (maxH - (side ? 0 : 40) - h);
  const cred = side ? pbWallLabel(w, x + wd + 32, y + h, PBW - wd - 32)
    : fmMicro(w, false, `left:${Math.max(PBX, x)}px;width:${PBW}px;top:${y + h + 12}px`);
  return {art: {u, slot, x, y, w: wd, h}, slide: {bg: FC.white, html: `${fmBrand(FC.burg)}${pbArtDiv(u, slot, x, y, wd, h)}${cred}
    <div class="a" style="left:${PBX}px;width:800px;top:${lTop}px">${line}</div>${pbThread(FC.burg)}`}};
}

// SPREAD: one work across two slides at one scale; A shows the part left of the seam, B the rest
function pbSpread(s, slot){
  const w = pbWork(s.image), u = bkPic(slot, w.img), n = pbNat(u), L = s.lines || [];
  const lines = [0, 1].map(i => pbP(pbSup(PBG.ink), pbLine(L[i] || ''))), lH = Math.max(...lines.map(l => peoH(l, 800)));
  const lTop = PBFOOT - lH, crTop = lTop - 40 - 24;
  let h = crTop - 12 - PBTOP, wd = Math.round(h * n.w / n.h);
  if (wd > 2160 - 2 * PBX) { wd = 2160 - 2 * PBX; h = Math.round(wd * n.h / n.w); }
  const seam = s.seam ?? .5; let xA = Math.round(1080 - seam * wd);
  xA = Math.min(Math.max(xA, PBX), 1080 - 160); if (xA + wd < 1080 + 160) xA = 1080 + 160 - wd;
  const y = crTop - 12 - h, xB = xA - 1080;
  const mk = (x, i, credit) => ({bg: FC.white, html: `${fmBrand(FC.burg)}${pbArtDiv(u, slot, x, y, wd, h)}
    ${credit ? fmMicro(w, false, `left:${PBX}px;width:${PBW}px;top:${crTop}px`) : ''}
    <div class="a" style="left:${PBX}px;width:800px;top:${lTop}px">${lines[i]}</div>${pbThread(FC.burg)}`});
  return [mk(xA, 0, false), mk(xB, 1, true)];
}

// DETAIL: the labelled detail crop(s) big across the top, the whole work under them with the area outlined, the words beside it
function pbDetail(s, slot){
  const w = pbWork(s.image), D = (s.details || []).filter(x => x && x.path), gap = 20;
  const asp = D.map(x => (x.w || 4) / (x.h || 3)), sum = asp.reduce((a, b) => a + b, 0) || 1;
  const rowH = Math.min(680, Math.round((PBW - gap * (D.length - 1)) / sum));
  let cx = PBX; const crops = D.map((x, i) => { const cw = Math.round(rowH * asp[i]), k = `${slot}d${i + 1}`, h = pbArtDiv(bkPic(k, x.path), k, cx, PBTOP, cw, rowH); cx += cw + gap; return h; }).join('');
  const labTop = PBTOP + rowH + 14, low = labTop + 24 + 40;
  const u = bkPic(slot, w.img), n = pbNat(u);
  const look = pbP(pbHead(40, FC.burg, 1.12, -.02), peoNW(esc(s.look || ''))), line = pbP(pbSup(PBG.ink, 30, 1.4), pbLine(s.line));
  // the whole work as tall as the words beside it allow (both end on the foot line)
  let th = PBFOOT - 52 - low, tw, colW, tH;
  for (;;) { tw = Math.round(th * n.w / n.h); colW = PBW - tw - 40; tH = peoH(look, colW) + 24 + peoH(line, colW); if ((tH <= th && colW >= 440) || th < 260) break; th -= 10; }
  const tTop = PBFOOT - 52 - th, marks = D.map(x => { const [a, b, c, e] = x.box || [0, 0, 0, 0]; return `<div class="a" style="left:${Math.round(PBX + a * tw) - 3}px;top:${Math.round(tTop + b * th) - 3}px;width:${Math.round((c - a) * tw) + 6}px;height:${Math.round((e - b) * th) + 6}px;border:3px solid ${FC.burg};border-radius:6px"></div>`; }).join('');
  const colX = PBX + tw + 40, textTop = tTop + th - tH;
  return {bg: FC.pink, html: `${fmBrand(FC.burg)}${crops}
    <p class="a" style="left:${PBX}px;top:${labTop}px;${pbLab(FC.burg)}">Detail</p>
    ${pbArtDiv(u, slot, PBX, tTop, tw, th)}${marks}
    ${fmMicro(w, false, `left:${PBX}px;width:${tw}px;top:${tTop + th + 8}px`)}
    <div class="a" style="left:${colX}px;width:${colW}px;top:${textTop}px">${look}</div>
    <div class="a" style="left:${colX}px;width:${colW}px;top:${textTop + peoH(look, colW) + 24}px">${line}</div>${pbThread(FC.burg)}`};
}

// STORY: headline + paragraph on White; o.art = the next plate's work, shown entering from the right edge
function pbStory(s, o = {}){
  const a = o.art, room = a ? 1080 - (a.x + 1080) : 0, colW = a ? Math.min(PBW, 1080 - room - PBX - 64) : PBW;
  const head = pbP(pbHead(72, PBG.ink), peoNW(esc(s.head || ''))), hH = peoH(head, colW);
  let fs = 56, body = pbP(pbBask(fs, PBG.ink), peoNW(esc(s.body || ''))), bH = peoH(body, colW);
  while (hH + 44 + bH > PBFOOT - 200 && fs > 44) { fs -= 2; body = pbP(pbBask(fs, PBG.ink), peoNW(esc(s.body || ''))); bH = peoH(body, colW); }
  const top = Math.round(PBTOP + 40 + Math.max(0, (PBFOOT - PBTOP - 40 - hH - 44 - bH) / 2));
  return {bg: FC.white, html: `${fmBrand(FC.burg)}${a ? pbArtDiv(a.u, a.slot, a.x + 1080, a.y, a.w, a.h) : ''}
    <div class="a" style="left:${PBX}px;width:${colW}px;top:${top}px">${head}</div>
    <div class="a" style="left:${PBX}px;width:${colW}px;top:${top + hH + 44}px">${body}</div>${pbThread(FC.burg)}`};
}

// QUOTE: their words in Peony Baskerville on Burgundy, the source, then the line that carries the story on
function pbQuote(s){
  const q = String(s.quote || '').trim(); let fs = q.length > 110 ? 58 : 64;
  let quote = pbP(pbBask(fs, FC.pink, 1.22), peoNW(`“${esc(q)}”`)), qH = peoH(quote, PBW);
  const src = pbP(`${T_MED};font-size:24px;line-height:1.35;letter-spacing:.01em;color:rgba(250,210,225,.78)`, esc(s.attribution || '')), sH = peoH(src, PBW);
  const line = pbP(pbSup(FC.cream, 34), pbLine(s.line, true)), lH = s.line ? peoH(line, 800) : 0;
  while (qH + 32 + sH + 80 + lH > PBFOOT - PBTOP - 60 && fs > 50) { fs -= 2; quote = pbP(pbBask(fs, FC.pink, 1.22), peoNW(`“${esc(q)}”`)); qH = peoH(quote, PBW); }
  const top = Math.round(PBTOP + 60 + Math.max(0, (PBFOOT - lH - 80 - (PBTOP + 60) - qH - 32 - sH) / 2));
  return {bg: FC.burg, html: `${fmBrand(FC.pink)}
    <div class="a" style="left:${PBX}px;width:${PBW}px;top:${top}px">${quote}</div>
    <div class="a" style="left:${PBX}px;width:${PBW}px;top:${top + qH + 32}px">${src}</div>
    ${lH ? `<div class="a" style="left:${PBX}px;width:800px;top:${PBFOOT - lH}px">${line}</div>` : ''}${pbThread(FC.rose)}`};
}

function pbEnd(s){ const e = fmEnd({bg: 'burg', head: esc(s.head || ''), sub: esc(s.sub || s.body || '')}); e.html += pbThread(FC.rose); return e; }

function pbSlides(P){
  const d = PBF(), sl = P.slides || [], slot = n => `fm_${P.id}_${n}`, out = [], plates = {};
  // plates first, so a story knows where the next work sits
  sl.forEach((s, j) => { if (s.type === 'plate' && s.image) plates[j] = pbPlate(s, slot(j + 1), {peek: sl[j - 1] && sl[j - 1].type === 'story' ? 180 : 0}); });
  sl.forEach((s, j) => {
    const t = s.type;
    if (t === 'cover') out.push(pbCover(d, s, slot(j + 1)));
    else if (t === 'plate' && plates[j]) out.push(plates[j].slide);
    else if (t === 'spread' && s.image) out.push(...pbSpread(s, slot(j + 1)));
    else if (t === 'detail' && s.image) out.push(pbDetail(s, slot(j + 1)));
    else if (t === 'quote') out.push(pbQuote(s));
    else if (t === 'end' || t === 'question') out.push(pbEnd(s));
    else out.push(pbStory(s, {art: plates[j + 1] && plates[j + 1].art}));
  });
  return out;
}

/* ================= reel (1080×1920) ================= */
// key text between y 250 and 1580. Hook and end on Burgundy, the beats between alternate White and Pink.
function pbReel(P){
  const d = PBF(), B = (P.reel || {}).beats || [], last = B.length - 1;
  return B.map((b, j) => {
    const n = j + 1, w = pbWork(b.image), hook = j === 0, end = j === last, dark = hook || end;
    const bg = dark ? FC.burg : (j % 2 ? FC.white : FC.pink), ink = dark ? FC.pink : PBG.ink, txt = String(b.text || '').trim();
    const quote = /^[“"]/.test(txt), fs = quote ? 84 : 92;
    const head = pbP(quote ? `${BASK};font-style:italic;font-size:${fs}px;line-height:1.14;letter-spacing:-.02em;color:${dark ? FC.rose : FC.burg}` : pbHead(fs, ink, 1, -.035), peoNW(esc(txt))), hH = peoH(head, PBW);
    const tTop = hook ? 400 : end ? 420 : 300;
    const boxY = tTop + hH + 64, boxB = 1560 - (hook ? 0 : 44);
    const u = w ? bkPic(`rfm_${P.id}_${n}`, w.img) : '', f = w ? fmFit(u, PBW, boxB - boxY) : {w: 0, h: 0}, bx = Math.round(PBX + (PBW - f.w) / 2);
    const top = hook ? `${ivMono('peony', 'left:900px;width:130px;top:150px;height:74px')}${pbPill(d.series, FC.pink, FC.burg, `left:${PBX}px;top:300px`)}`
      : end ? fmMonoEnd('peony', 190) : '';
    return fmReelBeat({post: P.id, n, img: w, bg, box: [bx, boxY, f.w, f.h], vo: b.vo || '', dur: Math.max(4, +b.seconds || 4.5), label: hook ? 'Hook' : end ? 'End' : undefined,
      html: `${hook || end ? '' : fmBrand(FC.burg, 150)}${hook ? fmBrand(FC.pink, 150) : ''}${top}
        <div class="a" style="left:${PBX}px;width:${PBW}px;top:${tTop}px${end ? ';text-align:center' : ''}">${head}</div>
        ${w && !hook ? fmMicro(w, dark, `left:${PBX}px;width:${PBW}px;top:${boxY + f.h + 14}px;text-align:center`) : ''}`});
  });
}

/* ================= registration ================= */
(function pbRegister(){
  const d = PBF(); if (!d) { console.warn('portraits-between-friends: window.SERIES_PBF missing (load formats/data/portraits-between-friends.js first)'); return; }
  (d.posts || []).forEach(P0 => {
    const get = () => ((PBF() || {}).posts || []).find(p => p.id === P0.id) || P0;
    fmtPost({id: P0.id, format: 'themed-artists', keyword: d.keyword || undefined,
      title: `${d.series}: ${P0.id === 'pbf-overview' ? 'the overview' : P0.title}`,
      what: `Series v3: seamless swipe (one work across two slides), covers as a set, voiced reel. ${P0.goal || ''}`,
      note: 'Words, pictures, captions and checks come from docs/series/painting-each-other-v3.json (rebuild: python3 tools/series-pbf.py)',
      cap: P0.caption || '', reelCap: (P0.reel || {}).caption || '', checks: P0.checks || [], proof: P0.proof || null,
      slides(){ return pbSlides(get()); },
      reel(){ return pbReel(get()); }});
  });
})();
