/* ATH Post Studio · FORMATS · One-word reel v2 (owner, Dec 4 2026: "make it as the references, carousel and reel").
   Reference: @artlegado "MONET" (2,540 likes, 311 shares, 264 saves): ONE word fixed on screen over a fast run of one painter's
   works, music, no voice, about 6-8 seconds. Inside the ATH guide:
   - the word never moves: same place, same size on every beat (Inter Tight Medium caps, fitted to the width)
   - every painting WHOLE in the same window under the word (never cropped), a small credit under it; a new painting each beat
   - White or Pink ground (no black), Ink word; the cut lands every ~0.5 s; ATH music bed (or her own music) and no voice
   - ends on a Pink card: the easy question + Follow
   - the carousel is the same look: cover (the word + the most famous work) → one painting per slide, the word fixed → question → FOLLOW end card
   Data: OWR2 below (made here) + engine drafts from api/stories.js (format 'one-word-reel', kind 'oneword'). Local prefix ow2. */

let OW2M = null;
// font size that makes the word fill the width on one line
function ow2Fs(word, maxW, maxFs){
  if (!OW2M) { OW2M = document.createElement('span'); OW2M.setAttribute('aria-hidden', 'true'); OW2M.style.cssText = `position:absolute;left:-30000px;top:0;visibility:hidden;white-space:nowrap;${T_MED};letter-spacing:-.05em;text-transform:uppercase`; document.body.appendChild(OW2M); }
  OW2M.style.fontSize = '100px'; OW2M.textContent = word; const w = OW2M.offsetWidth || (word.length * 60);
  return Math.max(90, Math.min(maxFs, Math.floor(100 * maxW / w)));
}
const ow2Word = (word, top, fs) => `<p class="a" style="left:58px;top:${top}px;width:980px;${T_MED};font-size:${fs}px;line-height:.86;letter-spacing:-.05em;text-transform:uppercase;white-space:nowrap;color:${FC.ink}">${esc(word)}</p>`;
const ow2Cred = (w, x, y, wd) => `<p class="a" style="${CR_HIDE}left:${x}px;top:${y}px;width:${wd}px;${T_REG};font-size:19px;line-height:1.3;color:rgba(28,19,16,.55)">${esc(w.artist || '')}${w.title ? ', ' + fmIt(esc(w.title)) : ''}${w.date ? ', ' + esc(w.date) : ''}</p>`;
// the painting whole, centred in a fixed window (the window never moves, only the painting changes on the cut)
function ow2Art(w, slot, box){
  const u = bkPic(slot, w.path), n = w.w ? bkFitBox({w: w.w, h: w.h}, box.w, box.h) : fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - n.w) / 2), y = Math.round(box.y + (box.h - n.h) / 2);
  return {x, y, w: n.w, h: n.h, html: `<div class="a img" data-slot="${slot}" data-fit="contain" data-box="${box.x},${box.y},${box.w},${box.h}" style="left:${x}px;top:${y}px;width:${n.w}px;height:${n.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>`};
}

/* ---------- reel: 1080x1920, every painting full frame (the engine adds the slow zoom, the cross-fade, the music bed and a whoosh) ---------- */
const OW2_SH = 'text-shadow:0 2px 4px rgba(0,0,0,.35),0 0 40px rgba(0,0,0,.45)';
const ow2Big = (word, top, fs) => `<p class="a" style="left:0;right:0;top:${top}px;text-align:center;${T_MED};font-size:${fs}px;line-height:.9;letter-spacing:-.05em;text-transform:uppercase;white-space:nowrap;color:#FFFFFF;${OW2_SH}">${esc(word)}</p>`;
const ow2T = t => String(t || '').replace(/,? from the series.*$/i, '').replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();   // short title on screen (full title stays in the caption)
const ow2CredW = (w, y) => `<p class="a" style="${CR_HIDE}left:60px;right:60px;top:${y}px;text-align:center;${T_REG};font-size:24px;line-height:1.3;color:rgba(255,255,255,.88);${OW2_SH}">${esc(w.artist || '')}${w.title ? ', ' + fmIt(esc(ow2T(w.title))) : ''}${w.date ? ', ' + esc(w.date) : ''}</p>`;
const ow2Bleed = (w, slot) => `<div class="a img" data-slot="${slot}" data-nolabel style="inset:0;background-image:url(${bkPic(slot, w.path)});background-size:cover;background-position:center"></div>`;
const ow2Shade = (a = .18) => `<div class="a" style="inset:0;background:rgba(20,9,12,${a})"></div>`;
// the artwork whole, centred, over a soft blur of itself (the reel engine animates it: full frame -> zoom out to the whole work -> hold)
const ow2Blur = (w, slot) => `<div class="a" data-rbg style="inset:-60px;background-image:url(${bkPic(slot, w.path)});background-size:cover;background-position:center;filter:blur(36px) brightness(.72)"></div>`;
function ow2Whole(w, slot, box, reveal){
  const u = bkPic(slot, w.path), n = w.w ? bkFitBox({w: w.w, h: w.h}, box.w, box.h) : fmFit(u, box.w, box.h), x = Math.round(box.x + (box.w - n.w) / 2), y = Math.round(box.y + (box.h - n.h) / 2);
  return {x, y, w: n.w, h: n.h, html: `<div class="a img" data-slot="${slot}"${reveal ? ' data-reveal="1"' : ''} data-nolabel style="left:${x}px;top:${y}px;width:${n.w}px;height:${n.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>`};
}
const OW2_N = 6;   // eight works, ~4 s each: time to look (owner: "a speed where people can look at the artwork")
function ow2Reel(R){
  const fs = ow2Fs(R.word, 900, 170), works = R.works.slice(0, OW2_N), mood = R.mood || 'gallery';
  const beats = works.map((w, j) => { const key = `rfm_${R.id}_${j}`, a = ow2Whole(w, key, {x: 130, y: 520, w: 820, h: 1080}, true);
    return {h: 1920, bg: FC.ink, photoKey: key, vo: '', bed: mood, fixedText: j > 0, xf: 2, dur: j === 0 ? 4.8 : 4.5, label: j === 0 ? 'Cover beat' : undefined,
      html: `${ow2Blur(w, key)}${a.html}${j === 0 ? ivMono('white', 'left:484px;top:120px;width:112px;height:63px') : ''}${ow2Big(R.word, 210, fs)}${ow2CredW(w, 1640)}`}; });
  const q = R.question || 'Which one would you **hang at home?**';
  const qt = `<p style="${T_MED};font-size:${q.length > 40 ? 100 : 112}px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:#FFFFFF">${stEm(q, FC.pink)}</p>`, qH = stH(qt, 960), qTop = Math.round((1920 - qH) / 2) - 40;
  beats.push({h: 1920, bg: FC.burg, vo: '', bed: mood, xf: 1.6, dur: 3, label: 'End',
    html: `${ivMono('white', 'left:430px;width:220px;top:300px;height:124px')}<div class="a" style="left:60px;width:960px;top:${qTop}px">${qt}</div>
      <p class="a" style="left:60px;width:960px;top:${qTop + qH + 60}px;${T_MED};font-size:46px;color:${FC.pink}">Follow @artstoheartsproject</p>`});
  return beats;
}

/* ---------- newsletter slide (owner's reference: @tsz.arts last slide). A painting full bleed, a big white line, a laptop + phone
   showing the newsletter with OUR real stories (titles + pictures from window.STORIES), the offer, a 'Link in bio' pill.
   Goal: newsletter sign-ups (artstoheartsproject.com/ath-newsletter/). Shared by every format via fmNewsletter(). ---------- */
function fmNewsletter(bgWork, slot){
  const S = (window.STORIES || []).filter(x => (x.slides || [])[0] && x.slides[0].image).slice(0, 6);
  const card = (x, k) => `<div style="display:flex;flex-direction:column;gap:6px"><div style="height:92px;border-radius:4px;background:url(${x.slides[0].image.path}) center/cover"></div>
    <p style="${T_MED};font-size:13px;line-height:1.2;color:${FC.ink}">${esc(x.title)}</p><p style="${T_REG};font-size:10px;color:rgba(28,19,16,.5)">ARTS TO HEARTS PROJECT</p></div>`;
  const lap = `<div style="position:absolute;inset:0;background:#FFFFFF;padding:18px 22px;display:flex;flex-direction:column;gap:14px">
      <div style="display:flex;justify-content:space-between;align-items:center"><p class="cn" style="position:static;color:${FC.burg};font-size:11px">Arts to Hearts Project</p><p style="${T_MED};font-size:12px;color:${FC.ink}">The ATH Newsletter</p></div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px 18px">${S.map(card).join('')}</div></div>`;
  const s0 = S[0] || {title: '', slides: [{}]}, ph = `<div style="position:absolute;inset:0;background:#FFFFFF;padding:44px 18px 18px;display:flex;flex-direction:column;gap:10px">
      <p class="cn" style="position:static;color:${FC.burg};font-size:9px">The ATH Newsletter</p><p style="${T_MED};font-size:19px;line-height:1.15;color:${FC.ink}">${esc(s0.title)}</p>
      ${s0.slides[0].image ? `<div style="height:170px;border-radius:4px;background:url(${s0.slides[0].image.path}) center/cover"></div>` : ''}
      <p style="${BASK};font-size:11.5px;line-height:1.5;color:rgba(28,19,16,.78)">${esc(String(s0.slides[0].line || s0.slides[0].head || '').replace(/\*\*/g, ''))}</p>
      <p style="${BASK};font-size:11.5px;line-height:1.5;color:rgba(28,19,16,.78)">${esc(String((s0.slides[1] || {}).line || '').replace(/\*\*/g, ''))}</p></div>`;
  return {bg: FC.ink, html: `${ow2Bleed(bgWork, slot)}${ow2Shade(.28)}
    <p class="a" style="left:90px;top:96px;width:860px;${T_MED};font-size:104px;line-height:.95;letter-spacing:-.045em;color:#FFFFFF;${OW2_SH}">There’s more art than your feed can show.</p>
    <div class="a" style="left:96px;top:520px;width:720px;height:440px;border-radius:22px 22px 0 0;background:${FC.ink};padding:16px 16px 0"><div style="position:relative;width:100%;height:100%;overflow:hidden;border-radius:6px 6px 0 0">${lap}</div></div>
    <div class="a" style="left:60px;top:960px;width:796px;height:22px;border-radius:0 0 14px 14px;background:#BDB6B2"></div>
    <div class="a" style="left:700px;top:440px;width:280px;height:560px;border-radius:44px;background:${FC.ink};padding:12px"><div style="position:relative;width:100%;height:100%;overflow:hidden;border-radius:34px">${ph}</div></div>
    <p class="a c" style="left:60px;right:60px;top:1060px;${T_MED};font-size:46px;line-height:1.12;letter-spacing:-.02em;color:#FFFFFF;${OW2_SH}">Artists, stories and art worth knowing.<br>Join our newsletter.</p>
    <p class="a" style="left:390px;width:300px;top:1205px;height:76px;border:3px solid #FFFFFF;border-radius:999px;display:flex;align-items:center;justify-content:center;${T_MED};font-size:36px;color:#FFFFFF">Link in bio</p>`};
}

/* ---------- carousel: 1080x1350. Cover = the painting full bleed, the word above it; then each painting WHOLE (nothing over it) on a soft blur of itself ---------- */
function ow2Slides(R){
  const fsC = ow2Fs(R.word, 820, 190);
  const out = R.works.slice(0, 8).map((w, j) => { const slot = `ow2_${R.id}_${j}`;
    if (j === 0) return {bg: FC.ink, html: `${ow2Bleed(w, slot)}${ow2Shade(.1)}${ow2Big(R.word, 150, fsC)}${ow2CredW(w, 1150)}${ivCorners({mono: true}, '#FFFFFF', FC.burg)}`};
    const a = ow2Whole(w, slot, {x: 60, y: 70, w: 960, h: 1080}, false);
    return {bg: FC.ink, html: `${ow2Blur(w, slot)}${a.html}${ow2CredW(w, Math.min(1190, a.y + a.h + 26))}${ivCorners({}, '#FFFFFF', FC.burg).replace(/<p class="a cn"[^>]*>Arts to Hearts Project<\/p>/, '')}`}; });
  const q = R.question || 'Which one would you **hang at home?**';
  const qt = `<p style="${T_MED};font-size:104px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:${FC.ink}">${stEm(q, FC.burg)}</p>`, qH = stH(qt, 940);
  out.push(stCaps(q, 'Tell us below.', 'white'));
  out.push(fmNewsletter(R.works[Math.min(R.works.length - 1, 8)] || R.works[0], `ow2_${R.id}_nl`));
  return out;
}

function ow2Register(R){
  fmtPost({id: R.id, format: 'one-word-reel', story: true, engine: !!R.draft, title: (R.draft ? 'DRAFT · ' : '') + R.word.toUpperCase(),
    what: `${R.word.toUpperCase()} fixed on screen over ${R.works.length} paintings, each whole, a new one every half second, then the question. Carousel in the same look. Six paintings, each whole and still on a soft blur of itself, fading slowly into the next (~4.5 s each, Pace in the reel header makes it slower), the reel as long as its music (~30 s), music that fits the painter, no voice.`,
    cap: R.caption || '', pin: R.pin || '', question: String(R.question || '').replace(/\*\*/g, ''),
    checks: [{claim: 'All pictures public domain, credited', status: 'confirmed'}], note: (R.problems || []).length ? 'Needs a hand: ' + R.problems.join(' ') : R.draft ? 'Made by the engine: public-domain works, credited on every frame and in the caption.' : 'Pictures: public domain, credited on every frame and in the caption.',
    slides: () => ow2Slides(R), reel: () => ow2Reel(R)});
}

// ---- the three made here (Art Institute of Chicago + the Met, public domain) ----
const ow2W = p => { const w = fmWork('art/pd/' + p + '.jpg'); return {path: w.img, title: w.title, artist: w.artist, date: w.date, museum: w.museum, w: w.w, h: w.h}; };
const ow2Cap = (lead, works, tags) => `${lead}\n\nWhich one would you hang at home? Tell us below. For more art like this, join our newsletter (link in bio).\n\nAll public domain, with thanks to the museums that share them openly:\n${works.map(w => `${w.title}, ${w.artist}${w.date ? ', ' + w.date : ''}${w.museum ? ' (' + w.museum + ')' : ''}`).join('\n')}\n\n${tags}`;
const OWR2 = [
  {id: 'ow2-monet', word: 'Monet', mood: 'impressionist', question: 'Which one would you **hang at home?**', works: ['monet/monet-water-lily-pond-87088', 'monet/monet-poppy-field-giverny-4783', 'monet/monet-houses-of-parliament-london-16584', 'monet/monet-cliff-walk-at-pourville-14620',
    'monet/monet-stacks-of-wheat-end-of-day-autumn-14624', 'monet/monet-arrival-of-the-normandy-train-gare-saint-lazare-16571', 'monet/monet-bordighera-81537', 'monet/monet-branch-of-the-seine-near-giverny-mist-16564',
    'monet/monet-the-beach-at-sainte-adresse-14598', 'monet/monet-rocks-at-port-goulphar-belle-le-20545', 'monet/monet-waterloo-bridge-gray-weather-103139', 'monet/monet-the-artist-s-house-at-argenteuil-16554', 'monet/monet-water-lilies-16568', 'monet/monet-water-lily-pond-97933'],
    tags: '#ClaudeMonet #Monet #Impressionism #ArtHistory #ArtsToHeartsProject'},
  {id: 'ow2-vangogh', word: 'Van Gogh', mood: 'postimp', question: 'Which one would you **hang at home?**', works: ['vangogh/gogh-self-portrait-with-a-straw-hat-obverse-the-potato-peele-436532', 'vangogh/gogh-irises-436528', 'vangogh/gogh-wheat-field-with-cypresses-436535', 'vangogh/gogh-the-bedroom-28560',
    'vangogh/gogh-sunflowers-436524', 'vangogh/gogh-the-poet-s-garden-14586', 'vangogh/gogh-cypresses-437980', 'vangogh/gogh-fishing-in-spring-the-pont-de-clichy-asni-res-109314', 'vangogh/gogh-oleanders-436530',
    'vangogh/gogh-la-berceuse-woman-rocking-a-cradle-augustine-alix-pelli-437984', 'vangogh/gogh-olive-trees-437998', 'vangogh/gogh-shoes-436533', 'vangogh/gogh-the-flowering-orchard-436527', 'vangogh/gogh-self-portrait-80607'],
    tags: '#VanGogh #VincentVanGogh #PostImpressionism #ArtHistory #ArtsToHeartsProject'},
  {id: 'ow2-hokusai', word: 'Hokusai', mood: 'japan', question: 'Which one would you **hang at home?**', works: ['hokusai-fuji/hokusai-under-the-wave-off-kanagawa-kanagawa-oki-nami-ura-al-24645', 'hokusai-fuji/hokusai-a-mild-breeze-on-a-fine-day-gaifu-kaisei-from-the-se-87005', 'hokusai-fuji/hokusai-shower-below-the-summit-sanka-hakuu-from-the-series--87008',
    'hokusai-fuji/hokusai-kajikazawa-in-kai-province-koshu-kajikazawa-from-the-18969', 'hokusai-fuji/hokusai-snowy-morning-from-koishikawa-koishikawa-yuki-no-ash-13265', 'hokusai-fuji/hokusai-beneath-mannen-bridge-in-fukagawa-fukagawa-mannenbas-24746',
    'hokusai-fuji/hokusai-fujimigahara-in-owari-province-bishu-fujimigahara-fr-24573', 'hokusai-fuji/hokusai-goten-hill-at-shinagawa-on-the-tokaido-tokaido-shina-24756', 'hokusai-fuji/hokusai-hodogaya-on-the-tokaido-tokaido-hodogaya-from-the-se-86996',
    'hokusai-fuji/hokusai-ejiri-in-suruga-province-sunshu-ejiri-from-the-serie-24800', 'hokusai-fuji/hokusai-tama-river-in-musashi-province-bushu-tamagawa-from-t-24790', 'hokusai-fuji/hokusai-seashore-at-nobutoura-nobutoura-from-the-series-thir-86988',
    'hokusai-fuji/hokusai-ushibori-in-hitachi-province-joshu-ushibori-from-the-86993', 'hokusai-fuji/hokusai-yoshida-on-the-tokaido-tokaido-yoshida-from-the-seri-24732'],
    tags: '#Hokusai #TheGreatWave #MountFuji #JapaneseArt #ArtsToHeartsProject'},
];
OWR2.forEach(o => { const works = o.works.map(ow2W); ow2Register({...o, works, caption: ow2Cap(`${o.word.toUpperCase()}. ${Math.min(works.length, 8)} works, one word.`, works.slice(0, 8), o.tags), pin: 'Which one would you hang at home? Tell us the title (or the colour) below.'}); });

(window.OW2Q || []).forEach(ow2Register);   // engine drafts that loaded before this file
