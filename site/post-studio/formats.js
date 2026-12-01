/* ATH Post Studio · FORMATS: the format library turned into real posts.
   Each format from Growth → Format library gets finished carousels in the ATH brand (White, Burgundy, Pink, Rose, Ink;
   Inter Tight + Libre Baskerville; brand line top-left; monogram on the cover and the end card; artworks whole, every one credited).
   Same pattern as Artist tools: pick a post in the left drawer, it renders in #out, click text to edit, drag to move, click a picture
   to swap it, download. Edits are saved for the team (api/edits, ekey 'fmt:<post>').
   Images: our own artists' work (art/issue16: the Issue 13 artists, credited) and, for the art-history formats, public-domain works. */

let FMTVIEW = null;
const FMT_ART = [   // our artists' work with credits (Arts to Hearts Magazine Issue 13 artists)
  ['art/issue16/art-boisvert.jpg', 'Nancy Boisvert', 'A Quiet Companion', '@nancyboisvert_artist'],
  ['art/issue16/art-furlan.jpg', 'Marjurye Furlan', 'Joy in Full Bloom', '@marjuryefurlanart'],
  ['art/issue16/art-alsharif.jpg', 'Isabella Al-Sharif', 'Carry Me', '@art_by_isabella_alsharif'],
  ['art/issue16/art-zavidina.jpg', 'Alyona Zavidina', 'Where We Sat', '@zavidinaart'],
  ['art/issue16/art-bailey.jpg', 'Sara Bailey', 'Crybaby', '@sarabailey.artist'],
  ['art/issue16/art-amini.jpg', 'Zahra Amini', 'Waves Outside Home', '@zahra.illustration'],
  ['art/issue16/pa07.jpg', 'Jennifer Gulino', 'Person Kissing Cat', '@jgulinostudio'],
  ['art/issue16/pa08.jpg', 'Nat Prevo', 'Retreat', '@natprevo'],
  ['art/issue16/pa09.jpg', 'Tamara Rain Bell', 'The Miseducation of Mona', '@tamarabell1969'],
  ['art/issue16/pa10.jpg', 'Mei Chi Chen', 'Love Yourself', '@yulinghui1111'],
  ['art/issue16/pa11.jpg', 'Nupur Jain', 'Behind the Smile', '@between.marks'],
  ['art/issue16/pa12.jpg', 'Alesia Kutsian', 'Trajectory of Disappearance', '@pugmatik_art'],
  ['art/issue16/pa13.jpg', 'Nahal Bahrman', 'Silent Revolution No 1', '@nahal_bahrman_art'],
  ['art/issue16/pa14.jpg', 'Jesslyn Lettan', 'Dreamer', '@jlynbeanart'],
  ['art/issue16/pa15.jpg', 'Sherri Kruger-Kukowski', 'The Three Amigos', '@windingrivermosaic'],
  ['art/issue16/pa16.jpg', 'Rebecca Clark', 'Bee 17 (Prana)', '@rebeccaclarkart'],
  ['art/issue16/pa17.jpg', 'Marion Grant', 'Texas Guinan Dancers', '@mariongrantart'],
  ['art/issue16/pa18.jpg', 'Marialba Adames', 'Grace in the Withering', '@drawn_to_us'],
].map(([img, artist, title, handle]) => ({img, artist, title, handle}));

// ---------- slide parts ----------
const FC = {white: '#FFFFFF', ink: '#1C1310', burg: '#6A0620', rose: '#FFA1C2', pink: '#FAD2E1'};
const fmBrand = c => `<p class="a cn" style="left:52px;top:48px;color:${c}">Arts to Hearts Project</p>`;
const FMNAT = {};
function fmNat(u){ if (!u || FMNAT[u] !== undefined) return FMNAT[u] || null; FMNAT[u] = null; const im = new Image();
  im.onload = () => { FMNAT[u] = {w: im.naturalWidth, h: im.naturalHeight}; clearTimeout(fmNat.t); fmNat.t = setTimeout(() => { if (FMTVIEW && document.body.dataset.seg === 'formats') render(); }, 150); }; im.src = u; return null; }
// the artwork whole inside a box, the credit right under it (greys on white/pink, pink/white on burgundy)
function fmWork(w, slot, box, dark){
  const u = bkPic(slot, w.img), n = fmNat(u), b = bkFitBox(n, box.w, box.h);
  const left = Math.round(box.x + (box.w - b.w) / 2), top = Math.round(box.y + (box.h - b.h) * (box.anchor ?? .5));
  const c1 = dark ? FC.white : FC.ink, c2 = dark ? 'rgba(250,210,225,.85)' : 'rgba(28,19,16,.56)';
  return `${ivArt(u, `left:${left}px;top:${top}px;width:${b.w}px;height:${b.h}px`, slot)}
  <div class="a" style="left:${left}px;width:${Math.max(b.w, 520)}px;top:${top + b.h + 22}px;display:flex;flex-direction:column;gap:4px">
    <p style="${T_MED};font-size:24px;color:${c1}">${esc(w.artist)} <span style="${T_REG};color:${c2};font-size:20px">${esc(w.handle || '')}</span></p>
    ${w.title ? `<p style="${BASK};font-style:italic;font-size:20px;color:${c2}">${esc(w.title)}</p>` : ''}</div>`;
}
const FMT_T = {
  // manifesto: one short line, one artwork whole. Cover carries the monogram top-right.
  chant(o){ const dark = o.bg === FC.burg, c = dark ? FC.white : FC.ink;
    return {bg: o.bg, html: `${fmBrand(dark ? FC.pink : FC.ink)}${o.cover ? ivMono(dark ? 'white' : 'burgundy', 'left:900px;width:130px;top:40px;height:74px') : ''}
    <p class="a" style="left:72px;right:72px;top:${o.cover ? 150 : 140}px;${T_MED};font-size:${o.size || 74}px;line-height:1.04;letter-spacing:-.03em;color:${c}">${o.line}</p>
    ${fmWork(o.w, o.slot, {x: 72, y: o.cover ? 470 : (o.top || 400), w: 936, h: o.cover ? 700 : (o.h || 790), anchor: 0}, dark)}`}; },
  // a page of words (Baskerville), white or pink, no picture
  words(o){ return {bg: o.bg || FC.white, html: `${fmBrand(FC.ink)}
    <div class="a" style="left:96px;right:96px;top:200px;bottom:160px;display:flex;flex-direction:column;justify-content:center;gap:40px">
      ${o.label ? `<p class="cn" style="color:${FC.burg}">${esc(o.label)}</p>` : ''}
      <p style="${BASK};font-size:${o.size || 54}px;line-height:1.32;color:${FC.ink}">${o.text}</p>
      ${o.sub ? `<p style="${T_REG};font-size:32px;line-height:1.45;color:rgba(28,19,16,.7)">${o.sub}</p>` : ''}</div>`}; },
  // question cover: the question big over a full-bleed artwork (the only crop allowed), a pink pill label
  qcover(o){ const u = bkPic(o.slot, o.w.img);
    return {bg: FC.ink, html: `<div class="a img" data-slot="${o.slot}" style="inset:0;background-image:url(${u});background-size:cover;background-position:center"></div>
    <div class="a" style="inset:0;background:rgba(28,19,16,.32)"></div>
    ${fmBrand(FC.white)}${ivMono('white', 'left:900px;width:130px;top:40px;height:74px')}
    <div class="a" style="left:72px;right:72px;bottom:110px;display:flex;flex-direction:column;gap:28px;align-items:flex-start">
      <span class="cn" style="display:inline-flex;align-items:center;height:50px;padding:0 26px;background:${FC.pink};color:${FC.burg};border-radius:999px">${esc(o.pill)}</span>
      <p style="${T_MED};font-size:96px;line-height:1;letter-spacing:-.035em;color:${FC.white}">${o.q}</p></div>
    <p class="a" style="display:none">${esc(o.w.title)} by ${esc(o.w.artist)}</p>`}; },   // no credit on covers (the user's rule); the caption credits it
  // running sentence: a piece of one sentence over each artwork (artwork whole on white, words above it)
  run(o){ return {bg: FC.white, html: `${fmBrand(FC.ink)}
    <p class="a" style="left:72px;right:72px;top:130px;${BASK};font-size:${o.size || 58}px;line-height:1.2;color:${FC.ink}">${o.part}</p>
    ${fmWork(o.w, o.slot, {x: 96, y: o.top || 330, w: 888, h: o.h || 830, anchor: .4}, false)}`}; },
  // end card: monogram top centre, one sentence, one action
  close(o){ return {bg: FC.burg, html: `${ivMono('peony', 'left:430px;width:220px;top:150px;height:124px')}
    <div class="a" style="left:110px;right:110px;top:340px;bottom:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:44px">
      <p style="${BASK};font-size:58px;line-height:1.25;color:${FC.white}">${o.head}</p>
      <div style="width:120px;border-top:2px solid ${FC.rose}"></div>
      <p style="${T_REG};font-size:34px;line-height:1.45;color:${FC.pink}">${o.sub}</p></div>
    <p class="a c" style="left:0;right:0;bottom:96px;${T_REG};font-size:26px;letter-spacing:.04em;color:${FC.pink}">@artstoheartsproject</p>`}; },
};
const fmA = i => FMT_ART[i % FMT_ART.length];
const it = t => `<span style="${BASK};font-style:italic;font-weight:400;letter-spacing:-.01em">${t}</span>`;

// ---------- the posts, per format (ids match the Format library) ----------
const FMT_POSTS = [
  {id: 'living-artist', format: 'manifesto', title: 'This December, buy from a living artist', what: 'Manifesto chant: one short line per slide over our artists\' work. Seasonal statement for gift season; ends on the newsletter.', keyword: 'NEWSLETTER',
    slides(){ const S = (i, line, w, o = {}) => FMT_T.chant({slot: `fm_la_${i}`, line, w, ...o});
      return [
        S(0, `This December, buy from a ${it('living artist.')}`, fmA(1), {cover: true, bg: FC.white, size: 92}),
        S(1, 'Someone made this.<br>They are still making things.', fmA(5), {bg: FC.pink}),
        S(2, 'Your money goes to a studio, not a warehouse.', fmA(7), {bg: FC.white}),
        S(3, 'Small works count.<br>So does a print.', fmA(15), {bg: FC.pink}),
        S(4, 'Ask them about it.<br>Artists love that question.', fmA(3), {bg: FC.white}),
        S(5, 'Hang it where you will see it every day.', fmA(9), {bg: FC.burg}),
        S(6, 'And tell people who made it.', fmA(13), {bg: FC.white}),
        FMT_T.close({head: 'Find the artists you will want to buy from.', sub: 'Comment NEWSLETTER and we will send you our letter of new artists, every week.'})]; },
    cap: `This December, buy from a living artist.\n\nSomeone made it, and they are still making things. Your money goes to a studio, not a warehouse. Small works count, and so does a print. Ask the artist about it: they love that question. Then hang it where you will see it every day, and tell people who made it.\n\nWork in this post, all by artists we have published in Arts to Hearts Magazine:\n${[1, 5, 7, 15, 3, 9, 13].map(i => `${fmA(i).title} by ${fmA(i).artist} ${fmA(i).handle}`).join('\n')}\n\nComment NEWSLETTER and we will send you our weekly letter of new artists.\n\n#buyfromartists #supportartists #livingartists #giftart #artstoheartsproject`},
  {id: 'giving-art', format: 'buyer-profile', title: 'Giving art this December? Start with one question', what: 'Buyer profile / running sentence: a question hook, one insight, one sentence carried across six artworks, a warm close. Collector education that also serves artists.', keyword: '',
    slides(){ const R = (i, part, w, o = {}) => FMT_T.run({slot: `fm_ga_${i}`, part, w, ...o});
      return [
        FMT_T.qcover({slot: 'fm_ga_0', w: fmA(0), pill: 'For first-time buyers', q: 'Giving art this December?<br>Start with one question.'}),
        FMT_T.words({bg: FC.pink, label: 'The one question', text: `Does it feel like the person you are giving it to? Not the trend. Not the colour of the sofa. ${it('Them.')}`, sub: 'Then one simple rule carries you the rest of the way.'}),
        R(1, 'Choose the piece', fmA(4)),
        R(2, 'you keep coming back to,', fmA(10)),
        R(3, 'not the one you think', fmA(2)),
        R(4, 'you should like.', fmA(12)),
        R(5, 'Buy it from the artist who made it,', fmA(16)),
        R(6, `and ask them about size, shipping and framing. ${it('They will help.')}`, fmA(6), {size: 50}),
        FMT_T.close({head: 'A small work is a real way to support an artist.', sub: 'Follow us for artists worth knowing, all year round.'})]; },
    cap: `Giving art this December? Start with one question: does it feel like the person you are giving it to?\n\nThen one rule: choose the piece you keep coming back to, not the one you think you should like. Buy it from the artist who made it, and ask them about size, shipping and framing. They will help.\n\nWork in this post, by artists from Arts to Hearts Magazine:\n${[0, 4, 10, 2, 12, 16, 6].map(i => `${fmA(i).title} by ${fmA(i).artist} ${fmA(i).handle}`).join('\n')}\n\nSave this for your gift list, and send it to someone who wants to buy their first piece.\n\n#artcollector #firstartpurchase #buyart #giftart #supportartists #artstoheartsproject`},
];
// formats in the library that still need their first post, and why
const FMT_WAITING = {
  'one-word-reel': 'Needs public-domain paintings (Monet, Van Gogh…) and is a reel (MP4). Waiting for access to museum image sites.',
  'themed-artists': 'Needs "artists and their ___" photos: public-domain studio photos or our artists\' own photos (ask them).',
  'own-words': 'Van Gogh\'s letters with his self-portraits (public domain) or our artists\' interview answers from the books. Waiting for museum image access.',
  'identity': '"Never too late / no degree": needs true, source-checked lines per artist. Public-domain artists or our artists\' own stories.',
  'one-subject': 'Needs labelled details of public-domain paintings (flowers, windows, the sea). Waiting for museum image access.',
  'quiet-rec': 'Needs our own photo of the book in hand (Magazine 14 photoshoot once it arrives) or a recommended title.',
};

// ---------- the groups the dashboard renders ----------
function formatsGroups(){
  const v = FMTVIEW; if (!v) return []; const P = FMT_POSTS.find(x => x.id === v.id); if (!P) return [];
  const slides = P.slides().map((s, j) => ({...s, title: `format-${P.id}-${j + 1}`}));
  return [{book: true, credits: {}, title: `${P.title}`, meta: `${slides.length} slides · ${P.keyword ? 'keyword ' + P.keyword : 'no keyword (follow / save / share post)'} · every artwork whole and credited`, cap: P.cap, pin: '', slides, view: 'fmt:' + P.id, ekey: 'fmt:' + P.id}];
}
// ---------- the left drawer ----------
let FMTLIB = null;
async function formatsRender(){
  const el = document.getElementById('formats'); if (!el) return;
  if (!FMTLIB) { try { const r = await fetch('/api/growth?part=formats', {cache: 'no-store'}); FMTLIB = (await r.json()).formats || []; } catch { FMTLIB = []; } }
  const libs = FMTLIB.length ? FMTLIB : [{id: 'manifesto', name: 'Manifesto chant'}, {id: 'buyer-profile', name: 'Buyer profile / running sentence'}];
  el.innerHTML = `<div class="bk-top"><div><h1>Formats</h1><p class="meta">The formats from your references, made into real posts in the ATH brand. Open one: it appears on the right, ready to edit and download. Click any text to change it, drag to move, click a picture to swap it. Edits are saved for the team.</p></div></div>
    ${libs.map(f => { const posts = FMT_POSTS.filter(p => p.format === f.id); return `<section class="bk-detail" style="margin-bottom:12px"><h2 style="font-size:17px;margin:0 0 4px">${bkEsc(f.name)}</h2>
      ${(f.refs || []).length ? `<p class="meta">From ${bkEsc(f.refs.map(r => r.handle).join(', '))}${f.refs[0].numbers ? ' · ' + bkEsc(f.refs[0].numbers) : ''}</p>` : ''}
      ${posts.length ? `<div class="bk-plan">${posts.map(p => `<div class="bk-row${FMTVIEW && FMTVIEW.id === p.id ? ' on' : ''}"><span class="bk-when">Post</span><div><b>${bkEsc(p.title)}</b><p class="meta">${bkEsc(p.what)}</p></div><button type="button" class="btn ghost" data-fmopen="${p.id}">Open</button></div>`).join('')}</div>`
        : `<p class="meta" style="color:#9b1c1c">No post yet. ${bkEsc(FMT_WAITING[f.id] || 'Next in line to be built.')}</p>`}</section>`; }).join('')}
    ${FMTVIEW ? '<p class="meta bk-close"><button type="button" class="btn ghost" id="fmclose">Close the post</button></p>' : ''}`;
  el.querySelectorAll('[data-fmopen]').forEach(x => x.onclick = () => { FMTVIEW = {id: x.dataset.fmopen}; formatsRender(); render(); const o = document.getElementById('out'); if (o) o.scrollIntoView({behavior: 'smooth'}); });
  const c = el.querySelector('#fmclose'); if (c) c.onclick = () => { FMTVIEW = null; formatsRender(); render(); };
}
