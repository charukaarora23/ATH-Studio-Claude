/* ATH Post Studio · FORMATS · One-word reel v2 (owner, Dec 4 2026: "make it as the references, carousel and reel").
   Reference: @artlegado "MONET" (2,540 likes, 311 shares, 264 saves): ONE word fixed on screen over a fast run of one painter's
   works, music, no voice, about 6-8 seconds. Inside the ATH guide:
   - the word never moves: same place, same size on every beat (Inter Tight Medium caps, fitted to the width)
   - every painting WHOLE in the same window under the word (never cropped), a small credit under it; a new painting each beat
   - White or Pink ground (no black), Ink word; the cut lands every ~0.5 s; ATH music bed (or her own music) and no voice
   - ends on a Pink card: the easy question + Follow
   - the carousel is the same look: cover (the word + the most famous work) → one painting per slide, the word fixed → question → FOLLOW end card
   Data: OWR2 below (made here) + engine drafts from api/stories.js (format 'one-word-reel', kind 'oneword'). Local prefix ow2. */

const OW2_G = {white: FC.white, pink: FC.pink};
let OW2M = null;
// font size that makes the word fill the width on one line
function ow2Fs(word, maxW, maxFs){
  if (!OW2M) { OW2M = document.createElement('span'); OW2M.setAttribute('aria-hidden', 'true'); OW2M.style.cssText = `position:absolute;left:-30000px;top:0;visibility:hidden;white-space:nowrap;${T_MED};letter-spacing:-.05em;text-transform:uppercase`; document.body.appendChild(OW2M); }
  OW2M.style.fontSize = '100px'; OW2M.textContent = word; const w = OW2M.offsetWidth || (word.length * 60);
  return Math.max(90, Math.min(maxFs, Math.floor(100 * maxW / w)));
}
const ow2Word = (word, top, fs) => `<p class="a" style="left:58px;top:${top}px;width:980px;${T_MED};font-size:${fs}px;line-height:.86;letter-spacing:-.05em;text-transform:uppercase;white-space:nowrap;color:${FC.ink}">${esc(word)}</p>`;
const ow2Cred = (w, x, y, wd) => `<p class="a" style="left:${x}px;top:${y}px;width:${wd}px;${T_REG};font-size:19px;line-height:1.3;color:rgba(28,19,16,.55)">${esc(w.artist || '')}${w.title ? ', ' + fmIt(esc(w.title)) : ''}${w.date ? ', ' + esc(w.date) : ''}</p>`;
// the painting whole, centred in a fixed window (the window never moves, only the painting changes on the cut)
function ow2Art(w, slot, box){
  const u = bkPic(slot, w.path), n = w.w ? bkFitBox({w: w.w, h: w.h}, box.w, box.h) : fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - n.w) / 2), y = Math.round(box.y + (box.h - n.h) / 2);
  return {x, y, w: n.w, h: n.h, html: `<div class="a img" data-slot="${slot}" data-fit="contain" data-box="${box.x},${box.y},${box.w},${box.h}" style="left:${x}px;top:${y}px;width:${n.w}px;height:${n.h}px;background-image:url(${u});background-size:contain;background-repeat:no-repeat;background-position:center"></div>`};
}

/* ---------- reel: 1080x1920 ---------- */
function ow2Reel(R){
  const g = OW2_G[R.ground] || FC.white, fs = ow2Fs(R.word, 960, 300), top = 300, box = {x: 60, y: top + Math.round(fs * .86) + 90, w: 960, h: 0};
  box.h = 1640 - box.y;
  const beats = R.works.map((w, j) => { const key = `rfm_${R.id}_${j}`, a = ow2Art(w, key, box);
    return {h: 1920, bg: g, photoKey: key, vo: '', dur: j === 0 ? 1.2 : .55, label: j === 0 ? 'Cover beat' : undefined,
      html: `${fdBrand(FC.burg).replace('top:48px', 'top:220px')}${ow2Word(R.word, top, fs)}${a.html}${ow2Cred(w, a.x, a.y + a.h + 18, Math.max(a.w, 640))}`}; });
  const q = R.question || 'Which one would you hang at home?', qt = `<p style="${T_MED};font-size:${q.length > 40 ? 104 : 118}px;line-height:1.0;letter-spacing:-.03em;text-transform:uppercase;color:${FC.ink}">${stEm(q, FC.burg)}</p>`, qH = stH(qt, 960), qTop = Math.round((1920 - qH) / 2) - 60;
  beats.push({h: 1920, bg: FC.pink, photoKey: `rfm_${R.id}_end`, vo: '', dur: 2.6, label: 'End',
    html: `${ivMono('burgundy', 'left:430px;width:220px;top:300px;height:124px')}<div class="a" style="left:60px;width:960px;top:${qTop}px">${qt}</div>
      <p class="a" style="left:60px;width:960px;top:${qTop + qH + 60}px;${T_MED};font-size:44px;color:${FC.burg}">Follow @artstoheartsproject</p>`});
  return beats;
}

/* ---------- carousel: 1080x1350 (max 10 slides: cover, up to 7 paintings, question, end) ---------- */
function ow2Slides(R){
  const g = OW2_G[R.ground] || FC.white, fs = ow2Fs(R.word, 960, 260), top = 150, box = {x: 72, y: top + Math.round(fs * .86) + 70, w: 936, h: 0};
  box.h = 1350 - 200 - box.y;
  const out = R.works.slice(0, 8).map((w, j) => { const slot = `ow2_${R.id}_${j}`, a = ow2Art(w, slot, box);
    return {bg: g, html: `${j === 0 ? ivMono('burgundy', 'right:52px;top:40px;width:112px;height:63px') : ''}${ow2Word(R.word, top, fs)}${a.html}${ow2Cred(w, a.x, a.y + a.h + 14, Math.max(a.w, 640))}${ivCorners({})}`}; });
  out.push(stCaps(R.question || 'Which one would you **hang at home?**', 'Tell us below.', 'pink'));
  out.push(BKT.keyEnd({head: R.endHead || 'One word, one painter, every week.', key: 'FOLLOW', offer: '@artstoheartsproject for more art like this.'}));
  return out;
}

function ow2Register(R){
  fmtPost({id: R.id, format: 'one-word-reel', story: true, engine: !!R.draft, title: (R.draft ? 'DRAFT · ' : '') + R.word.toUpperCase(),
    what: `${R.word.toUpperCase()} fixed on screen over ${R.works.length} paintings, each whole, a new one every half second, then the question. Carousel in the same look. Add music in the reel header (no voice).`,
    cap: R.caption || '', pin: R.pin || '', question: String(R.question || '').replace(/\*\*/g, ''),
    checks: [{claim: 'All pictures public domain, credited', status: 'confirmed'}], note: (R.problems || []).length ? 'Needs a hand: ' + R.problems.join(' ') : R.draft ? 'Made by the engine: public-domain works, credited on every frame and in the caption.' : 'Pictures: public domain, credited on every frame and in the caption.',
    slides: () => ow2Slides(R), reel: () => ow2Reel(R)});
}

// ---- the three made here (Art Institute of Chicago + the Met, public domain) ----
const ow2W = p => { const w = fmWork('art/pd/' + p + '.jpg'); return {path: w.img, title: w.title, artist: w.artist, date: w.date, museum: w.museum, w: w.w, h: w.h}; };
const ow2Cap = (lead, works, tags) => `${lead}\n\nWhich one would you hang at home? Tell us below, and follow for more painters, one word at a time.\n\nAll public domain, with thanks to the museums that share them openly:\n${works.map(w => `${w.title}, ${w.artist}${w.date ? ', ' + w.date : ''}${w.museum ? ' (' + w.museum + ')' : ''}`).join('\n')}\n\n${tags}`;
const OWR2 = [
  {id: 'ow2-monet', word: 'Monet', ground: 'white', question: 'Which one would you **hang at home?**', works: ['monet/monet-water-lily-pond-87088', 'monet/monet-poppy-field-giverny-4783', 'monet/monet-houses-of-parliament-london-16584', 'monet/monet-cliff-walk-at-pourville-14620',
    'monet/monet-stacks-of-wheat-end-of-day-autumn-14624', 'monet/monet-arrival-of-the-normandy-train-gare-saint-lazare-16571', 'monet/monet-bordighera-81537', 'monet/monet-branch-of-the-seine-near-giverny-mist-16564',
    'monet/monet-the-beach-at-sainte-adresse-14598', 'monet/monet-rocks-at-port-goulphar-belle-le-20545', 'monet/monet-waterloo-bridge-gray-weather-103139', 'monet/monet-the-artist-s-house-at-argenteuil-16554', 'monet/monet-water-lilies-16568', 'monet/monet-water-lily-pond-97933'],
    tags: '#ClaudeMonet #Monet #Impressionism #ArtHistory #ArtsToHeartsProject'},
  {id: 'ow2-vangogh', word: 'Van Gogh', ground: 'pink', question: 'Which one would you **hang at home?**', works: ['vangogh/gogh-self-portrait-with-a-straw-hat-obverse-the-potato-peele-436532', 'vangogh/gogh-irises-436528', 'vangogh/gogh-wheat-field-with-cypresses-436535', 'vangogh/gogh-the-bedroom-28560',
    'vangogh/gogh-sunflowers-436524', 'vangogh/gogh-the-poet-s-garden-14586', 'vangogh/gogh-cypresses-437980', 'vangogh/gogh-fishing-in-spring-the-pont-de-clichy-asni-res-109314', 'vangogh/gogh-oleanders-436530',
    'vangogh/gogh-la-berceuse-woman-rocking-a-cradle-augustine-alix-pelli-437984', 'vangogh/gogh-olive-trees-437998', 'vangogh/gogh-shoes-436533', 'vangogh/gogh-the-flowering-orchard-436527', 'vangogh/gogh-self-portrait-80607'],
    tags: '#VanGogh #VincentVanGogh #PostImpressionism #ArtHistory #ArtsToHeartsProject'},
  {id: 'ow2-hokusai', word: 'Hokusai', ground: 'white', question: 'Which one would you **hang at home?**', works: ['hokusai-fuji/hokusai-under-the-wave-off-kanagawa-kanagawa-oki-nami-ura-al-24645', 'hokusai-fuji/hokusai-a-mild-breeze-on-a-fine-day-gaifu-kaisei-from-the-se-87005', 'hokusai-fuji/hokusai-shower-below-the-summit-sanka-hakuu-from-the-series--87008',
    'hokusai-fuji/hokusai-kajikazawa-in-kai-province-koshu-kajikazawa-from-the-18969', 'hokusai-fuji/hokusai-snowy-morning-from-koishikawa-koishikawa-yuki-no-ash-13265', 'hokusai-fuji/hokusai-beneath-mannen-bridge-in-fukagawa-fukagawa-mannenbas-24746',
    'hokusai-fuji/hokusai-fujimigahara-in-owari-province-bishu-fujimigahara-fr-24573', 'hokusai-fuji/hokusai-goten-hill-at-shinagawa-on-the-tokaido-tokaido-shina-24756', 'hokusai-fuji/hokusai-hodogaya-on-the-tokaido-tokaido-hodogaya-from-the-se-86996',
    'hokusai-fuji/hokusai-ejiri-in-suruga-province-sunshu-ejiri-from-the-serie-24800', 'hokusai-fuji/hokusai-tama-river-in-musashi-province-bushu-tamagawa-from-t-24790', 'hokusai-fuji/hokusai-seashore-at-nobutoura-nobutoura-from-the-series-thir-86988',
    'hokusai-fuji/hokusai-ushibori-in-hitachi-province-joshu-ushibori-from-the-86993', 'hokusai-fuji/hokusai-yoshida-on-the-tokaido-tokaido-yoshida-from-the-seri-24732'],
    tags: '#Hokusai #TheGreatWave #MountFuji #JapaneseArt #ArtsToHeartsProject'},
];
OWR2.forEach(o => { const works = o.works.map(ow2W); ow2Register({...o, works, caption: ow2Cap(`${o.word.toUpperCase()}. ${works.length} works, one word.`, works, o.tags), pin: 'Which one would you hang at home? Tell us the title (or the colour) below.'}); });

(window.OW2Q || []).forEach(ow2Register);   // engine drafts that loaded before this file
