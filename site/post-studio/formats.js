/* ATH Post Studio · FORMATS: the format library turned into real posts.
   Each format (ids from Growth → Format library) lives in its own file, formats/<format>.js, and registers its posts with
   fmtPost({...}). This file holds the shared parts only: the registry, the brand pieces, credits, the drawer and the groups.
   Design law: design/guidelines/src/social.html + CLAUDE.md brand rules + docs/formats-design.md (the shared system for this tab).
   Same pattern as Artist tools: pick a post in the left drawer, it renders in #out; click text to edit, drag to move,
   click a picture to swap, download. Edits are saved for the team (api/edits, ekey 'fmt:<post>' / 'fmt:<post>:frames').

   A post: {id, format, title, what, keyword?, cap, slides?() -> feed slides 1080x1350, frames?() -> 1080x1920 reel/story frames,
            video?: 'art/reels/<file>.mp4' (ready reel to download), note?: what to check before posting} */

let FMTVIEW = null;
const FMT_POSTS = [];
const fmtPost = p => { if (!FMT_POSTS.some(x => x.id === p.id)) FMT_POSTS.push(p); };

// ---------- brand pieces (law: social guide) ----------
const FC = {white: '#FFFFFF', black: '#141111', night: '#52051A', burg: '#6A0620', ink: '#1C1310', pink: '#FAD2E1', rose: '#FFA1C2', cream: '#F9EEE5', chilli: '#AA0003'};
const fmBrand = (c, top = 48) => `<p class="a cn" style="left:52px;top:${top}px;color:${c}">Arts to Hearts Project</p>`;
// monogram: cover top-right, end card top-centre. c = white | burgundy | peony | ink
const fmMonoCover = c => ivMono(c, 'left:900px;width:130px;top:40px;height:74px');
const fmMonoEnd = (c, top = 150) => ivMono(c, `left:430px;width:220px;top:${top}px;height:124px`);
const fmIt = t => `<span style="${BASK};font-style:italic;font-weight:400;letter-spacing:-.01em">${t}</span>`;

// natural sizes, so artworks are shown whole and credits sit right under them
const FMNAT = {};
function fmNat(u){
  if (!u) return null; if (FMNAT[u] !== undefined) return FMNAT[u] || null;
  const pd = window.PD && window.PD[u]; if (pd && pd.w) { FMNAT[u] = {w: pd.w, h: pd.h}; return FMNAT[u]; }
  FMNAT[u] = null; const im = new Image();
  im.onload = () => { FMNAT[u] = {w: im.naturalWidth, h: im.naturalHeight}; clearTimeout(fmNat.t); fmNat.t = setTimeout(() => { if (FMTVIEW && document.body.dataset.seg === 'formats') render(); }, 150); };
  im.src = u; return null;
}
const fmFit = (u, W, H) => bkFitBox(fmNat(u), W, H);

// credits: public-domain works carry title, date, artist and museum; our artists' work carries title, artist and handle
function fmWork(src){
  if (typeof src !== 'string') return src;
  const p = window.PD && window.PD[src];
  return p ? {img: src, artist: p.artist, title: p.title, date: p.date, museum: p.museum, pd: true} : {img: src, artist: '', title: ''};
}
// one credit block (greys on light grounds, pink/white on dark grounds). size = artist line px (guide: credits 20 px)
function fmCredit(w, dark, o = {}){
  const c1 = dark ? 'rgba(255,255,255,.92)' : FC.ink, c2 = dark ? 'rgba(250,210,225,.78)' : 'rgba(28,19,16,.56)', s = o.size || 20;
  const title = w.title ? `${fmIt(esc(w.title))}${w.date ? ', ' + esc(w.date) : ''}` : '';
  const who = `${esc(w.artist || '')}${w.handle ? ' ' + esc(w.handle) : ''}`;
  return `<div style="${CR_HIDE}display:flex;flex-direction:column;gap:3px;${o.align === 'c' ? 'align-items:center;text-align:center' : ''}">
    <p style="${T_MED};font-size:${s + 2}px;line-height:1.25;color:${c1}">${who}</p>
    ${title || w.museum ? `<p style="${T_REG};font-size:${s}px;line-height:1.3;color:${c2}">${title}${title && w.museum ? ' · ' : ''}${w.museum ? esc(w.museum) : ''}</p>` : ''}</div>`;
}
// the artwork whole inside a box + its credit under it. box = {x, y, w, h, anchor: 0 top .. 1 bottom}
function fmPlate(w, slot, box, o = {}){
  w = fmWork(w); const u = bkPic(slot, w.img), b = fmFit(u, box.w, box.h);
  const left = Math.round(box.x + (box.w - b.w) * (box.ax ?? .5)), top = Math.round(box.y + (box.h - b.h) * (box.anchor ?? .5));
  return `${ivArt(u, `left:${left}px;top:${top}px;width:${b.w}px;height:${b.h}px${o.frame ? ';box-shadow:0 0 0 ' + o.frame : ''}`, slot)}
  ${o.noCredit ? '' : `<div class="a" style="left:${left}px;width:${Math.max(b.w, 560)}px;top:${top + b.h + (o.gap || 22)}px">${fmCredit(w, o.dark, o)}</div>`}`;
}
// a full-bleed picture (only for covers and reel beats); credit goes in the caption
const fmBleed = (w, slot, pos = 'center') => { w = fmWork(w); const u = bkPic(slot, w.img); return `<div class="a img" data-slot="${slot}" data-nolabel style="inset:0;background-image:url(${u});background-size:cover;background-position:${pos}"></div>`; };
// caption credit lines (no Instagram handles in captions: the owner's rule; tag the artists in the post instead)
const fmCapCredit = list => list.map(fmWork).map(w => w.pd ? `${w.title}${w.date ? ' (' + w.date + ')' : ''} by ${w.artist}, ${w.museum}. Public domain.` : `${w.title} by ${w.artist}`).join('\n');

// ---------- groups the dashboard renders ----------
function formatsGroups(){
  const v = FMTVIEW; if (!v) return []; const P = FMT_POSTS.find(x => x.id === v.id); if (!P) return [];
  const out = [], kw = P.keyword ? `keyword ${P.keyword}` : 'no keyword', chk = fmCheckLine(P);
  if (P.slides) { const slides = P.slides().map((s, j) => ({...s, title: `format-${P.id}-${j + 1}`}));
    out.push({book: true, credits: {}, title: P.title, meta: `${slides.length} slides · ${kw} · ${chk}${P.note ? ' · ' + P.note : ''}`, cap: P.cap || '', pin: fmPin(P), slides, view: 'fmt:' + P.id, ekey: 'fmt:' + P.id}); }
  // a reel: beats play in the studio's reel engine (Preview, Music, Make video = MP4 in the browser); text editable like any slide
  if (P.reel) { const beats = P.reel().map((s, j) => ({h: 1920, ...s, reel: P.id, label: s.label || 'Beat ' + (j + 1), title: `reel-${P.id}-${j + 1}`, dur: (state.durs || {})[s.photoKey || ('end-' + P.id)] || s.dur || 2.4}));
    const secs = beats.reduce((a, b) => a + b.dur, 0);
    out.push({book: true, story: true, credits: {}, reel: P.id, title: P.title + (P.slides ? ' · Reel' : ''), meta: `Reel · ${beats.length} beats · ${secs.toFixed(1)} s · 1080×1920 · edit any text, change a beat's length, add music, then Download video${!P.slides ? ' · ' + kw + ' · ' + chk : ''}`, cap: P.reelCap || P.cap || '', pin: fmPin(P), slides: beats, view: 'fmt:' + P.id, ekey: 'fmt:' + P.id + ':reel'}); }
  if (P.frames) { const fr = P.frames().map((s, j) => ({h: 1920, ...s, label: s.label || 'Frame ' + (j + 1), title: `format-${P.id}-frame-${j + 1}`}));
    out.push({book: true, story: true, credits: {}, title: P.title + (P.slides ? ' · Reel / story frames' : ''), meta: `${fr.length} frames (1080×1920)${P.video ? ' · ready MP4 below' : ''}${!P.slides ? ' · ' + kw : ''}${!P.slides && P.note ? ' · ' + P.note : ''}`, cap: P.slides ? '' : (P.cap || ''), pin: '', slides: fr, view: 'fmt:' + P.id, ekey: 'fmt:' + P.id + ':frames'}); }
  return out;
}
// the pinned comment: the post's own (P.pin), else the keyword action, else its closing question as a conversation starter
function fmPin(P){
  if (P.pin) return P.pin; if (P.keyword) return `Comment ${P.keyword} and we'll send it to you.`;
  const q = String(P.question || '').replace(/\*\*/g, '').trim(); return q ? `${q} Tell us below 👇` : 'Which one stayed with you? Tell us below 👇';
}
// fact-check status: a post carries checks [{claim, source, url, status:'confirmed'|'unconfirmed'}] and proof:{by, at}
function fmCheckLine(P){
  const c = P.checks || []; if (!c.length) return P.facts === false ? 'no facts to check' : 'NOT FACT-CHECKED YET';
  const bad = c.filter(x => x.status !== 'confirmed').length;
  return bad ? `${bad} claim${bad > 1 ? 's' : ''} NOT CONFIRMED (do not post)` : `fact-checked: ${c.length} claims, all sourced${P.proof ? ' · proofread' : ''}`;
}
// one reel beat: an artwork whole (never cropped) inside a box on a brand ground, the words above/below it. o = {post, n, img, bg, box:[x,y,w,h], html (text layers), dur}
function fmReelBeat(o){
  const key = `rfm_${o.post}_${o.n}`, w = o.img ? fmWork(o.img) : null, u = w ? bkPic(key, w.img) : '', [x, y, bw, bh] = o.box || [60, 420, 960, 1100];
  const n = u ? fmFit(u, bw, bh) : null, iw = n ? n.w : bw, ih = n ? n.h : bh;
  return {h: 1920, bg: o.bg || FC.white, photoKey: w ? key : (o.vo != null ? key : undefined), dur: o.dur || 2.4, label: o.label, vo: o.vo,
    html: `${w ? `<div class="a img" data-slot="${key}" data-fit="contain" data-box="${x},${y},${bw},${bh}" style="left:${Math.round(x + (bw - iw) / 2)}px;top:${Math.round(y + (bh - ih) / 2)}px;width:${iw}px;height:${ih}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>` : ''}${o.html || ''}`};
}
// the small, quiet credit carried on every image (bottom of the frame or under the work)
const fmMicro = (w, dark, style = '') => { w = fmWork(w); return `<p class="a" style="${CR_HIDE}${style};${T_REG};font-size:17px;line-height:1.3;letter-spacing:.01em;color:${dark ? 'rgba(255,255,255,.62)' : 'rgba(28,19,16,.5)'}">${esc(w.artist || '')}${w.title ? ', ' + fmIt(esc(w.title)) : ''}${w.date ? ', ' + esc(w.date) : ''}${w.museum ? ' · ' + esc(w.museum) : ''}</p>`; };

// ---------- the left drawer ----------
let FMTLIB = null;
const FMT_ORDER = ['story', 'one-word-reel', 'quotes-theme', 'quotes-artist', 'one-artist-reel', 'themed-artists', 'buyer-profile', 'identity', 'one-subject', 'manifesto', 'quiet-rec'];
async function formatsRender(){
  const el = document.getElementById('formats'); if (!el) return;
  if (!FMTLIB) { try { const r = await fetch('/api/growth?part=formats', {cache: 'no-store'}); FMTLIB = (await r.json()).formats || []; } catch { FMTLIB = []; } }
  const byId = Object.fromEntries(FMTLIB.map(f => [f.id, f]));
  // v2 posts carry a fact-check (checks/proof); the v1 posts she rejected on Dec 2 sit in a collapsed 'earlier drafts' list until rebuilt
  const isV2 = p => !!(p.checks || p.proof || p.story);
  const ids = [...new Set([...FMT_ORDER, ...FMTLIB.map(f => f.id), ...FMT_POSTS.map(p => p.format)])];
  // one tab per format (owner, Dec 4 2026: "make every category a tab in itself"); only the chosen tab's posts + engine show
  const SHORT = {story: 'Stories', 'one-word-reel': 'One-word reel', 'quotes-theme': 'Quotes by theme', 'quotes-artist': 'Quotes by artist', 'one-artist-reel': 'One-artist reel', 'themed-artists': 'Themed artists', 'buyer-profile': 'Collectors', 'own-words': 'Own words', identity: 'Identity', 'one-subject': 'One subject', manifesto: 'Manifesto', 'quiet-rec': 'Recommendations', archive: 'Archive', voice: 'ATH voice'};
  const LONG = {archive: 'Archive: paused series and earlier versions, kept for reference', story: 'Stories: a real event told as a story, carousel + voiced reel', 'one-artist-reel': 'One-artist reel: one artist, one subject, the voice tells it', 'quotes-theme': 'Quotes by theme: one theme in the centre, a different person on every slide', 'quotes-artist': 'Quotes by artist: one artist in the centre, their own words on life and making'};
  const tabs = [...ids.filter(id => id !== 'archive' && (FMT_POSTS.some(p => p.format === id) || FMT_ORDER.includes(id))), ...(FMT_POSTS.some(p => p.format === 'archive') ? ['archive'] : []), 'voice'];
  let cur = FMTVIEW ? (FMT_POSTS.find(p => p.id === FMTVIEW.id) || {}).format : null;
  if (!cur) { try { cur = localStorage.getItem('athFmtTab'); } catch {} }
  if (!tabs.includes(cur)) cur = 'one-word-reel';
  const nOf = id => FMT_POSTS.filter(p => p.format === id && isV2(p)).length;
  const sec = id => { const f = byId[id] || {name: LONG[id] || SHORT[id] || id}, all = FMT_POSTS.filter(p => p.format === id), posts = all.filter(p => isV2(p) && !p.engine), old = all.filter(p => !isV2(p)), eng = FMT_ORDER.includes(id) && id !== 'story' && !/^quotes/.test(id); return `<section class="bk-detail" style="margin-bottom:12px"><h2 style="font-size:17px;margin:0 0 4px">${bkEsc(LONG[id] || f.name)}</h2>
      ${(f.refs || []).length ? `<p class="meta">From ${bkEsc(f.refs.map(r => r.handle).join(', '))}${f.refs[0].numbers ? ' · ' + bkEsc(f.refs[0].numbers) : ''}</p>` : ''}
      ${posts.length ? `<div class="bk-plan">${posts.map((p, i) => `<div class="bk-row${FMTVIEW && FMTVIEW.id === p.id ? ' on' : ''}"><span class="bk-when">${(p.reel || p.frames) && !p.slides ? 'Reel' : p.reel ? 'Post + reel' : 'Post ' + (i + 1)}</span><div><b>${bkEsc(p.title)}</b><p class="meta">${bkEsc(p.what || '')}</p><p class="meta" style="color:${/NOT/.test(fmCheckLine(p)) ? '#9b1c1c' : '#1f6b3a'}">${bkEsc(fmCheckLine(p))}</p>${p.video ? `<p class="meta"><a href="${p.video}" download>Download the reel (MP4)</a></p>` : ''}</div><button type="button" class="btn ghost" data-fmopen="${p.id}">Open</button></div>`).join('')}</div>`
        : (eng || id === 'story' ? '' : '<p class="meta">Nothing made in this format yet.</p>')}${eng ? `<div data-fme="${id}" style="margin-top:8px;border-top:1px solid #eee;padding-top:8px"></div>` : ''}${old.length ? `<details class="meta" style="margin-top:8px"><summary>First drafts you rejected (v1): ${old.length}</summary><div class="bk-plan">${old.map(p => `<div class="bk-row${FMTVIEW && FMTVIEW.id === p.id ? ' on' : ''}"><span class="bk-when">v1</span><div><b>${bkEsc(p.title)}</b></div><button type="button" class="btn ghost" data-fmopen="${p.id}">Open</button></div>`).join('')}</div></details>` : ''}</section>`; };
  el.innerHTML = `<div class="bk-top" style="margin-bottom:10px"><div><h1>Formats</h1></div></div>
    <nav class="fm-tabs" style="display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px">${tabs.map(id => `<button type="button" data-fmtab="${id}" style="font:600 13px var(--sans,sans-serif);padding:7px 12px;border-radius:999px;cursor:pointer;border:1px solid ${id === cur ? '#6A0620' : '#e5d6d2'};background:${id === cur ? '#6A0620' : '#fff'};color:${id === cur ? '#fff' : '#1C1310'}">${bkEsc(SHORT[id] || (byId[id] || {}).name || id)}${id !== 'voice' && nOf(id) ? ` <span style="opacity:.7;font-weight:500">${nOf(id)}</span>` : ''}</button>`).join('')}</nav>
    ${cur === 'voice' ? '' : sec(cur)}
    ${FMTVIEW ? '<p class="meta bk-close"><button type="button" class="btn ghost" id="fmclose">Close the post</button></p>' : ''}
    ${cur === 'story' ? '<section class="bk-detail" id="fmstories" data-fme="story" style="margin-top:12px"></section>' : ''}
    ${cur === 'voice' ? '<section class="bk-detail" id="fmvoice" style="margin-top:12px"><h2 style="font-size:17px;margin:0 0 4px">The ATH voice</h2><p class="meta">Loading…</p></section>' : ''}`;
  el.querySelectorAll('[data-fmtab]').forEach(b => b.onclick = () => { try { localStorage.setItem('athFmtTab', b.dataset.fmtab); } catch {} if (FMTVIEW && (FMT_POSTS.find(p => p.id === FMTVIEW.id) || {}).format !== b.dataset.fmtab) { FMTVIEW = null; render(); } formatsRender(); });
  if (cur === 'voice') fmVoice(); if (typeof stDrawer === 'function') el.querySelectorAll('[data-fme]').forEach(x => stDrawer(x, x.dataset.fme));
  el.querySelectorAll('[data-fmopen]').forEach(x => x.onclick = () => { FMTVIEW = {id: x.dataset.fmopen}; formatsRender(); render(); const o = document.getElementById('out'); if (o) o.scrollIntoView({behavior: 'smooth'}); });
  const c = el.querySelector('#fmclose'); if (c) c.onclick = () => { FMTVIEW = null; formatsRender(); render(); };
}

// ---------- the ATH signature voice (ElevenLabs): hear the shortlist, the owner picks one; every reel's voiceover uses it ----------
let FMVOICE = null;
async function fmVoice(list){
  const el = document.getElementById('fmvoice'); if (!el) return;
  if (!FMVOICE) { try { FMVOICE = await (await fetch('api/voice', {cache: 'no-store'})).json(); } catch { FMVOICE = {}; } }
  const v = FMVOICE.voice, head = '<h2 style="font-size:17px;margin:0 0 4px">The ATH voice</h2>';
  if (!FMVOICE.ok) { el.innerHTML = head + '<p class="meta">Not connected yet. Add your ElevenLabs API key in Vercel as <b>ELEVENLABS_API_KEY</b> (Production, Sensitive), then reload. Reels play with their voice lines once it is in.</p>'; return; }
  el.innerHTML = head + `<p class="meta">${v ? `Signature voice: <b>${bkEsc(v.name)}</b>${v.preview_url ? ` <audio controls preload="none" src="${bkEsc(v.preview_url)}" style="height:28px;vertical-align:middle"></audio>` : ''}` : 'No signature voice chosen yet.'} Every reel beat has a <b>Voice</b> line under it; Preview speaks it, Download video records it, and the music dips under the voice.</p>
    <p><button type="button" class="btn ghost" id="fmvlist">${list ? 'Hide the shortlist' : v ? 'Hear other voices' : 'Hear the shortlist'}</button></p><div id="fmvl"></div>`;
  el.querySelector('#fmvlist').onclick = () => fmVoice(!list);
  if (!list) return;
  const box = el.querySelector('#fmvl'); box.innerHTML = '<p class="meta">Finding warm British narrators…</p>';
  let j; try { j = await (await fetch('api/voice?shortlist=1', {cache: 'no-store'})).json(); } catch (e) { box.innerHTML = '<p class="meta">Could not load the voices.</p>'; return; }
  if (j.error) { box.innerHTML = `<p class="meta">${bkEsc(j.error)}</p>`; return; }
  box.innerHTML = `<p class="meta">Our three picks first (warm, calm, made for storytelling). Press play to hear each; the owner chooses.</p>` + j.voices.map((x, i) => `<div class="bk-row" style="align-items:center"><span class="bk-when">${x.pick ? 'Pick ' + (i + 1) : ''}</span><div><b>${bkEsc(x.name)}</b><p class="meta">${bkEsc(x.about || '')}${x.description ? ' · ' + bkEsc(x.description) : ''}</p>
    ${x.preview_url ? `<audio controls preload="none" src="${bkEsc(x.preview_url)}" style="height:30px;width:100%"></audio>` : ''}</div><button type="button" class="btn${v && v.voice_id === x.voice_id ? '' : ' ghost'}" data-vpick="${i}">${v && v.voice_id === x.voice_id ? 'In use' : 'Use this voice'}</button></div>`).join('');
  box.querySelectorAll('[data-vpick]').forEach(b => b.onclick = async () => { const x = j.voices[+b.dataset.vpick];
    let pin = ''; try { pin = localStorage.getItem('athOwnerPin') || ''; } catch {} if (!pin) pin = prompt('Owner PIN to set the signature voice:') || ''; if (!pin) return;
    b.disabled = true; b.textContent = 'Saving…';
    const r = await fetch('api/voice', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({pin, choose: x})}); const k = await r.json().catch(() => ({}));
    if (!r.ok) { b.disabled = false; b.textContent = 'Use this voice'; alert(k.error || 'Could not save.'); return; }
    try { localStorage.setItem('athOwnerPin', pin); } catch {} FMVOICE = null; status('Signature voice set: ' + x.name + '.'); fmVoice(false); });
}

// ---------- the shared end card (every format closes the same way: one sentence, one action) ----------
// o = {bg: 'burg'|'black'|'night'|'white', head, sub, kw?}; kw shows the keyword as the one action
function fmEnd(o){
  const g = {burg: [FC.burg, FC.white, FC.pink, 'peony', FC.rose], black: [FC.black, FC.white, FC.rose, 'white', FC.rose], night: [FC.night, FC.rose, FC.pink, 'peony', FC.rose], white: [FC.white, FC.ink, 'rgba(28,19,16,.7)', 'burgundy', FC.burg]}[o.bg || 'burg'];
  return {bg: g[0], html: `${fmMonoEnd(g[3])}
    <div class="a" style="left:110px;right:110px;top:340px;bottom:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:40px">
      <p style="${BASK};font-size:58px;line-height:1.25;color:${g[1]}">${o.head}</p>
      <div style="width:120px;border-top:2px solid ${g[4]}"></div>
      ${o.kw ? `<span style="display:inline-flex;align-items:center;height:76px;padding:0 40px;border-radius:999px;background:${o.bg === 'white' ? FC.burg : FC.pink};color:${o.bg === 'white' ? FC.white : FC.burg};${T_MED};font-size:30px;letter-spacing:.06em">COMMENT ${esc(o.kw)}</span>` : ''}
      <p style="${T_REG};font-size:32px;line-height:1.45;color:${g[2]}">${o.sub}</p></div>
    <p class="a c" style="left:0;right:0;bottom:96px;${T_REG};font-size:26px;letter-spacing:.04em;color:${g[2]}">@artstoheartsproject</p>`};
}
