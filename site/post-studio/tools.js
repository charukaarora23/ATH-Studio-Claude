/* ATH Post Studio · ARTIST TOOLS (the free tools on apply.artstoheartsproject.com/artist-tools).
   Job: tell artists the tools exist and get them to use them. Problem first, then the free tool, then one action.
   Posts: Launch · Problems first · Artist statement · Artist bio · Price calculator. Each has a feed carousel and its story frames.
   Look: the apply site's own (wine, blush pink, cream; Archivo Black, Instrument Serif italic, Plus Jakarta Sans), not the open-call look.
   Slides live in tools-slides.js (every text block is its own movable element); stories are built below.
   Edits (text, moved blocks, swapped pictures, slide colours) are saved for the team, like Books and the Creative Fund (api/edits). */

let TOOLSVIEW = null;
const AT_LINK = 'apply.artstoheartsproject.com/artist-tools';
const AT_BG = {
  wine: 'radial-gradient(120% 90% at 10% 0%,#A8274A 0%,#850020 38%,#5A0016 100%)',
  pink: 'linear-gradient(160deg,#FDC3D5 0%,#F3A0BB 55%,#EB6B93 100%)',
  deep: 'linear-gradient(170deg,#4a0013,#3F000F)', cream: '#FBF6EF'};
const AT_C = {wine: '#850020', wine2: '#6A0620', deep: '#3F000F', blush: '#FAD2E1', pink: '#F3B8CA', cream: '#FBF6EF', rose: '#FFF7F9', ink: '#202020'};

// ---------- captions ----------
const AT_CAPS = {
  launch: `New, and free: Artist Tools.\n\nWe know the hard part isn't the creating. It's the words and the price. So we made two free tools for both, so you can get back to your art.\n\n✦ Artist Studio: one bio and artist statement, gently reshaped for every gallery, grant and open call.\n✦ Artwork Price Calculator: a fair price based on size, medium and where you are.\n\nBoth are free to use right now. Comment TOOLS and we'll send you the link.\n\n#artisttools #artistsupport #artiststatement #artistbio #pricingart #emergingartists #artstoheartsproject`,
  problem: `Does this sound like you?\n\n"Write a short bio." And you stare at a blank page.\n"Send your artist statement." Every call wants a different one.\n"So… what do you charge?" You guess, then second-guess.\n\nNone of this is a talent problem. Nobody ever teaches you the words or the price. So we built two free tools that do.\n\n✦ Artist Studio (free): words that sound like you, reshaped for every gallery, grant and open call.\n✦ Artwork Price Calculator (free): a fair price based on size, medium and where you are.\n\nComment TOOLS and we'll send you the link.\n\n#artisttools #artistlife #artiststatement #artistbio #pricingart #emergingartists #artstoheartsproject`,
  statement: `Writing your artist statement feels like homework. We made a free tool for that.\n\nYou'd rather make ten more pieces than write one paragraph. It comes out too formal, too vague, not you. And every gallery, grant and open call wants a different version.\n\nArtist Studio gives you words that sound like you: one bio and statement, gently reshaped for every call. No blank page. Free.\n\nComment TOOLS and we'll send you the link.\n\n#artiststatement #artisttools #artistsupport #emergingartists #artstoheartsproject`,
  bio: `A short bio. Three sentences. Why is it so hard?\n\n"50 words max." "First person or third?" "Also need a version for this one…" You write it, delete it, write it again.\n\nArtist Studio is our free tool for exactly this: one bio and statement, gently reshaped for every gallery, grant and open call. Words that sound like you, without the blank page.\n\nComment TOOLS and we'll send you the link.\n\n#artistbio #artisttools #artistsupport #emergingartists #artstoheartsproject`,
  price: `How much is your art worth? Stop guessing.\n\nA collector asks the price and you freeze. Too low and you undersell, too high and nobody asks. Size, medium and even where you live all matter, and nobody hands you the formula.\n\nThe Artwork Price Calculator is free: a fair price based on size, medium and where you are. Your prices are kept safe.\n\nComment TOOLS and we'll send you the link.\n\n#pricingart #artisttools #artbusiness #sellingart #emergingartists #artstoheartsproject`,
};
const AT_POSTS = [
  {id: 'launch', title: 'Launch: introducing Artist Tools', what: 'The announcement. Both tools, free, one action. Post this first.'},
  {id: 'problem', title: 'Problems first, then the pitch', what: 'Three things artists dread (bio, statement, price), then both free tools.'},
  {id: 'statement', title: 'Artist statement', what: 'Hook: statement feels like homework. Pitches Artist Studio, free.'},
  {id: 'bio', title: 'Artist bio', what: 'Hook: three sentences, why so hard. Pitches Artist Studio, free.'},
  {id: 'price', title: 'Artwork price calculator', what: 'Hook: stop guessing what your art is worth. Pitches the calculator, free.'},
];

// ---------- slides: the carousels come from tools-slides.js, with picture slots the team can swap ----------
function atFill(html, id, j){ const slot = `bktl_${id}_${j}`;
  return html.split('@@SLOT@@').join(slot).replace(/@@IMG:([^@]+)@@/g, (m, f) => bkPic(slot, 'art/tools/' + f)); }
const atCarousel = id => (AT_SLIDES[id] || []).map((s, j) => ({bg: s.bg, html: atFill(s.html, id, j), title: `tools-${id}-${j + 1}`}));

// ---------- stories (1080 x 1920): top 250 and bottom 340 stay clear for Instagram's own buttons ----------
const AT_F = {
  arch: "font-family:'ATH Archivo',sans-serif;font-weight:400;letter-spacing:-.02em",
  ser: "font-family:'IS',serif;font-style:italic;font-weight:400;letter-spacing:-.01em",
  jak: "font-family:'ATH Jakarta',sans-serif",
  mono: "font-family:'ATH Mono',monospace;text-transform:uppercase;letter-spacing:.14em;font-size:26px"};
const atLogo = (c, x, y, h = 70) => `<div class="a" style="left:${x}px;top:${y}px;width:${Math.round(h * 712 / 350)}px;height:${h}px;background:url(brand/logo-${c}.svg) center/contain no-repeat"></div>`;
const atFree = (c, x, y, rot = -3, size = 1) => `<div class="a" style="left:${x}px;top:${y}px;white-space:nowrap;transform:rotate(${rot}deg)"><div style="display:flex;align-items:center;gap:${Math.round(20 * size)}px;background:${c.bg};color:${c.fg};border-radius:999px;padding:${Math.round(26 * size)}px ${Math.round(48 * size)}px;box-shadow:0 20px 40px rgba(0,0,0,.25)"><span style="${AT_F.arch};font-size:${Math.round(64 * size)}px;letter-spacing:.02em">FREE</span><span style="${AT_F.jak};font-weight:700;font-size:${Math.round(34 * size)}px;line-height:1.15">${c.text}</span></div></div>`;
const atZone = (text, fg, top = 1500) => `<div class="a zone" style="left:150px;right:150px;top:${top}px;height:86px;border:2px dashed ${fg};border-radius:24px;opacity:.5;display:flex;align-items:center;justify-content:center;${AT_F.jak};font-weight:600;font-size:24px;color:${fg}">${text}</div>`;
const atPlate = (img, slot, top, h, ih) => `<div class="a" style="left:84px;top:${top}px;width:912px;height:${h}px;border-radius:56px;overflow:hidden;background:#FBF6EF;box-shadow:0 30px 60px rgba(0,0,0,.25)"></div><div class="a img" data-slot="${slot}" style="left:${Math.round(540 - ih * .45)}px;top:${top - 40}px;width:${Math.round(ih * .9)}px;height:${ih}px;background-image:url(${bkPic(slot, 'art/tools/' + img)});background-size:contain;background-repeat:no-repeat;background-position:center;clip-path:inset(40px 0 ${Math.max(0, ih - h - 40)}px 0 round 0)"></div>`;
const atKick = (t, c, top = 280) => `<p class="a" style="left:84px;right:84px;top:${top}px;${AT_F.mono};color:${c}">${t}</p>`;
const atBody = (t, c, top, size = 46) => `<p class="a" style="left:84px;right:84px;top:${top}px;${AT_F.jak};font-weight:500;font-size:${size}px;line-height:1.35;color:${c}">${t}</p>`;
const atBtn = (t, bg, fg, top) => `<div class="a" style="left:84px;top:${top}px;white-space:nowrap"><div style="${AT_F.jak};font-weight:700;font-size:38px;background:${bg};color:${fg};padding:26px 48px;border-radius:999px">${t} &nbsp;&rarr;</div></div>`;
const atHandle = c => `<p class="a" style="left:84px;top:1620px;${AT_F.jak};font-weight:500;font-size:26px;color:${c};opacity:.85">@artstoheartsproject</p>`;
const ATSTORY = {
  // hook: big type on wine, the FREE sticker, a link-style zone
  hook(o){ return {h: 1920, bg: AT_BG.wine, html: `${atKick(o.kick, AT_C.blush)}${atLogo('white', 744, 258, 70)}
    <div class="a" style="left:84px;right:84px;top:${o.top || 420}px"><p style="${AT_F.arch};font-size:${o.s1 || 128}px;line-height:.95;color:${AT_C.rose}">${o.h1}</p><p style="${AT_F.ser};font-size:${o.s2 || 300}px;line-height:.92;color:${AT_C.blush};margin-top:10px">${o.h2}</p></div>
    ${atFree({bg: AT_C.blush, fg: AT_C.wine, text: o.sticker}, 84, o.freeTop || 1230)}${o.zone ? atZone(o.zone, AT_C.blush) : ''}`}; },
  // the problem: a quote, the sharp line, one plain sentence, a sticker for the answer
  problem(o){ const dark = o.dark; const bg = dark ? AT_BG.deep : o.pink ? AT_BG.pink : AT_BG.cream; const q = dark ? AT_C.blush : o.pink ? AT_C.wine : AT_C.wine2, l = dark ? AT_C.rose : o.pink ? AT_C.deep : AT_C.wine, b = dark ? AT_C.blush : o.pink ? AT_C.deep : AT_C.ink;
    return {h: 1920, bg, html: `${atKick(o.kick, q)}<div class="a" style="left:84px;right:84px;top:420px"><p style="${AT_F.ser};font-size:${o.qs || 116}px;line-height:1.05;color:${q}">${o.quote}</p><p style="${AT_F.arch};font-size:${o.ls || 130}px;line-height:1;color:${l};margin-top:56px">${o.line}</p></div>
    ${atBody(o.body, b, o.bodyTop || 1180, 48)}${o.zone ? atZone(o.zone, l, 1500) : ''}`}; },
  // the pitch: the tool on a cream plate, one line, FREE
  pitch(o){ return {h: 1920, bg: AT_BG.wine, html: `${atKick(o.kick, AT_C.blush)}
    <div class="a" style="left:84px;right:84px;top:340px;font-size:${o.ns || 118}px;line-height:1.02;color:${AT_C.rose}">${o.name}</div>
    ${atPlate(o.img, o.slot, o.plateTop || 640, 700, 860)}
    ${atBody(o.line, AT_C.rose, 1400, 40)}${o.zone ? atZone(o.zone, AT_C.blush, 1590) : ''}`}; },
  // the ask: Try it free, one button, the link
  cta(o){ return {h: 1920, bg: AT_BG.wine, html: `${atKick('Use it today', AT_C.blush)}${atLogo('white', 744, 258, 70)}
    <div class="a" style="left:84px;right:84px;top:520px"><p style="${AT_F.arch};font-size:150px;line-height:.92;color:${AT_C.rose}">${o.h1}</p><p style="${AT_F.ser};font-size:320px;line-height:.9;color:${AT_C.blush};margin-top:6px">free.</p></div>
    ${atBtn(o.btn, AT_C.blush, AT_C.wine, 1150)}${o.btn2 ? atBtn(o.btn2, AT_C.deep, AT_C.blush, 1290) : ''}
    <p class="a" style="left:84px;right:84px;top:${o.btn2 ? 1440 : 1310}px;${AT_F.jak};font-weight:500;font-size:30px;color:${AT_C.rose}">${AT_LINK}</p>${atZone('Link sticker: ' + AT_LINK, AT_C.blush, 1560)}`}; },
};
const STUDIO_NAME = `<span style="${AT_F.arch}">Artist</span> <span style="${AT_F.ser};color:${AT_C.blush};font-size:132px">Studio</span>`;
const CALC_NAME = `<span style="${AT_F.arch}">Artwork Price</span><br><span style="${AT_F.ser};color:${AT_C.blush};font-size:132px">Calculator</span>`;
function atStories(id){
  const L = (j, s, label) => ({...s, label: 'Story ' + (j + 1) + (label ? ' · ' + label : ''), title: `tools-${id}-story-${j + 1}`});
  const sl = j => `bktl_${id}_s${j}`;
  const set = {
    launch: [
      ATSTORY.hook({kick: 'New · Free for artists', h1: 'Artist', h2: 'Tools', s1: 250, s2: 330, top: 470, sticker: 'two free tools<br>for artists', freeTop: 1240, zone: 'Link sticker: ' + AT_LINK}),
      ATSTORY.problem({kick: 'Quick question', quote: '“Tell us about your work.”', line: 'Do you freeze, or just write it?', body: 'Be honest. Tap an answer.', bodyTop: 1180, zone: 'Poll sticker: I freeze / I just write it'}),
      ATSTORY.pitch({kick: 'Free tool 01', name: STUDIO_NAME, img: 'artist-studio.jpg', slot: sl(2), line: 'Finally, words that sound like you. One bio and statement, reshaped for every call.', zone: 'Link sticker: Artist Studio'}),
      ATSTORY.pitch({kick: 'Free tool 02', name: CALC_NAME, ns: 104, img: 'price-calculator.jpg', slot: sl(3), line: 'A fair price based on size, medium and where you are.', zone: 'Link sticker: Price Calculator'}),
      ATSTORY.cta({h1: 'Try them', btn: 'Start my statement', btn2: 'Price my work'})],
    problem: [
      ATSTORY.hook({kick: 'Artist problems · Real talk', h1: 'Does this sound like', h2: 'you?', s1: 130, s2: 340, top: 420, sticker: 'free tools<br>inside', freeTop: 1230, zone: 'Question sticker: which one is you?'}),
      ATSTORY.problem({kick: 'Problem 01', quote: '“Write a short bio.”', line: 'And you stare at a blank page.', body: 'You can make the work for hours. Three sentences about it? That is the hard part.', bodyTop: 1240}),
      ATSTORY.problem({kick: 'Problem 02', pink: true, quote: '“So… what do you charge?”', line: 'You guess. Then second&#8209;guess.', ls: 112, body: 'Too low and you undersell. Too high and you freeze.', bodyTop: 1300, zone: 'Poll sticker: I guess / I have a formula'}),
      ATSTORY.pitch({kick: 'The free fix', name: STUDIO_NAME, img: 'artist-studio.jpg', slot: sl(3), line: 'Words that sound like you, reshaped for every call. Free.', zone: 'Link sticker: Artist Studio'}),
      ATSTORY.cta({h1: 'Use both', btn: 'Start my statement', btn2: 'Price my work'})],
    statement: [
      ATSTORY.hook({kick: 'Artist problems · Artist statement', h1: 'Writing your artist statement feels like', h2: 'homework.', s1: 118, s2: 215, top: 420, sticker: 'free tool<br>to fix that', freeTop: 1250, zone: 'Poll sticker: Yes, it does / Not me'}),
      ATSTORY.problem({kick: 'Problem', quote: '“Every call wants a different one.”', line: 'So you rewrite it. Again.', body: 'Gallery. Grant. Open call. One statement never fits them all.', bodyTop: 1260}),
      ATSTORY.pitch({kick: 'The free fix', name: STUDIO_NAME, img: 'artist-studio.jpg', slot: sl(2), line: 'One bio and statement, gently reshaped for every gallery, grant and open call. No blank page.', zone: 'Link sticker: Artist Studio'}),
      ATSTORY.cta({h1: 'Try it', btn: 'Start my statement'})],
    bio: [
      ATSTORY.hook({kick: 'Artist problems · Artist bio', h1: 'A short bio. Three sentences. Why is it so', h2: 'hard?', s1: 118, s2: 340, top: 420, sticker: 'free tool<br>for your bio', freeTop: 1250, zone: 'Question sticker: what stops you?'}),
      ATSTORY.problem({kick: 'Problem', dark: true, quote: '“First person? Third person?”', line: 'Awkward either way.', body: 'You write it, delete it, write it again. Then close the tab.', bodyTop: 1180}),
      ATSTORY.pitch({kick: 'The free fix', name: STUDIO_NAME, img: 'artist-studio.jpg', slot: sl(2), line: 'A bio that fits every call. Words that sound like you. Free.', zone: 'Link sticker: Artist Studio'}),
      ATSTORY.cta({h1: 'Write yours', btn: 'Start my statement'})],
    price: [
      ATSTORY.hook({kick: 'Artist problems · Pricing your art', h1: 'How much is your art worth? Stop', h2: 'guessing.', s1: 118, s2: 255, top: 420, sticker: 'free price<br>calculator', freeTop: 1250, zone: 'Poll sticker: I guess / I have a formula'}),
      ATSTORY.problem({kick: 'Problem', pink: true, quote: '“So… how much is it?”', line: 'You freeze. Then you blurt a number.', body: 'A collector asks. You make one up on the spot and hope it is right.', bodyTop: 1250}),
      ATSTORY.pitch({kick: 'The free fix', name: CALC_NAME, ns: 104, img: 'price-calculator.jpg', slot: sl(2), line: 'A fair price based on size, medium and where you are. Your prices kept safe.', zone: 'Link sticker: Price Calculator'}),
      ATSTORY.cta({h1: 'Price your work', btn: 'Price my work'})],
  }[id] || [];
  return set.map((s, j) => L(j, s));
}

// ---------- the groups the dashboard renders ----------
function toolsGroups(){
  const v = TOOLSVIEW; if (!v) return []; const P = AT_POSTS.find(x => x.id === v.id); if (!P) return [];
  const slides = atCarousel(v.id), st = atStories(v.id);
  const kw = 'TOOLS';
  return [
    {book: true, credits: {}, title: `Artist tools · ${P.title}`, meta: `${slides.length} slides · keyword ${kw} (set it in ManyChat to send ${AT_LINK}) · free tools, say so on every slide`, cap: AT_CAPS[v.id] || '', pin: `Comment ${kw} and we'll send you the link to the free tools.`, slides, view: 'tools:' + v.id, ekey: 'tools:' + v.id},
    {book: true, story: true, credits: {}, title: `Artist tools · ${P.title} · Story frames`, meta: `${st.length} frames · post the same day · add the stickers in Instagram (the dashed boxes show where they go)`, cap: '', pin: '', slides: st, view: 'tools:' + v.id, ekey: 'tools:' + v.id + ':stories'}];
}

// ---------- the left drawer ----------
function toolsRender(){
  const el = document.getElementById('tools'); if (!el) return;
  el.innerHTML = `<div class="bk-top"><div><h1>Artist tools</h1><p class="meta">Posts for the two free tools on the apply site: <b>Artist Studio</b> (bio and statement) and the <b>Artwork Price Calculator</b>. Each one opens as a carousel plus story frames. Click any text to change it, drag any block to move it, click a picture to swap it. Edits are saved for the whole team.</p></div></div>
    <section class="bk-detail"><p class="meta">Tools page: <a href="https://${AT_LINK}" target="_blank" rel="noopener">${AT_LINK}</a>. Every post ends on the keyword <b>TOOLS</b>: set it in ManyChat to send that link, so every comment becomes a lead.</p>
    <div class="bk-plan">${AT_POSTS.map((p, i) => `<div class="bk-row${TOOLSVIEW && TOOLSVIEW.id === p.id ? ' on' : ''}"><span class="bk-when">${i + 1}</span><div><b>${bkEsc(p.title)}</b><p class="meta">${bkEsc(p.what)}</p></div><button type="button" class="btn ghost" data-atopen="${p.id}">Open</button></div>`).join('')}</div>
    ${TOOLSVIEW ? '<p class="meta bk-close"><button type="button" class="btn ghost" id="atclose">Close the post</button></p>' : ''}</section>`;
  el.querySelectorAll('[data-atopen]').forEach(x => x.onclick = () => { TOOLSVIEW = {id: x.dataset.atopen}; document.body.classList.add('tlposts'); toolsRender(); render(); const o = document.getElementById('out'); if (o) o.scrollIntoView({behavior: 'smooth'}); });
  const c = el.querySelector('#atclose'); if (c) c.onclick = () => { toolsClose(); toolsRender(); render(); };
}
function toolsClose(){ if (TOOLSVIEW) { TOOLSVIEW = null; document.body.classList.remove('tlposts'); } }
