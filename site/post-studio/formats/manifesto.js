/* ATH Post Studio · FORMATS · Manifesto chant (format id 'manifesto'). Reference: @noirohio (one striking image held through the
   carousel, one short stance per slide in big caps, a stance people repost). Translated inside the ATH guide:
   - the image is HELD (same work, same place, every slide), shown whole and credited; type never sits on the paint
   - stance = Inter Tight Medium caps on a solid statement surface (Night or Burgundy), one phrase may be Baskerville italic (never caps)
   - four posts, four devices: held window · letters cut out with the work through them · the chant that builds · the giant verb
   Helpers from formats.js; everything local is prefixed mfc. */

// our artists (Issue 16 preset): pa1..pa18 = `artists` lines, m01..m26 = `poolCredits` lines
const MFC_PA = ['art-boisvert', 'art-furlan', 'art-alsharif', 'art-zavidina', 'art-bailey', 'art-amini'];
function mfcArt(k){
  const P = (typeof PRESETS !== 'undefined' && PRESETS['Arts to Hearts Magazine Issue 16']) || {};
  const L = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (k[0] === 'p') { const i = +k.slice(2) - 1, img = `art/issue16/${i < 6 ? MFC_PA[i] : 'pa' + String(i + 1).padStart(2, '0')}.jpg`;
    const [a, rest] = (L(P.artists)[i] || '').split('|').map(x => x.trim()), [t, h] = (rest || '').split('·').map(x => x.trim());
    return {img, artist: a || '', title: t || '', handle: h || ''}; }
  const i = +k.slice(1) - 1, line = L(P.poolCredits)[i] || '', m = line.match(/^(.*) by (.*?)(?:\s+(@\S+))?$/) || [];
  return {img: `art/issue16/${k}.jpg`, title: m[1] || '', artist: m[2] || '', handle: m[3] || ''};
}
const mfcCaps = (t, fs, c, o = {}) => `<p style="${T_MED};font-size:${fs}px;line-height:${o.lh || .96};letter-spacing:${o.ls || '-.035em'};text-transform:uppercase;color:${c};${o.css || ''}">${t}</p>`;
// one Baskerville italic phrase inside a caps line (never capitals)
const mfcIt = (t, c) => `<span style="${BASK};font-style:italic;text-transform:none;letter-spacing:-.02em;color:${c}">${t}</span>`;
// the artwork whole in a box (anchored), returns html + the box it took
function mfcWhole(w, slot, box){
  const u = bkPic(slot, w.img), b = fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - b.w) * (box.ax ?? .5)), y = Math.round(box.y + (box.h - b.h) * (box.ay ?? .5));
  return {x, y, w: b.w, h: b.h, html: ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)};
}
const mfcCred = (w, x, y, wd, dark = true) => `<div class="a" style="left:${x}px;top:${y}px;width:${wd}px">${fmCredit(w, dark)}</div>`;
const mfcNews = 'Comment NEWSLETTER and we\'ll send you the link.';

/* ---------- 1 · HELD WINDOW (Night): the same portrait, same place, every slide; the stance changes under it ---------- */
fmtPost({id: 'manifesto-living-artist', format: 'manifesto', keyword: 'NEWSLETTER',
  title: 'This December, buy from a living artist',
  what: 'Night. One portrait held in the same window on every slide (the reference\'s held image), one stance per slide in big caps. Gifting season.',
  note: 'Stances are ATH beliefs, no statistics. Portrait: A Quiet Companion by Nancy Boisvert (Issue 13).',
  cap: `This December, buy from a living artist. Comment NEWSLETTER and we'll send you our newsletter: artists worth knowing, in your inbox.\n\nA gift someone made with their hands. A name you can thank. A studio that keeps going because you chose it.\n\nSave this for your gift list. Send it to the friend who always asks what to buy.\n\nArtwork: ${fmCapCredit([mfcArt('pa1')])}\n\n#BuyFromArtists #SupportArtists #ArtGifts #ArtsToHeartsProject`,
  slides(){
    const w = mfcArt('pa1'), slot = 'fm_manifesto-living-artist_held';
    const held = (cover) => { const p = mfcWhole(w, slot, {x: 72, y: 140, w: 640, h: 740, ax: 0, ay: 0});
      return p.html + (cover ? '' : mfcCred(w, p.x + p.w + 36, p.y + p.h - 64, 1008 - (p.x + p.w + 36))); };
    const S = (t, cover) => ({bg: FC.night, html: `${fmBrand(FC.pink)}${cover ? fmMonoCover('peony') : ''}${held(cover)}
      <div class="a" style="left:72px;width:936px;bottom:110px">${mfcCaps(t, cover ? 108 : 100, FC.rose)}</div>`});
    return [
      S(`This December, buy from a ${mfcIt('living artist.', FC.pink)}`, true),
      S('A gift someone made with their&nbsp;hands.'),
      S('The feeling of owning something no one else has.'),
      S('Buy less. Buy the work you\'ll keep for life.'),
      S(`Your money goes to a ${mfcIt('studio,', FC.pink)} not a&nbsp;warehouse.`),
      S('Then tell the artist why you chose it.'),
      fmEnd({bg: 'night', head: 'Artists worth knowing, in your inbox. No noise.', sub: mfcNews, kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 2 · LETTERS CUT OUT (Burgundy): one giant word per slide with the same work showing through; whole work at the end ---------- */
function mfcCut(word, w, slot, top, fs){
  const u = bkPic(slot, w.img);
  return `<div class="a" style="left:52px;right:40px;top:${top}px"><p class="img" data-slot="${slot}" style="${T_MED};font-size:${fs}px;line-height:.84;letter-spacing:-.06em;white-space:nowrap;text-transform:uppercase;color:transparent;background-image:url(${u});background-size:cover;background-position:center;-webkit-background-clip:text;background-clip:text">${esc(word)}</p></div>`;
}
fmtPost({id: 'manifesto-permission', format: 'manifesto', keyword: 'NEWSLETTER',
  title: 'Your art does not need permission',
  what: 'Burgundy. For artists. One giant word per slide cut out of the ground with the same flower painting showing through (the held pattern), the stance under it; the painting whole and credited before the end.',
  note: 'Painting through the letters: Joy in Full Bloom by Marjurye Furlan (Issue 13), shown whole on slide 7.',
  cap: `Your art does not need permission. Comment NEWSLETTER for our newsletter: open calls, artists and the things we wish someone had told us.\n\nShow it before it feels finished. Send it to the call you think is too big for you. Price it like you mean it.\n\nSend this to an artist who needs it today.\n\nArtwork: ${fmCapCredit([mfcArt('pa2')])}\n\n#ArtistsOnInstagram #CallForArtists #ArtistLife #ArtsToHeartsProject`,
  slides(){
    const w = mfcArt('pa2'), slot = 'fm_manifesto-permission_cut', P = FC.pink, C = FC.cream;
    const fsFor = s => Math.min(440, Math.floor(950 / (s.length * .74)));
    const W = (word, line) => { const fs = fsFor(word), wh = Math.round(fs * .84), lines = Math.ceil(line.length / 15), sh = lines * 96, top = Math.round((1350 - wh - 70 - sh) / 2);
      return {bg: FC.burg, html: `${fmBrand(P)}${mfcCut(word, w, slot, top, fs)}
      <div class="a" style="left:72px;width:936px;top:${top + wh + 70}px">${mfcCaps(line, 100, P)}</div>
      <p class="a" style="left:72px;bottom:56px;${T_REG};font-size:20px;color:${C};opacity:.8">Seen through the letters: ${fmIt(esc(w.title))} by ${esc(w.artist)}</p>`}; };
    const p = mfcWhole(w, slot + '-whole', {x: 72, y: 150, w: 936, h: 820, ay: 0});
    return [
      {bg: FC.burg, html: `${fmBrand(P)}${fmMonoCover('peony')}
        <div class="a" style="left:72px;width:936px;top:380px">${mfcCaps('Your art does not need', 116, P)}</div>
        ${mfcCut('permission.', w, slot, 640, 176)}
        <div class="a" style="left:72px;width:936px;top:870px"><p style="${BASK};font-size:56px;line-height:1.2;color:${C}">Five things to stop ${fmIt('waiting')} for.</p></div>`},
      W('Show', 'Show the work before it feels&nbsp;finished.'),
      W('Send', 'Send it to the call you think is too big for you.'),
      W('Name', 'Call yourself an artist. Out loud.'),
      W('Price', 'Price it like you mean it.'),
      W('Keep', 'Keep making when no one is&nbsp;watching.'),
      {bg: FC.burg, html: `${fmBrand(P)}${p.html}${mfcCred(w, p.x, p.y + p.h + 22, 700)}
        <div class="a" style="left:72px;width:936px;top:${p.y + p.h + 110}px">${mfcCaps('Make the work. The yes comes later.', 64, P, {lh: 1.02, ls: '-.03em'})}</div>`},
      fmEnd({bg: 'burg', head: 'Open calls and artists worth knowing, in your inbox.', sub: mfcNews, kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 3 · THE CHANT THAT BUILDS (Burgundy): one new line per slide, the earlier lines stay; the room painting held ---------- */
const MFC_CHANT = ['Hang what you love.', 'Not what matches.', 'Buy the one you remember.', 'Start small. It counts.', 'Let your walls disagree.', 'Live with it for years.'];
fmtPost({id: 'manifesto-walls', format: 'manifesto', keyword: 'NEWSLETTER',
  title: 'Hang what you love, not what matches',
  what: 'Burgundy. For collectors. The chant builds: each slide adds one line and the earlier lines stay (quieter), a lived-in room painting held in the same place throughout.',
  note: 'Room painting: Mi Casa, Su Casa by Rachela Nardella (Issue 16 pool). Opinions, no statistics.',
  cap: `Your walls, your rules. Comment NEWSLETTER and we'll send you our newsletter: artists you can buy from directly.\n\nHang what you love. Not what matches. Buy the one you remember. Start small, it counts.\n\nSave this for the next time you stand in front of a work and hesitate.\n\nArtwork: ${fmCapCredit([mfcArt('m18')])}\n\n#ArtCollector #BuyOriginalArt #ArtAtHome #ArtsToHeartsProject`,
  slides(){
    const w = mfcArt('m18'), slot = 'fm_manifesto-walls_held', P = FC.pink;
    const room = cred => { const p = mfcWhole(w, slot, {x: 72, y: 670, w: 936, h: 610, ax: 1, ay: 1});
      return p.html + (cred ? mfcCred(w, 72, p.y + p.h - 64, p.x - 72 - 36) : ''); };
    const chant = n => `<div class="a" style="left:72px;width:936px;top:160px;display:flex;flex-direction:column;gap:6px">${MFC_CHANT.slice(0, n).map((l, i) => mfcCaps(l, 68, P, {lh: 1, ls: '-.03em', css: i < n - 1 ? 'opacity:.38' : ''})).join('')}</div>`;
    return [
      {bg: FC.burg, html: `${fmBrand(P)}${fmMonoCover('peony')}<div class="a" style="left:72px;width:936px;top:190px">${mfcCaps(`Your walls, ${mfcIt('your rules.', FC.cream)}`, 120, P)}</div>${room(false)}`},
      ...MFC_CHANT.map((_, i) => ({bg: FC.burg, html: `${fmBrand(P)}${chant(i + 1)}${room(true)}`})),
      fmEnd({bg: 'burg', head: 'Artists you can buy from directly, in your inbox.', sub: mfcNews, kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 4 · THE GIANT VERB (Night): one verb as the picture, one plain line, the same painting of people together held below ---------- */
fmtPost({id: 'manifesto-build', format: 'manifesto', keyword: 'NEWSLETTER',
  title: 'Support the people trying to build something',
  what: 'Night. Community. One giant verb per slide (share, tag, buy, show up, stay) with one plain line, Seurat\'s Sunday crowd held whole underneath.',
  note: 'Seurat, A Sunday on La Grande Jatte, 1884, Art Institute of Chicago, public domain (shown whole, credited). No statistics.',
  cap: `Support the people trying to build something. Comment NEWSLETTER for our newsletter: the artists and small studios we think you should know.\n\nShare their post. Tag a friend. Buy the print at full price. Show up. Stay.\n\nSend this to someone who's building something.\n\nArtwork: ${fmCapCredit(['art/pd/mbp/seurat-a-sunday-on-la-grande-jatte-1884-27992.jpg'])}\n\n#SupportSmallBusiness #SupportArtists #ShopSmall #ArtsToHeartsProject`,
  slides(){
    const w = fmWork('art/pd/mbp/seurat-a-sunday-on-la-grande-jatte-1884-27992.jpg'), slot = 'fm_manifesto-build_held', R = FC.rose, P = FC.pink;
    const park = (cred) => { const p = mfcWhole(w, slot, {x: 72, y: 570, w: 936, h: 628, ax: 0, ay: 1});
      return p.html + (cred ? mfcCred(w, p.x, p.y + p.h + 18, 936) : ''); };
    const V = (verb, line) => { const fs = Math.min(300, Math.floor(960 / (verb.length * .6)));
      return {bg: FC.night, html: `${fmBrand(P)}<div class="a" style="left:60px;width:980px;top:140px">${mfcCaps(verb, fs, R, {lh: .85, ls: '-.06em', css: 'white-space:nowrap'})}</div>
        <div class="a" style="left:72px;width:880px;top:${140 + Math.round(fs * .85) + 40}px"><p style="${T_MED};font-size:56px;line-height:1.08;letter-spacing:-.03em;color:${P}">${line}</p></div>${park(true)}`}; };
    return [
      {bg: FC.night, html: `${fmBrand(P)}${fmMonoCover('peony')}<div class="a" style="left:72px;width:936px;top:170px">${mfcCaps(`Support the people trying to ${mfcIt('build something.', P)}`, 104, R)}</div>${park(false)}`},
      V('Share', 'Share their post. It costs you nothing.'),
      V('Tag', 'Tag the friend who would love their work.'),
      V('Buy', 'Buy the print. Don\'t ask for the discount.'),
      V('Show up', 'Go to the opening. Bring someone.'),
      V('Stay', 'Follow for the long run, not the viral one.'),
      fmEnd({bg: 'night', head: 'The artists and small studios we think you should know.', sub: mfcNews, kw: 'NEWSLETTER'})
    ];
  }});
