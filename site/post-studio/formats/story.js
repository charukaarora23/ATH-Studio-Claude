/* ATH Post Studio · FORMATS · the reusable STORY template (v3, Dec 2 2026, after the owner's second review).
   Any story script in docs/series/<name>.json becomes a feed carousel + a voiced reel with no new code (python3 tools/story-data.py).
   v3 = the house styles, alternating, no Black:
   - cover   = the Artist-interview cover (BKT.hcover: picture full bleed, label, big bold white headline, corners + arrow)
   - face    = the interview portrait (BKT.hface: person full bleed, label, huge name, a line)
   - photo   = a photo full bleed with a label and a bold line (hcover look without the monogram)
   - plate   = an artwork whole and big on White or Pink with its credit and a bold line under it
   - caps    = the Creative Fund statement (FDT.wall: big capitals, one **phrase** in Burgundy/Rose) on Pink / White / Burgundy
   - heart   = the Heart List text (BKT.htext: Baskerville Burgundy, the first sentence in Pink)
   - end     = the brand end card (BKT.keyEnd: monogram, the line, FOLLOW, the handle)
   Reel: photos full bleed / artworks whole on White or Pink / caps beats on Pink, Burgundy, White; the narration (one take,
   ATH voice) runs as subtitles; a music bed and soft whooshes are added by the reel engine. Under a minute. */

const ST_SHADOW = 'text-shadow:0 2px 3px rgba(0,0,0,.35),0 0 28px rgba(0,0,0,.55)';
const ST_G = {pink: FC.pink, white: FC.white, burg: FC.burg};
let STM = null;
function stH(html, w){
  if (!STM) { STM = document.createElement('div'); STM.className = 'post'; STM.setAttribute('aria-hidden', 'true'); STM.style.cssText = 'position:absolute;left:-30000px;top:0;height:auto;visibility:hidden;pointer-events:none'; document.body.appendChild(STM); }
  STM.innerHTML = `<div style="width:${w}px">${html}</div>`; return STM.firstElementChild.offsetHeight;
}
const stNW = t => esc(String(t || '')).replace(/ (\S+)\s*$/, '&nbsp;$1');
// **phrase** -> Baskerville italic in the accent colour (lower case even inside a caps line: Baskerville is never set in capitals)
const stEm = (t, c) => stNW(String(t || '')).replace(/\*\*(.+?)\*\*/g, (m, x) => `<span style="${BASK};font-style:italic;font-weight:400;text-transform:none;letter-spacing:-.02em;font-size:1.06em;color:${c}">${x}</span>`);
const stCred = (im, c, style) => im ? `<p class="a" style="${style};${T_REG};font-size:17px;line-height:1.3;color:${c}">${esc(im.artist || '')}${im.title ? ', ' + fmIt(esc(im.title)) : ''}${im.date ? ', ' + esc(im.date) : ''}</p>` : '';
function stFit(im, slot, box){
  const u = bkPic(slot, im.path), b = im.w ? bkFitBox({w: im.w, h: im.h}, box.w, box.h) : fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - b.w) / 2), y = Math.round(box.y + (box.h - b.h) * (box.ay ?? .5));
  return {x, y, w: b.w, h: b.h, u, html: ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)};
}
// caps statement (Creative Fund wall), with **phrase** emphasis
function stCaps(words, sub, g){
  const dk = g === 'burg', ink = dk ? FC.white : FC.ink, em = dk ? FC.rose : FC.burg, n = words.length, fs = n > 60 ? 92 : n > 40 ? 104 : 118;
  const head = `<p style="${T_MED};font-size:${fs}px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:${ink}">${stEm(words, em)}</p>`, hH = stH(head, 960);
  const s2 = sub ? `<p style="${BASK};font-size:40px;line-height:1.35;color:${ink}">${stEm(sub, em)}</p>` : '', sH = s2 ? stH(s2, 880) : 0;
  const top = Math.round((1350 - hH - (sH ? 48 + sH : 0)) / 2) - 20;
  return {bg: ST_G[g], html: `${fdBrand(dk ? FC.white : FC.burg)}<div class="a" style="left:56px;width:960px;top:${top}px">${head}</div>
    ${sH ? `<div class="a" style="left:60px;width:880px;top:${top + hH + 48}px">${s2}</div>` : ''}${dk ? fdFoot(FC.white, FC.white, FC.burg) : fdFoot()}`};
}

/* ---------- carousel ---------- */
function stSlide(S, s, j){
  const slot = `st_${S.id}_${j}`, im = s.image;
  switch (s.type) {
    case 'cover': { const plain = String(s.head || '').replace(/\*\*/g, ''), sz = plain.length > 60 ? 84 : plain.length > 44 ? 96 : 112;
      return {bg: FC.ink, html: `${ivArt(bkPic(slot, im.path), 'inset:0', slot, 'cover')}<div class="a" style="inset:0;background:rgba(20,9,12,.34)"></div>${ivCorners({mono: true}, '#FFFFFF', FC.burg)}
        <div class="a" style="left:72px;right:72px;bottom:140px;display:flex;flex-direction:column;gap:22px"><p class="cn" style="color:#FFFFFF">${esc(s.label || 'Art history')}</p>
          <p style="${T_MED};font-size:${sz}px;line-height:.98;letter-spacing:-.035em;color:#FFFFFF">${stEm(s.head, FC.pink)}</p>
          ${s.line ? `<p style="${T_REG};font-size:34px;line-height:1.35;color:#FFFFFF;margin-top:6px">${stEm(s.line, FC.pink)}</p>` : ''}</div>`}; }
    case 'face': return BKT.hface({face: im.path, slot, label: s.label || '', name: s.head, line: s.line});
    case 'photo': { const sz = (s.head || '').length > 44 ? 80 : 92;
      return {bg: FC.ink, html: `${ivArt(bkPic(slot, im.path), 'inset:0', slot, 'cover')}<div class="a" style="inset:0;background:rgba(20,9,12,.3)"></div>${ivCorners({}, '#FFFFFF', FC.burg)}
        <div class="a" style="left:72px;right:72px;bottom:140px;display:flex;flex-direction:column;gap:20px">${s.label ? `<p class="cn" style="color:#FFFFFF">${esc(s.label)}</p>` : ''}
          <p style="${T_MED};font-size:${sz}px;line-height:.98;letter-spacing:-.035em;color:#FFFFFF">${stEm(s.head, FC.pink)}</p>${s.line ? `<p style="${T_REG};font-size:32px;line-height:1.35;color:#FFFFFF">${stEm(s.line, FC.pink)}</p>` : ''}</div>`}; }
    case 'caps': return stCaps(s.head, s.line, s.bg || 'pink');
    case 'heart': return BKT.htext({text: [s.head, s.line].filter(Boolean).join(' '), label: s.label || ''});
    case 'end': return BKT.keyEnd({head: s.head, key: s.key || 'FOLLOW', offer: s.line || '@artstoheartsproject'});
    default: { // plate: the artwork whole and big, its credit, a bold line under it (White or Pink)
      const g = s.bg || 'white', head = `<p style="${T_MED};font-size:64px;line-height:1.04;letter-spacing:-.03em;color:${FC.ink}">${stEm(s.head, FC.burg)}</p>`, hH = s.head ? stH(head, 936) : 0;
      const line = s.line ? `<p style="${T_REG};font-size:32px;line-height:1.38;color:rgba(28,19,16,.78)">${stEm(s.line, FC.burg)}</p>` : '', lH = line ? stH(line, 900) : 0;
      const lineTop = 1350 - 130 - lH, headTop = lineTop - (lH && hH ? 18 : 0) - hH;
      const p = stFit(im, slot, {x: 72, y: 120, w: 936, h: headTop - 40 - 26 - 120, ay: 1});
      return {bg: ST_G[g], html: `${ivCorners({})}${p.html}${stCred(im, 'rgba(28,19,16,.5)', `left:${p.x}px;width:${936 - (p.x - 72)}px;top:${p.y + p.h + 10}px`)}
        ${hH ? `<div class="a" style="left:72px;width:936px;top:${headTop}px">${head}</div>` : ''}${lH ? `<div class="a" style="left:72px;width:900px;top:${lineTop}px">${line}</div>` : ''}`}; }
  }
}
const stSlides = S => S.slides.map((s, j) => stSlide(S, s, j));

/* ---------- reel ---------- */
const stSubPreview = (vo, top = 1300, ink = false) => vo ? `<div class="a" data-sub="${ink ? 'ink' : 'white'}" style="left:60px;width:960px;top:${top}px;text-align:center"><p style="${T_MED};font-size:58px;line-height:1.18;letter-spacing:-.01em;color:${ink ? FC.ink : '#fff'};${ink ? '' : ST_SHADOW}">${stNW(vo.split(/(?<=[.,?!])\s+/)[0])}</p></div>` : '';
function stBeats(S){
  const n = S.beats.length;
  return S.beats.map((b, j) => {
    const key = `rfm_${S.id}_${j}`, kind = b.kind || (b.image ? 'photo' : 'text'), label = j === 0 ? 'Hook' : j === n - 1 ? 'End' : undefined, last = j === n - 1;
    if (kind === 'text' || !b.image) {   // a caps beat (Creative Fund style) on Pink, Burgundy or White
      const g = b.bg || 'pink', dk = g === 'burg', ink = dk ? FC.white : FC.ink, em = dk ? FC.rose : FC.burg, words = b.text || b.vo;
      const t = `<p style="${T_MED};font-size:${words.length > 40 ? 104 : 124}px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:${ink}">${stEm(words, em)}</p>`, tH = stH(t, 960);
      const top = Math.round((1920 - tH) / 2) - (last ? 60 : 0);
      return {h: 1920, bg: ST_G[g], photoKey: key, vo: b.vo || '', dur: 2.4, label,
        html: `${last ? ivMono(dk ? 'peony' : 'burgundy', 'left:430px;width:220px;top:300px;height:124px') : fdBrand(dk ? FC.white : FC.burg).replace('top:48px', 'top:250px')}
          <div class="a" style="left:60px;width:960px;top:${top}px">${t}</div>
          ${last ? `<p class="a" style="left:60px;width:960px;top:${top + tH + 60}px;${T_MED};font-size:44px;color:${em}">Follow @artstoheartsproject</p>` : stSubPreview(b.vo, Math.max(1440, top + tH + 120), !dk)}`};
    }
    const tag = b.text ? `<p class="a cn" style="left:60px;top:250px;font-size:30px;color:#FFFFFF;${ST_SHADOW}">${esc(b.text)}</p>` : '';
    const hook = b.hook ? `<p class="a" style="left:60px;width:960px;top:330px;${T_MED};font-size:112px;line-height:.98;letter-spacing:-.035em;text-transform:uppercase;color:#FFFFFF;${ST_SHADOW}">${stEm(b.hook, FC.pink)}</p>` : '';
    if (kind === 'art') {   // the artwork whole and as big as the frame allows, on White or Pink
      const g = b.bg || 'white', u = bkPic(key, b.image.path), nn = b.image.w ? bkFitBox({w: b.image.w, h: b.image.h}, 1000, 1240) : fmFit(u, 1000, 1240);
      const x = Math.round((1080 - nn.w) / 2), y = Math.round(220 + (1240 - nn.h) / 2);
      return {h: 1920, bg: ST_G[g], photoKey: key, vo: b.vo || '', dur: 3, label,
        html: `<div class="a img" data-slot="${key}" data-fit="contain" data-box="40,220,1000,1240" style="left:${x}px;top:${y}px;width:${nn.w}px;height:${nn.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>
          ${b.text ? `<p class="a cn" style="left:60px;top:170px;font-size:30px;color:${FC.burg}">${esc(b.text)}</p>` : ''}${stSubPreview(b.vo, 1500, true)}${stCred(b.image, 'rgba(28,19,16,.55)', 'left:60px;width:960px;top:1700px;text-align:center')}`};
    }
    return {h: 1920, bg: FC.ink, photoKey: key, vo: b.vo || '', dur: 3, label,
      html: `${fmBleed(b.image.path, key)}${j === 0 ? ivMono('white', 'right:52px;top:236px;width:112px;height:63px') : ''}${tag}${hook}${stSubPreview(b.vo)}${stCred(b.image, 'rgba(255,255,255,.6)', 'left:60px;width:960px;top:1660px;text-align:center')}`};
  });
}

function stRegister(S){ fmtPost({
  id: S.id, format: 'story', story: true, title: (S.draft ? 'DRAFT · ' : '') + S.title, keyword: S.keyword || '',
  what: `${S.audience ? 'For ' + S.audience.replace(/^For /i, '') + '. ' : ''}${S.emotion ? 'Emotion: ' + S.emotion + '.' : ''}`,
  cap: S.caption || '', pin: S.pin || '', question: ((S.slides || []).filter(x => /\?/.test(x.head || '')).pop() || {}).head || '', checks: S.checks && S.checks.length ? S.checks : undefined, proof: S.proof || undefined,
  note: S.draft ? 'Drafted in the studio: check every fact against its source before posting' : '',
  slides: () => stSlides(S), reel: () => stBeats(S)
}); }
(window.STORIES || []).forEach(stRegister);

/* ---------- New story + posted-story tracking (Formats drawer) ---------- */
let STX = {drafts: {}, links: {}, results: {}, busy: false, msg: ''};
async function stLoad(){
  try { const j = await (await fetch('api/stories', {cache: 'no-store'})).json(); STX.drafts = j.drafts || {}; STX.links = j.links || {}; } catch {}
  Object.values(STX.drafts).forEach(stRegister);
  try { STX.results = (await (await fetch('api/stories?results=1', {cache: 'no-store'})).json()).results || {}; } catch {}
  if (document.body.dataset.seg === 'formats') { formatsRender(); }
}
stLoad();
const stN = v => v == null ? '–' : (typeof rvN === 'function' ? rvN(v) : String(v));
function stResultLine(id){
  const l = STX.links[id], r = STX.results[id]; if (!l) return '';
  if (!r || r.waiting) return `<p class="meta">Posted: <a href="${bkEsc(l.url)}" target="_blank" rel="noopener">link</a> · numbers appear after the next Review sync (every 4 hours).</p>`;
  const snap = r.d7 || r.h48 || r.now || {}, when = r.d7 ? '7 days' : r.h48 ? '48 hours' : 'so far';
  const vs = r.median && snap.shares != null ? ` (${snap.shares >= r.median ? '▲' : '▼'} page median ${stN(r.median)})` : '';
  return `<p class="meta">Posted · ${when}: reach <b>${stN(snap.reach)}</b> · shares <b>${stN(snap.shares)}</b>${vs} · saves <b>${stN(snap.saves)}</b> · comments <b>${stN(snap.comments)}</b> · <a href="${bkEsc(l.url)}" target="_blank" rel="noopener">post</a></p>`;
}
function stDrawer(el){
  const all = FMT_POSTS.filter(p => p.format === 'story');
  el.innerHTML = `<h2 style="font-size:17px;margin:0 0 4px">New story</h2>
    <p class="meta">Type a famous artwork, artist or moment. The studio researches it on the web, writes the carousel and reel in the approved recipe, finds public-domain pictures, and adds it here as a DRAFT (about 1–2 minutes). Check the facts before posting.</p>
    <div class="f"><input id="stTopic" placeholder="e.g. Why Van Gogh cut his ear" style="width:100%"></div>
    <div class="f"><textarea id="stNotes" rows="2" placeholder="Optional notes: the angle you want, a fact to include, a picture you like" style="width:100%"></textarea></div>
    <p><button type="button" class="btn" id="stGo" ${STX.busy ? 'disabled' : ''}>${STX.busy ? 'Writing… (1–2 min)' : 'Write the story'}</button> <span class="meta">${bkEsc(STX.msg)}</span></p>
    <h2 style="font-size:17px;margin:14px 0 4px">Posted stories</h2>
    <p class="meta">After posting, paste the Instagram link: the studio shows its numbers at 48 hours and 7 days against the page median.</p>
    ${all.map(p => `<div class="bk-row" style="align-items:center"><div style="flex:1"><b>${bkEsc(p.title)}</b>
      <div style="display:flex;gap:6px;margin-top:4px"><input data-stlink="${bkEsc(p.id)}" value="${bkEsc((STX.links[p.id] || {}).url || '')}" placeholder="Instagram link once posted" style="flex:1">
      ${STX.drafts[p.id] ? `<button type="button" class="btn ghost" data-stdel="${bkEsc(p.id)}" title="Delete this draft">Delete</button>` : ''}</div>${stResultLine(p.id)}</div></div>`).join('')}`;
  el.querySelector('#stGo').onclick = async () => { const topic = el.querySelector('#stTopic').value.trim(), notes = el.querySelector('#stNotes').value.trim(); if (!topic) { STX.msg = 'Give it a topic first.'; return stDrawer(el); }
    STX.busy = true; STX.msg = ''; stDrawer(el);
    try { const r = await fetch('api/stories', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({draft: {topic, notes}})}); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'failed');
      STX.drafts[j.story.id] = j.story; stRegister(j.story); STX.msg = 'Done: open "DRAFT · ' + j.story.title + '" above.'; FMTVIEW = {id: j.story.id}; formatsRender(); render(); }
    catch (e) { STX.msg = 'Could not write it: ' + (e.message || e); }
    STX.busy = false; const box = document.getElementById('fmstories'); if (box) stDrawer(box); };
  el.querySelectorAll('[data-stlink]').forEach(i => i.onchange = async () => { const r = await fetch('api/stories', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({link: {id: i.dataset.stlink, url: i.value.trim()}})}); const j = await r.json();
    if (!r.ok) { alert(j.error || 'Could not save the link.'); return; } STX.links = j.links; status('Link saved. Numbers appear after the next Review sync.'); stDrawer(el); });
  el.querySelectorAll('[data-stdel]').forEach(b => b.onclick = async () => { if (!confirm('Delete this draft?')) return; await fetch('api/stories', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({remove: b.dataset.stdel})});
    delete STX.drafts[b.dataset.stdel]; const k = FMT_POSTS.findIndex(p => p.id === b.dataset.stdel); if (k >= 0) FMT_POSTS.splice(k, 1); if (FMTVIEW && FMTVIEW.id === b.dataset.stdel) FMTVIEW = null; formatsRender(); render(); });
}
