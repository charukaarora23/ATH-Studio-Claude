/* ATH Post Studio · FORMATS · Series "Artists painting each other" (format id 'themed-artists'): the pilot that sets the v2 standard.
   Five carousels (overview + four friendships) and five reels, ONE package (docs/formats-design.md, v2):
   - surfaces White, Pink, Burgundy only (no Black, no Night); Rose for one phrase on Burgundy only
   - cover: Burgundy, series pill, the portrait whole, big Inter Tight headline with one Rose Baskerville-italic phrase, the pair under it
   - inside: the artwork whole and as large as the slide allows, brand line only, fmMicro credit under every image
   - the four text layouts, nothing else: Context (White: Burgundy caps label, headline, Baskerville paragraph) · Statement
     (Burgundy: the takeaway, Peony headline with one Rose phrase, the work whole above) · Quote (Burgundy: Peony Baskerville,
     source line in Inter Tight) · Question (Pink: Inter Tight, the prompt in Burgundy) · end = fmEnd({bg:'burg'})
   - the overview's four pair slides carry the gardens device she liked (giant surnames, the work under it), moved onto Pink
   - reels: the same grounds and type, fmReelBeat (artwork whole in a box), first beat = the cover hook, last beat = brand end
   Every word, picture, caption and source comes from window.SERIES_PEO (formats/data/painting-each-other.js), built from
   docs/series/painting-each-other.json by tools/series-data.py. Nothing here hard-codes copy: fix text in the JSON, rebuild.
   Local helpers are prefixed peo. */

const PEO = () => window.SERIES_PEO || null;
const PEO_GREY = 'rgba(28,19,16,.78)';
const peoId = jsonId => 'peo-' + String(jsonId).replace(/^pe-/, '');
const peoPosts = () => { const d = PEO(); return d ? [d.overview, ...(d.deep || [])].filter(Boolean) : []; };
const peoPost = id => peoPosts().find(p => peoId(p.id) === id);
// which phrase carries the accent, per post (styling only; if the words change and the phrase is gone, the rule below decides)
const PEO_EM = {'peo-pissarro-cezanne': {cover: '“pupil of Pissarro”', reel: 'Pissarro\'s pupil.'}};

// ---------- text helpers ----------
// keep the last two words together (no widow), outside tags only
const peoNW = t => { t = String(t); const i = t.lastIndexOf('>'), a = t.slice(0, i + 1), b = t.slice(i + 1); return /\S \S+\s*$/.test(b) ? a + b.replace(/ (\S+)\s*$/, '&nbsp;$1') : t; };
// split a headline into [before, accent]: an explicit phrase, else the last sentence, else after the last comma, else the last three words
function peoSplit(t, phrase){
  t = String(t || '').trim(); if (phrase && t.includes(phrase)) { const i = t.lastIndexOf(phrase); return [t.slice(0, i), phrase, t.slice(i + phrase.length)]; }
  const ok = x => x.split(/\s+/).length <= 6;   // an accent is a phrase, never half the sentence
  const s = t.match(/^(.*[.!?”])\s+(\S.*)$/); if (s && ok(s[2])) return [s[1] + ' ', s[2], ''];
  const c = t.lastIndexOf(', '); if (c > 0 && c < t.length - 6 && ok(t.slice(c + 2))) return [t.slice(0, c + 2), t.slice(c + 2), ''];
  const w = t.split(' '); return w.length > 4 ? [w.slice(0, -3).join(' ') + ' ', w.slice(-3).join(' '), ''] : ['', t, ''];
}
// the accent: Rose, either Baskerville italic (covers) or Inter Tight (statements)
const peoEm = (t, c, italic, phrase) => { const [a, b, z] = peoSplit(t, phrase);
  return peoNW(`${esc(a)}<span style="color:${c};${italic ? `${BASK};font-style:italic;letter-spacing:-.02em` : ''}">${esc(b).replace(/ (\S+)$/, '&nbsp;$1')}</span>${esc(z)}`); };
const peoP = (style, html) => `<p style="${style}">${html}</p>`;
const S_HEAD = (fs, c, lh = 1.02, ls = -.03) => `${T_MED};font-size:${fs}px;line-height:${lh};letter-spacing:${ls}em;color:${c}`;
const S_SUP = (c, fs = 30) => `${T_REG};font-size:${fs}px;line-height:1.42;color:${c}`;
const S_BASK = (fs, c) => `${BASK};font-size:${fs}px;line-height:1.2;letter-spacing:-.01em;color:${c}`;
const S_LAB = c => `${T_MED};font-size:24px;line-height:1.2;letter-spacing:.1em;text-transform:uppercase;color:${c}`;

// measured with the real fonts in the real slide CSS, so blocks stack without gaps or overlaps
let PEOM = null;
if (document.fonts) ["500 80px 'ATH Tight'", "400 30px 'ATH Tight'", "400 56px 'ATH Bask'", "italic 400 56px 'ATH Bask'"].forEach(f => document.fonts.load(f));
function peoH(html, w){
  if (!PEOM) { PEOM = document.createElement('div'); PEOM.className = 'post'; PEOM.setAttribute('aria-hidden', 'true'); PEOM.style.cssText = 'position:absolute;left:-30000px;top:0;height:auto;visibility:hidden;pointer-events:none'; document.body.appendChild(PEOM); }
  PEOM.innerHTML = `<div style="width:${w}px">${html}</div>`; return PEOM.firstElementChild.offsetHeight;
}
// the work's credit object from the JSON picture (title/date as the fact-checker left them)
const peoWork = img => img && img.path ? {img: img.path, artist: img.artist || '', title: img.title || '', date: img.date || '', museum: img.museum || '', pd: true} : null;
// an artwork whole, fitted to a box; returns its placed rectangle
function peoArt(w, slot, box){
  const u = bkPic(slot, w.img), b = fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - b.w) * (box.ax ?? 0)), y = Math.round(box.y + (box.h - b.h) * (box.ay ?? 1));
  return {x, y, w: b.w, h: b.h, html: ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)};
}
const peoPill = (t, bg, c, style) => `<div class="a" style="${style}"><span style="display:inline-flex;align-items:center;height:52px;padding:0 26px;border-radius:999px;background:${bg};color:${c};${T_MED};font-size:22px;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap">${esc(t)}</span></div>`;

/* ================= the carousel layouts ================= */
const X = 72, W = 936;

// COVER (Burgundy): series pill, the portrait whole, the hook with one Rose italic phrase, the pair (or the promise) under it
function peoCover(d, P, s, slot){
  const em = (PEO_EM[peoId(P.id)] || {}).cover, w = peoWork(s.image);
  let fs = 108, head = peoP(S_HEAD(fs, FC.pink, .96, -.035), peoEm(s.head, FC.rose, true, em)); let hH = peoH(head, W);
  const sub = peoP(S_SUP(FC.cream, 32), peoNW(esc(s.body || ''))), sH = s.body ? peoH(sub, 800) : 0;
  // the work keeps at least 600 px: a longer hook steps the headline down (inside the guide's cover range, 92 at the least)
  while (fs > 92 && 1350 - 64 - sH - (sH ? 30 : 0) - hH - 52 - 218 < 600) { fs -= 8; head = peoP(S_HEAD(fs, FC.pink, .96, -.035), peoEm(s.head, FC.rose, true, em)); hH = peoH(head, W); }
  const subTop = 1350 - 64 - sH, headTop = subTop - (sH ? 30 : 0) - hH;
  const a = w ? peoArt(w, slot, {x: X, y: 218, w: W, h: headTop - 52 - 218, ax: 0, ay: 1}) : {html: ''};
  return {bg: FC.burg, html: `${fmBrand(FC.pink)}${fmMonoCover('peony')}
    ${peoPill(d.series || 'Artists painting each other', FC.pink, FC.burg, `left:${X}px;top:128px`)}
    ${a.html}
    <div class="a" style="left:${X}px;width:${W}px;top:${headTop}px">${head}</div>
    ${s.body ? `<div class="a" style="left:${X}px;width:800px;top:${subTop}px">${sub}</div>` : ''}`};
}

// CONTEXT (White): the post's label in Burgundy caps, the headline, a Baskerville paragraph. Vertically centred block.
function peoContext(label, s){
  let fs = 52; const head = peoP(S_HEAD(76, FC.ink), peoNW(esc(s.head || ''))), hH = peoH(head, W), lab = peoP(S_LAB(FC.burg), esc(label)), lH = peoH(lab, W);
  let body = peoP(S_BASK(fs, FC.ink), peoNW(esc(s.body || ''))), bH = s.body ? peoH(body, W) : 0;
  while (s.body && lH + 36 + hH + 44 + bH > 1100 && fs > 44) { fs -= 2; body = peoP(S_BASK(fs, FC.ink), peoNW(esc(s.body))); bH = peoH(body, W); }
  const tot = lH + 36 + hH + (bH ? 44 + bH : 0), top = Math.round(Math.max(150, 140 + (1350 - 140 - 90 - tot) / 2));
  return {bg: FC.white, html: `${fmBrand(FC.burg)}
    <div class="a" style="left:${X}px;width:${W}px;top:${top}px">${lab}</div>
    <div class="a" style="left:${X}px;width:${W}px;top:${top + lH + 36}px">${head}</div>
    ${bH ? `<div class="a" style="left:${X}px;width:${W}px;top:${top + lH + 36 + hH + 44}px">${body}</div>` : ''}`};
}

/* PLATE: the work whole and as large as the slide allows, its credit right under it, the headline and the story at the foot.
   g = 'white' | 'pink' (look-closer) | 'burg' (the takeaway Statement: Peony headline with one Rose phrase).
   o.names = the overview's pair device: the two surnames as giant Burgundy type above the work (Pink ground). */
function peoPlate(s, slot, g, o = {}){
  const pal = {white: {bg: FC.white, h: FC.ink, b: PEO_GREY, brand: FC.burg, dark: false}, pink: {bg: FC.pink, h: FC.ink, b: PEO_GREY, brand: FC.burg, dark: false},
    burg: {bg: FC.burg, h: FC.pink, b: FC.cream, brand: FC.pink, dark: true}}[g];
  const w = peoWork(s.image);
  const hFs = g === 'burg' ? 72 : 58, headHtml = g === 'burg' ? peoEm(s.head, FC.rose, false) : peoNW(esc(s.head || ''));
  const head = peoP(S_HEAD(hFs, pal.h), headHtml), hH = peoH(head, W);
  const body = peoP(S_SUP(pal.b, 30), peoNW(esc(s.body || ''))), bH = s.body ? peoH(body, 800) : 0;
  const bodyTop = 1350 - 60 - bH, headTop = bodyTop - (bH ? 22 : 0) - hH;
  let top = 128, names = '';
  if (o.names) { const [a, b] = o.names; let nf = 156; const mk = f => peoP(`${S_HEAD(f, FC.burg, .9, -.055)};white-space:nowrap`, `${esc(a)} <span style="${BASK};font-style:italic;letter-spacing:-.02em">&amp;</span> ${esc(b)}`);
    let n = mk(nf); while (peoW(n) > W && nf > 84) { nf -= 4; n = mk(nf); }
    names = `<div class="a" style="left:${X - 4}px;width:${W + 8}px;top:112px">${n}</div>`; top = 112 + Math.round(nf * .9) + 44; }
  const crH = 24, artBottom = headTop - 40 - crH - 12;
  const a = peoArt(w, slot, {x: X, y: top, w: W, h: artBottom - top, ax: 0, ay: 1});
  return {bg: pal.bg, html: `${fmBrand(pal.brand)}${names}${a.html}
    ${fmMicro(w, pal.dark, `left:${a.x}px;width:${W - (a.x - X)}px;top:${a.y + a.h + 12}px`)}
    <div class="a" style="left:${X}px;width:${W}px;top:${headTop}px">${head}</div>
    ${bH ? `<div class="a" style="left:${X}px;width:800px;top:${bodyTop}px">${body}</div>` : ''}`};
}
function peoW(html){ if (!PEOM) peoH('', 10); PEOM.innerHTML = `<div style="display:inline-block;white-space:nowrap">${html}</div>`; return PEOM.firstElementChild.offsetWidth; }

// QUOTE (Burgundy): their words in Peony Baskerville, the source line under it, the context (if any) in Cream at the foot
function peoQuote(s){
  const q = String(s.head || '').trim(); let fs = q.length > 170 ? 54 : q.length > 110 ? 60 : 64;
  let quote = peoP(S_BASK(fs, FC.pink), peoNW(esc(q))), qH = peoH(quote, W);
  const src = peoP(`${T_MED};font-size:24px;line-height:1.35;letter-spacing:.01em;color:rgba(250,210,225,.8)`, esc(s.attribution || '')), srcH = s.attribution ? peoH(src, W) : 0;
  const body = peoP(S_SUP(FC.cream, 30), peoNW(esc(s.body || ''))), bH = s.body ? peoH(body, 800) : 0;
  while (qH + 32 + srcH + (bH ? 72 + bH : 0) > 1080 && fs > 48) { fs -= 2; quote = peoP(S_BASK(fs, FC.pink), peoNW(esc(q))); qH = peoH(quote, W); }
  const tot = qH + 32 + srcH + (bH ? 72 + bH : 0), top = Math.round(Math.max(150, 130 + (1350 - 130 - 90 - tot) / 2));
  return {bg: FC.burg, html: `${fmBrand(FC.pink)}
    <div class="a" style="left:${X}px;width:${W}px;top:${top}px">${quote}</div>
    ${srcH ? `<div class="a" style="left:${X}px;width:${W}px;top:${top + qH + 32}px">${src}</div>` : ''}
    ${bH ? `<div class="a" style="left:${X}px;width:800px;top:${top + qH + 32 + srcH + 72}px">${body}</div>` : ''}`};
}

// QUESTION (Pink): the question big in Ink, the prompt in Burgundy under it
function peoQuestion(s){
  let fs = 84; let head = peoP(S_HEAD(fs, FC.ink, 1, -.035), peoNW(esc(s.head || ''))), hH = peoH(head, W);
  if (hH > 84 * 5) { fs = 76; head = peoP(S_HEAD(fs, FC.ink, 1, -.035), peoNW(esc(s.head))); hH = peoH(head, W); }
  const sub = peoP(`${T_MED};font-size:36px;line-height:1.35;letter-spacing:-.01em;color:${FC.burg}`, peoNW(esc(s.body || ''))), sH = s.body ? peoH(sub, 800) : 0;
  const tot = hH + (sH ? 48 + sH : 0), top = Math.round(Math.max(170, 130 + (1350 - 130 - 120 - tot) / 2));
  return {bg: FC.pink, html: `${fmBrand(FC.burg)}
    <div class="a" style="left:${X}px;width:${W}px;top:${top}px">${head}</div>
    ${sH ? `<div class="a" style="left:${X}px;width:800px;top:${top + hH + 48}px">${sub}</div>` : ''}`};
}

// the overview's pair slides: find which friendship a slide is about (both surnames in its words or its picture)
function peoPairOf(s, i){
  const deep = (PEO() || {}).deep || [], txt = [s.head, s.body, s.image && s.image.title, s.image && s.image.artist].join(' ');
  const names = p => String(p.title || '').split(/\s+and\s+/i).map(x => x.trim()).filter(Boolean);
  const hit = deep.find(p => { const n = names(p); return n.length === 2 && n.every(x => txt.includes(x)); });
  return names(hit || deep[i] || {title: ''});
}

// one carousel from the JSON post
function peoSlides(P){
  const d = PEO(), id = peoId(P.id), sl = P.slides || [], slot = n => `fm_${id}_${n}`, out = [];
  const label = P === d.overview ? (d.series || '') : (P.title || '');
  const qAt = sl.findIndex(s => s.type === 'question');
  let takeaway = -1; for (let j = (qAt < 0 ? sl.length : qAt) - 1; j > 0; j--) { if (sl[j].image) { if (sl[j].type === 'context' && !(sl[j - 1] && sl[j - 1].type === 'quote')) takeaway = j; break; } }
  let pairN = 0;
  sl.forEach((s, j) => {
    const t = s.type;
    if (t === 'cover') out.push(peoCover(d, P, s, slot(j + 1)));
    else if (t === 'end') out.push(fmEnd({bg: 'burg', head: esc(s.head || ''), sub: esc(s.body || ''), kw: d.keyword}));
    else if (t === 'question') out.push(peoQuestion(s));
    else if (t === 'quote') out.push(peoQuote(s));
    else if (t === 'pair' && s.image) out.push(peoPlate(s, slot(j + 1), 'pink', {names: peoPairOf(s, pairN++)}));
    else if (s.image) out.push(peoPlate(s, slot(j + 1), j === takeaway ? 'burg' : /^look\b/i.test(s.head || '') ? 'pink' : 'white'));
    else out.push(peoContext(label, s));
  });
  return out;
}

/* ================= the reel (1080×1920): same grounds, same type, the work whole ================= */
// safe area: key text between y 250 and 1580 (Instagram covers the top and the caption area)
function peoReel(P){
  const d = PEO(), id = peoId(P.id), R = ((d.reels || []).find(r => r.post === P.id) || {beats: []}).beats, last = R.length - 1, out = [];
  R.forEach((b, j) => {
    const w = peoWork(b.image), txt = String(b.text || '').trim(), dur = +b.seconds || 2.5, n = j + 1;
    if (j === last) { out.push(peoReelEnd(d, txt, dur)); return; }
    if (!w) {
      if (j === last - 1) { // the question (Pink)
        const head = peoP(S_HEAD(96, FC.ink, 1, -.035), peoNW(esc(txt))), hH = peoH(head, W), top = Math.round(250 + (1330 - hH) / 2);
        out.push({h: 1920, bg: FC.pink, dur, label: 'Question', html: `${fmBrand(FC.burg, 150)}<div class="a" style="left:${X}px;width:${W}px;top:${top}px">${head}</div>`}); return; }
      const m = txt.match(/^\s*(“[^”]*”)\s*(.*)$/);
      if (m) { // a quote: Peony Baskerville, the source under it
        const q = peoP(S_BASK(88, FC.pink), peoNW(esc(m[1]))), qH = peoH(q, W), src = m[2] ? peoP(`${T_MED};font-size:34px;line-height:1.35;color:rgba(250,210,225,.8)`, esc(m[2])) : '', sH = src ? peoH(src, W) : 0;
        const top = Math.round(250 + (1330 - qH - (sH ? 40 + sH : 0)) / 2);
        out.push({h: 1920, bg: FC.burg, dur, label: 'Quote', html: `${fmBrand(FC.pink, 150)}<div class="a" style="left:${X}px;width:${W}px;top:${top}px">${q}</div>${src ? `<div class="a" style="left:${X}px;width:${W}px;top:${top + qH + 40}px">${src}</div>` : ''}`}); return; }
      // a statement: Peony with one Rose phrase
      const h = peoP(S_HEAD(100, FC.pink, 1, -.035), peoEm(txt, FC.rose, false)), hH = peoH(h, W), top = Math.round(250 + (1330 - hH) / 2);
      out.push({h: 1920, bg: FC.burg, dur, label: 'Words', html: `${fmBrand(FC.pink, 150)}<div class="a" style="left:${X}px;width:${W}px;top:${top}px">${h}</div>`}); return;
    }
    // an artwork beat: words on top, the work whole under them, its credit under the work. Beat 1 = the cover hook (Burgundy, no credit)
    const hook = j === 0, bg = hook ? FC.burg : FC.white, ink = hook ? FC.pink : FC.ink;
    const pill = hook ? peoPill(d.series || '', FC.pink, FC.burg, `left:${X}px;top:262px`) : '';
    const tTop = hook ? 346 : 270, fs = hook ? 96 : 78;
    const head = peoP(S_HEAD(fs, ink, 1, -.035), hook ? peoEm(txt, FC.rose, true, (PEO_EM[id] || {}).reel || (PEO_EM[id] || {}).cover) : peoNW(esc(txt))), hH = peoH(head, W);
    const boxY = tTop + hH + 56, boxB = 1560 - (hook ? 0 : 40), u = bkPic(`rfm_${id}_${n}`, w.img), f = fmFit(u, W, boxB - boxY);
    const bx = Math.round(X + (W - f.w) / 2);
    const beat = fmReelBeat({post: id, n, img: w, bg, box: [bx, boxY, f.w, f.h], dur, label: hook ? 'Hook' : undefined,
      html: `${fmBrand(hook ? FC.pink : FC.burg, 150)}${pill}<div class="a" style="left:${X}px;width:${W}px;top:${tTop}px">${head}</div>
        ${hook ? '' : fmMicro(w, false, `left:${bx}px;width:${Math.max(f.w, 600)}px;top:${boxY + f.h + 14}px`)}`});
    out.push(beat);
  });
  return out;
}
// the reel's end beat: the brand end card at 1080×1920 (monogram top centre, the keyword pill, the line, the handle)
function peoReelEnd(d, txt, dur){
  const line = peoP(`${BASK};font-size:60px;line-height:1.25;color:${FC.white}`, peoNW(esc(txt)));
  return {h: 1920, bg: FC.burg, dur, label: 'End', html: `${fmMonoEnd('peony', 360)}
    <div class="a" style="left:110px;right:110px;top:600px;height:760px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:48px">
      <span style="display:inline-flex;align-items:center;height:84px;padding:0 44px;border-radius:999px;background:${FC.pink};color:${FC.burg};${T_MED};font-size:32px;letter-spacing:.06em">COMMENT ${esc(d.keyword || '')}</span>
      <div style="width:120px;border-top:2px solid ${FC.rose}"></div>
      ${line}</div>
    <p class="a c" style="left:0;right:0;top:1480px;${T_REG};font-size:30px;letter-spacing:.04em;color:${FC.pink}">@artstoheartsproject</p>`};
}

/* ================= captions, sources, registration ================= */
function peoChecks(P){
  const d = PEO(), C = d.checks;
  // the fact-checker's verdicts, keyed 'overview' / '<post id>' / '<post id>-reel': confirmed and corrected (text now matches the
  // source) count as confirmed; cut claims are no longer in the post and are left out; anything else stays unconfirmed (do not post)
  if (C && typeof C === 'object') {
    const keys = P === d.overview ? ['overview', P.id, P.id + '-reel'] : [P.id, P.id + '-reel'];
    return keys.flatMap(k => C[k] || []).filter(c => c.status !== 'cut')
      .map(c => ({claim: c.claim, source: c.source, url: c.url, note: c.note, status: /^(confirmed|corrected)$/i.test(c.status) ? 'confirmed' : 'unconfirmed', was: c.status}));
  }
  return [];
}
// v2 was rejected on Dec 2 2026 and replaced by Portraits between friends (formats/portraits-between-friends.js). Registered
// without checks/proof, these posts sit under 'Earlier drafts' in the drawer. Set to false to list them as current again.
const PEO_V1 = true;
(function peoRegister(){
  const d = PEO(); if (!d) { console.warn('painting-each-other: window.SERIES_PEO missing (load formats/data/painting-each-other.js first)'); return; }
  const cap = (P, kind) => ((d.captions || []).find(c => c.kind === kind && (c.post === P.id || c.post === P.id + '-reel')) || {}).text || '';
  peoPosts().forEach(P0 => {
    const id = peoId(P0.id), get = () => peoPost(id) || P0, proof = P0.proof || (d.proof && (d.proof[P0.id] || (d.proof.at ? d.proof : null))) || null;
    fmtPost({id, format: 'themed-artists', keyword: d.keyword,
      title: P0 === d.overview ? `${d.series}: the overview` : `${d.series}: ${P0.title}`,
      what: `Series pilot (v2 package). ${P0.goal || ''}`,
      note: 'Words, pictures, captions and sources come from docs/series/painting-each-other.json (rebuild: python3 tools/series-data.py)',
      cap: cap(P0, 'carousel'), reelCap: cap(P0, 'reel'), ...(PEO_V1 ? {} : {checks: peoChecks(P0), proof}),
      slides(){ return peoSlides(get()); },
      reel(){ return peoReel(get()); }});
  });
})();
