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
const stCred = (im, c, style) => im ? `<p class="a" style="${CR_HIDE}${style};${T_REG};font-size:17px;line-height:1.3;color:${c}">${esc(im.artist || '')}${im.title ? ', ' + fmIt(esc(im.title)) : ''}${im.date ? ', ' + esc(im.date) : ''}</p>` : '';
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
      // the hook (beat 1) sits in big caps above the artwork, never over it: the work stays whole and clear
      const hk = b.hook ? `<p style="${T_MED};font-size:96px;line-height:.98;letter-spacing:-.035em;text-transform:uppercase;color:${FC.ink}">${stEm(b.hook, FC.burg)}</p>` : '', hkH = hk ? stH(hk, 960) : 0;
      const top0 = hk ? 230 + hkH + 50 : 220, boxH = 1460 - top0;
      const g = b.bg || 'white', u = bkPic(key, b.image.path), nn = b.image.w ? bkFitBox({w: b.image.w, h: b.image.h}, 1000, boxH) : fmFit(u, 1000, boxH);
      const x = Math.round((1080 - nn.w) / 2), y = Math.round(top0 + (boxH - nn.h) / 2);
      return {h: 1920, bg: ST_G[g], photoKey: key, vo: b.vo || '', dur: 3, label,
        html: `<div class="a img" data-slot="${key}" data-fit="contain" data-box="40,${top0},1000,${boxH}" style="left:${x}px;top:${y}px;width:${nn.w}px;height:${nn.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>
          ${b.text ? `<p class="a cn" style="left:60px;top:170px;font-size:30px;color:${FC.burg}">${esc(b.text)}</p>` : ''}${hk ? `<div class="a" style="left:60px;width:960px;top:230px">${hk}</div>` : ''}${stSubPreview(b.vo, 1500, true)}${stCred(b.image, 'rgba(28,19,16,.55)', 'left:60px;width:960px;top:1700px;text-align:center')}`};
    }
    return {h: 1920, bg: FC.ink, photoKey: key, vo: b.vo || '', dur: 3, label,
      html: `${fmBleed(b.image.path, key)}${j === 0 ? ivMono('white', 'right:52px;top:236px;width:112px;height:63px') : ''}${tag}${hook}${stSubPreview(b.vo)}${stCred(b.image, 'rgba(255,255,255,.6)', 'left:60px;width:960px;top:1660px;text-align:center')}`};
  });
}

function stRegister(S){ if (S.kind === 'oneword') { if (typeof ow2Register === 'function') ow2Register(S); else (window.OW2Q = window.OW2Q || []).push(S); return; } fmtPost({
  id: S.id, format: S.format || 'story', story: true, engine: !!S.draft, title: (S.draft ? 'DRAFT · ' : '') + S.title, keyword: S.keyword || '',
  what: `${S.audience ? 'For ' + S.audience.replace(/^For /i, '') + '. ' : ''}${S.emotion ? 'Emotion: ' + S.emotion + '.' : ''}`,
  cap: S.caption || '', pin: S.pin || '', question: ((S.slides || []).filter(x => /\?/.test(x.head || '')).pop() || {}).head || '', checks: S.checks && S.checks.length ? S.checks : undefined, proof: S.proof || undefined,
  note: S.draft ? ((S.problems || []).length ? 'Needs a hand: ' + S.problems.join(' ') : 'Made by the engine: passes the playbook checks.') : '',
  slides: () => stSlides(S), reel: () => stBeats(S)
}); }
(window.STORIES || []).forEach(stRegister);

/* ---------- New story + posted-story tracking (Formats drawer) ---------- */
let STX = {drafts: {}, links: {}, results: {}, suggestions: [], picked: new Set(), busy: false, msg: '', run: null};
async function stLoad(){
  try { const j = await (await fetch('api/stories', {cache: 'no-store'})).json(); STX.drafts = j.drafts || {}; STX.links = j.links || {}; STX.suggestions = j.suggestions || []; } catch {}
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
const STK = (f, t) => f + '|' + t;
function stDrawer(el, fmt = 'story'){
  const isF = x => (x.format || x.fmt || 'story') === fmt, all = FMT_POSTS.filter(p => p.format === fmt && (p.story || p.checks || p.proof)), sug = (STX.suggestions || []).filter(isF), n = [...STX.picked].filter(k => k.startsWith(fmt + '|')).length, run = STX.run && STX.run.fmt === fmt ? STX.run : null;
  const drafts = Object.values(STX.drafts).filter(isF).sort((a, b) => (b.at || 0) - (a.at || 0)), name = fmt === 'story' ? 'Story engine' : 'Engine: make posts in this format';
  el.innerHTML = `<h2 style="font-size:17px;margin:0 0 4px">${name}</h2>
    <p class="meta">1. Get topic ideas. 2. Tick the ones you like (or add your own). 3. Make them all at once: each is researched, written in the approved recipe, checked against the playbook and given its own pictures. About 1–2 minutes and a few cents of Claude credit per post. Keep this tab open while it runs.</p>
    <div class="f"><textarea data-k="stBrief" rows="2" placeholder="Optional brief for ideas, e.g. famous thefts, women artists, Christmas paintings" style="width:100%"></textarea></div>
    <p><button type="button" class="btn ghost" data-k="stSug" ${STX.busy ? 'disabled' : ''}>Suggest 10 topics</button> <span class="meta">${bkEsc(STX.msg)}</span></p>
    ${sug.length ? `<div style="max-height:340px;overflow:auto;border:1px solid #eee;border-radius:8px;padding:6px">${sug.map((x, i) => `<label class="bk-row" style="align-items:flex-start;gap:8px;cursor:pointer"><input type="checkbox" data-stpick="${i}" ${STX.picked.has(STK(fmt, x.topic)) ? 'checked' : ''} style="margin-top:4px">
      <span style="flex:1"><b>${bkEsc(x.topic)}</b><br><span class="meta">${bkEsc(x.hook)}${x.why ? ' · ' + bkEsc(x.why) : ''}</span></span><button type="button" class="btn ghost" data-stdrop="${i}" title="Not this one">×</button></label>`).join('')}</div>` : ''}
    <div class="f" style="display:flex;gap:6px;margin-top:8px"><input data-k="stOwn" placeholder="Or add your own topic" style="flex:1"><button type="button" class="btn ghost" data-k="stAdd">Add</button></div>
    <p><button type="button" class="btn" data-k="stMake" ${STX.busy || !n ? 'disabled' : ''}>${run ? `Making ${run.i} of ${run.n}… ${bkEsc(run.topic)}` : `Make the ticked ${fmt === 'story' ? 'stories' : 'posts'} (${n})`}</button></p>
    ${drafts.length ? `<h2 style="font-size:15px;margin:12px 0 4px">Made by the engine</h2>${drafts.map(d => `<div class="bk-row" style="align-items:flex-start"><div style="flex:1"><b>${bkEsc(d.title || d.topic)}</b>
      <div class="meta">${(d.problems || []).length ? '⚠ Needs a hand: ' + bkEsc(d.problems.slice(0, 4).join(' ')) + (d.problems.length > 4 ? ' …' : '') : '✓ Passes the playbook checks'}</div></div>
      <button type="button" class="btn ghost" data-stopen="${bkEsc(d.id)}">Open</button> <button type="button" class="btn ghost" data-stdel="${bkEsc(d.id)}" title="Delete">Delete</button></div>`).join('')}` : ''}
    ${all.length ? `<h2 style="font-size:15px;margin:14px 0 4px">Posted</h2>
    <p class="meta">After posting, paste the Instagram link: the studio shows its numbers at 48 hours and 7 days against the page median.</p>` : ''}
    ${all.map(p => `<div class="bk-row" style="align-items:center"><div style="flex:1"><b>${bkEsc(p.title)}</b>
      <div style="display:flex;gap:6px;margin-top:4px"><input data-stlink="${bkEsc(p.id)}" value="${bkEsc((STX.links[p.id] || {}).url || '')}" placeholder="Instagram link once posted" style="flex:1"></div>${stResultLine(p.id)}</div></div>`).join('')}`;
  const redraw = () => { const box = document.querySelector(`[data-fme="${fmt}"]`); if (box) stDrawer(box, fmt); };
  const q = k => el.querySelector(`[data-k="${k}"]`);
  const post = async body => { const r = await fetch('api/stories', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)}); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'failed'); return j; };
  q('stSug').onclick = async () => { STX.busy = true; STX.msg = 'Thinking of topics…'; redraw();
    try { const j = await post({suggest: {n: 10, fmt, notes: (q('stBrief') || {}).value || ''}}); STX.suggestions = j.suggestions || []; STX.msg = ''; } catch (e) { STX.msg = 'Could not suggest: ' + e.message; }
    STX.busy = false; redraw(); };
  el.querySelectorAll('[data-stpick]').forEach(c => c.onchange = () => { const t = STK(fmt, sug[+c.dataset.stpick].topic); c.checked ? STX.picked.add(t) : STX.picked.delete(t); redraw(); });
  el.querySelectorAll('[data-stdrop]').forEach(b => b.onclick = async e => { e.preventDefault(); const t = sug[+b.dataset.stdrop].topic; STX.picked.delete(STK(fmt, t)); STX.suggestions = (STX.suggestions || []).filter(x => !(isF(x) && x.topic === t)); redraw(); try { await post({dropSuggestion: t}); } catch {} });
  q('stAdd').onclick = () => { const t = q('stOwn').value.trim(); if (!t) return; STX.suggestions = [{topic: t, hook: 'Your topic', why: '', fmt}, ...(STX.suggestions || []).filter(x => !(isF(x) && x.topic === t))]; STX.picked.add(STK(fmt, t)); redraw(); };
  q('stMake').onclick = async () => { const list = [...STX.picked].filter(k => k.startsWith(fmt + '|')).map(k => k.slice(fmt.length + 1)); if (!list.length) return; STX.busy = true; let done = 0, fail = [];
    for (let i = 0; i < list.length; i++) { STX.run = {fmt, i: i + 1, n: list.length, topic: list[i]}; redraw();
      try { const j = await post({draft: {topic: list[i], fmt, notes: ''}}); STX.drafts[j.story.id] = j.story; stRegister(j.story); STX.picked.delete(STK(fmt, list[i])); STX.suggestions = (STX.suggestions || []).filter(x => !(isF(x) && x.topic === list[i])); done++; }
      catch (e) { fail.push(list[i] + ' (' + e.message + ')'); } }
    STX.run = null; STX.busy = false; STX.msg = `Made ${done} of ${list.length}.` + (fail.length ? ' Failed: ' + fail.join('; ') : ''); formatsRender(); render(); redraw(); };
  el.querySelectorAll('[data-stopen]').forEach(b => b.onclick = () => { FMTVIEW = {id: b.dataset.stopen}; formatsRender(); render(); });
  el.querySelectorAll('[data-stlink]').forEach(i => i.onchange = async () => { try { const j = await post({link: {id: i.dataset.stlink, url: i.value.trim()}}); STX.links = j.links; status('Link saved. Numbers appear after the next Review sync.'); redraw(); } catch (e) { alert(e.message || 'Could not save the link.'); } });
  el.querySelectorAll('[data-stdel]').forEach(b => b.onclick = async () => { if (!confirm('Delete this post?')) return; await post({remove: b.dataset.stdel});
    delete STX.drafts[b.dataset.stdel]; const k = FMT_POSTS.findIndex(p => p.id === b.dataset.stdel); if (k >= 0) FMT_POSTS.splice(k, 1); if (FMTVIEW && FMTVIEW.id === b.dataset.stdel) FMTVIEW = null; formatsRender(); render(); });
}
