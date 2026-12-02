/* ATH Post Studio · FORMATS · Buyer profile / running sentence (format id 'buyer-profile'). Reference: @theartquotient
   "How to sell art to Gen Z?" (question hook over a striking artwork, one insight, then ONE sentence carried across several
   artworks in pieces "…like this…", warm close). Translated inside the ATH guide:
   - cover: the artwork full bleed (a cover may crop) with a level paper card low carrying the question + a small pill (BKT.acover move)
   - insight: a Burgundy card on the surface, Baskerville, one italic phrase
   - the running sentence: every artwork whole, big, credited, sitting on the same baseline; the sentence piece always in the same
     place under it, so the swipe reads as one line. The ellipses carry the signature colour.
   - two posts on White with our artists (Issue 13 / Issue 16 pool), one on Black with public-domain works
   Helpers from formats.js; everything local is prefixed byr. */

const BYR_PA = ['art-boisvert', 'art-furlan', 'art-alsharif', 'art-zavidina', 'art-bailey', 'art-amini'];
function byrArt(k){
  if (k.startsWith('art/pd/')) return fmWork(k);
  const P = (typeof PRESETS !== 'undefined' && PRESETS['Arts to Hearts Magazine Issue 16']) || {};
  const L = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
  if (k[0] === 'p') { const i = +k.slice(2) - 1, img = `art/issue16/${i < 6 ? BYR_PA[i] : 'pa' + String(i + 1).padStart(2, '0')}.jpg`;
    const [a, rest] = (L(P.artists)[i] || '').split('|').map(x => x.trim()), [t, h] = (rest || '').split('·').map(x => x.trim());
    return {img, artist: a || '', title: t || '', handle: h || ''}; }
  const i = +k.slice(1) - 1, line = L(P.poolCredits)[i] || '', m = line.match(/^(.*) by (.*?)(?:\s+(@\S+))?$/) || [];
  return {img: `art/issue16/${k}.jpg`, title: m[1] || '', artist: m[2] || '', handle: m[3] || ''};
}
const BYR_PD = 'art/pd/mbp/';

// palette per surface: White (our artists) or Black (public domain)
const byrG = dark => dark
  ? {bg: FC.black, ink: FC.white, soft: 'rgba(255,255,255,.72)', mark: FC.rose, brand: FC.white, card: FC.burg, cardHead: FC.pink, cardBody: FC.cream, pillBg: FC.rose, pillInk: FC.night, end: 'black', mono: 'white'}
  : {bg: FC.white, ink: FC.ink, soft: 'rgba(28,19,16,.7)', mark: FC.burg, brand: FC.burg, card: FC.burg, cardHead: FC.pink, cardBody: FC.cream, pillBg: FC.burg, pillInk: FC.pink, end: 'white', mono: 'burgundy'};
const byrPill = (t, g) => `<span style="display:inline-flex;align-items:center;height:56px;padding:0 28px;border-radius:999px;background:${g.pillBg};color:${g.pillInk};${T_MED};font-size:24px;letter-spacing:.06em;text-transform:uppercase">${t}</span>`;

// 1 · cover: the work full bleed, a level card low with the pill and the question (no credit on covers; caption credits it)
function byrCover(o, g){
  const cardBg = o.dark ? FC.black : FC.white;
  return {bg: g.bg, html: `${fmBleed(o.art, o.slot, o.pos || 'center top')}${fmBrand(FC.white)}${fmMonoCover('white')}
    <div class="a" style="left:56px;right:56px;bottom:56px;height:${o.cardH || 420}px;background:${cardBg};border-radius:24px"></div>
    <div class="a" style="left:104px;bottom:${(o.cardH || 420) + 56 - 112}px">${byrPill(o.pill, g)}</div>
    <div class="a" style="left:104px;width:872px;bottom:104px"><p style="${T_MED};font-size:${o.fs || 108}px;line-height:.96;letter-spacing:-.035em;color:${g.ink}">${o.q}</p></div>`};
}
// 2 · the insight: Burgundy card, Baskerville, one italic phrase
function byrInsight(o, g){
  return {bg: g.bg, html: `${fmBrand(g.brand)}
    <div class="a" style="left:56px;right:56px;top:130px;bottom:56px;background:${g.card};border-radius:24px"></div>
    <div class="a" style="left:120px;width:840px;top:130px;bottom:56px;display:flex;align-items:center"><p style="${BASK};font-size:62px;line-height:1.2;letter-spacing:-.01em;color:${g.cardHead}">${o.text}</p></div>`};
}
// 3+ · one piece of the running sentence under a whole, credited work; same baseline and same text position on every slide
function byrRun(k, piece, slot, g){
  const w = byrArt(k), u = bkPic(slot, w.img), b = fmFit(u, 936, 770);
  const x = Math.round(72 + (936 - b.w) / 2), y = 140 + 770 - b.h;
  const m = s => s.replace(/…/g, `<span style="color:${g.mark}">…</span>`);
  return {bg: g.bg, html: `${fmBrand(g.brand)}${ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)}
    <div class="a" style="left:${x}px;width:${Math.max(b.w, 600)}px;top:928px">${fmCredit(w, g.bg !== FC.white)}</div>
    <div class="a" style="left:72px;width:936px;top:1072px"><p style="${T_MED};font-size:66px;line-height:1.04;letter-spacing:-.03em;color:${g.ink}">${m(piece)}</p></div>`};
}
const byrCap = (head, body, works) => `${head}\n\n${body}\n\nArtworks:\n${fmCapCredit(works.map(byrArt))}\n\n#ArtCollector #BuyOriginalArt #SupportArtists #ArtsToHeartsProject`;

/* ---------- 1 · The gift giver (White, our artists) ---------- */
fmtPost({id: 'buyer-profile-gift', format: 'buyer-profile', keyword: 'NEWSLETTER',
  title: 'Giving art this December?',
  what: 'White. Cover = golden-haired portrait full bleed with a paper card ("Today\'s buyer: the gift giver"), Burgundy insight card, then one sentence carried across five of our artists\' works, warm close.',
  note: 'Opinion and advice only, no statistics. Works from Issue 13 and the Issue 16 pool, all whole and credited.',
  cap: '', slides(){
    const g = byrG(false), id = 'buyer-profile-gift';
    const R = [['pa7', 'Give the work that made you stop scrolling…'], ['pa3', '…by an artist whose name you can tell&nbsp;them…'], ['pa16', '…in a size their wall has room&nbsp;for…'], ['m12', '…with a note about why it made you think of&nbsp;them…'], ['pa4', '…and let them hang it wherever they&nbsp;like.']];
    return [
      byrCover({art: byrArt('m17'), slot: `fm_${id}_cover`, pill: 'Today\'s buyer: the gift giver', q: 'Giving art this December?', pos: 'center 20%'}, g),
      byrInsight({text: `Giving art is mostly matchmaking: one person, one work, one wall. You don't need to know about art. ${fmIt('You need to know them.')}`}, g),
      ...R.map(([k, t], i) => byrRun(k, t, `fm_${id}_${i + 1}`, g)),
      fmEnd({bg: 'white', head: 'The best gifts say: I thought of you when I saw this.', sub: 'Comment NEWSLETTER for artists you can buy from directly.', kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 2 · The first-time collector (White, our artists) ---------- */
fmtPost({id: 'buyer-profile-first-original', format: 'buyer-profile', keyword: 'NEWSLETTER',
  title: 'Buying your first original?',
  what: 'White. Cover = a portrait full bleed with a paper card ("Today\'s buyer: the first-time collector"), insight card, one sentence across five works, warm close.',
  note: 'Advice, no statistics. Works from Issue 13 and the Issue 16 pool, whole and credited.',
  cap: '', slides(){
    const g = byrG(false), id = 'buyer-profile-first-original';
    const R = [['m07', 'Start with the piece you keep coming back to…'], ['pa14', '…ask the artist how it was&nbsp;made…'], ['m24', '…choose a size your budget is happy&nbsp;with…'], ['m20', '…keep the note they send with&nbsp;it…'], ['m04', '…and hang it where you\'ll see it every&nbsp;morning.']];
    return [
      byrCover({art: byrArt('m10'), slot: `fm_${id}_cover`, pill: 'Today\'s buyer: the first-time collector', q: 'Buying your first original?', pos: 'center 15%'}, g),
      byrInsight({text: `Your first original doesn't need to be an investment or a famous name. It needs to be ${fmIt('the one you keep thinking about.')}`}, g),
      ...R.map(([k, t], i) => byrRun(k, t, `fm_${id}_${i + 1}`, g)),
      fmEnd({bg: 'white', head: 'Your first original won\'t be your last. That\'s how collections start.', sub: 'Comment NEWSLETTER for artists you can buy from directly.', kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 3 · Selling to a first-time buyer (Black, public-domain works) — for artists ---------- */
fmtPost({id: 'buyer-profile-sell', format: 'buyer-profile', keyword: 'NEWSLETTER',
  title: 'How do you sell art to a first-time buyer?',
  what: 'Black, for artists (closest to the reference). Van Gogh\'s self-portrait full bleed on the cover with a dark card, insight card, then one sentence across five public-domain paintings from the Art Institute of Chicago, warm close.',
  note: 'What first-time buyers look for is our experience, written as advice, not a statistic. All paintings public domain (Art Institute of Chicago open access), whole and credited.',
  cap: '', slides(){
    const g = byrG(true), id = 'buyer-profile-sell', P = BYR_PD;
    const R = [[P + 'cassatt-the-child-s-bath-111442.jpg', 'They want to meet the person behind the&nbsp;work…'], [P + 'gogh-the-bedroom-28560.jpg', '…see it on a real wall, not only on a&nbsp;screen…'], [P + 'caillebotte-paris-street-rainy-day-20684.jpg', '…find the price without having to&nbsp;ask…'], [P + 'renoir-acrobats-at-the-cirque-fernando-francisca-and-angelin-81558.jpg', '…hear the story of how it was&nbsp;made…'], [P + 'monet-the-beach-at-sainte-adresse-14598.jpg', '…and leave with something to tell their&nbsp;friends.']];
    return [
      byrCover({art: byrArt(P + 'gogh-self-portrait-80607.jpg'), slot: `fm_${id}_cover`, pill: 'Today\'s buyer: the first-timer', q: 'How do you sell art to a first-time buyer?', fs: 100, cardH: 410, dark: true, pos: 'center 30%'}, g),
      byrInsight({text: `Selling art is mostly matchmaking between a work and the right person. To reach someone buying for the first time, ${fmIt('know them as well as you know your work.')}`}, g),
      ...R.map(([k, t], i) => byrRun(k, t, `fm_${id}_${i + 1}`, g)),
      fmEnd({bg: 'black', head: 'Know your buyer. Then make it easy for them to say&nbsp;yes.', sub: 'Comment NEWSLETTER for open calls and the things we wish someone had told us.', kw: 'NEWSLETTER'})
    ];
  }});

// captions (filled after the posts exist, so the credits come from the same lists)
(() => {
  const set = (id, head, body, works) => { const p = FMT_POSTS.find(x => x.id === id); if (p) p.cap = byrCap(head, body, works); };
  set('buyer-profile-gift', 'Giving art this December? Comment NEWSLETTER and we\'ll send you our newsletter: artists you can buy from directly.',
    'Give the work that made you stop scrolling, by an artist whose name you can tell them, in a size their wall has room for, with a note about why it made you think of them. And let them hang it wherever they like.\n\nSave this for your gift list.', ['m17', 'pa7', 'pa3', 'pa16', 'm12', 'pa4']);
  set('buyer-profile-first-original', 'Buying your first original? Comment NEWSLETTER and we\'ll send you our newsletter: artists you can buy from directly.',
    'Start with the piece you keep coming back to. Ask the artist how it was made. Choose a size your budget is happy with. Keep the note they send with it, and hang it where you\'ll see it every morning.\n\nSend this to a friend who keeps saying "one day".', ['m10', 'm07', 'pa14', 'm24', 'm20', 'm04']);
  set('buyer-profile-sell', 'How do you sell art to a first-time buyer? Comment NEWSLETTER for open calls and the things we wish someone had told us.',
    'They want to meet the person behind the work, see it on a real wall, find the price without having to ask, hear the story of how it was made, and leave with something to tell their friends.\n\nSave this before your next post. Which one do you skip?', ['art/pd/mbp/gogh-self-portrait-80607.jpg', 'art/pd/mbp/cassatt-the-child-s-bath-111442.jpg', 'art/pd/mbp/gogh-the-bedroom-28560.jpg', 'art/pd/mbp/caillebotte-paris-street-rainy-day-20684.jpg', 'art/pd/mbp/renoir-acrobats-at-the-cirque-fernando-francisca-and-angelin-81558.jpg', 'art/pd/mbp/monet-the-beach-at-sainte-adresse-14598.jpg']);
})();
