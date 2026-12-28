/* ATH Post Studio · FORMATS · One subject, many hands (format id 'one-subject'). Reference: @biografiadaarte "Flores por
   diferentes artistas" (26.4K likes): per slide, three horizontal detail strips of one painter's flower paintings stacked
   edge to edge, the painter's name in the middle, no other words.
   Translated inside the ATH guide:
   - the strips stay (edge to edge, thin gaps of the ground between them), each one a labelled detail: "Detail · title, date · museum"
   - the name never sits on the paint (no text-shadow over busy flowers): it gets its own band of solid ground between the strips,
     Inter Tight Medium caps, set left at the 72 px margin
   - one surface per post: Black (flowers, the sea) or Night (winter); Rose for the one Baskerville italic phrase on the cover
   - the cover uses the same device with three different hands; a whole painting (credited) every second artist, so the
     details pay off; end card asks "Which would you hang at home?" (a question for comments, no keyword)
   Everything local is prefixed osm. Pictures: art/pd/osm-<subject>/ (public domain, AIC + The Met, via tools/pd.py). */

const OSM_DIR = 'art/pd/';
// a public-domain work with an optional shorter display title (Hiroshige's series names are long; the caption keeps the full one)
function osmW(path, title, artist){ const w = fmWork(OSM_DIR + path + '.jpg'); return {...w, ...(title ? {title} : {}), ...(artist ? {artist} : {})}; }
// a strip that shows a DETAIL of the work: box full width, zoom z (1 = painting width = strip width), focus x/y in %
function osmStrip(w, slot, top, h, z, x, y){
  const u = bkPic(slot, w.img), n = fmNat(u), r = n ? n.w / n.h : 1.3, zz = Math.max(z, h * r / 1080 + .01);
  return `<div class="a img" data-slot="${slot}" data-nolabel style="left:0;top:${top}px;width:1080px;height:${h}px;background-image:url(${u});background-size:${Math.round(zz * 1000) / 10}% auto;background-position:${x}% ${y}%"></div>`;
}
// the label + credit under a strip
const osmLabel = (w, top, g) => `<p class="a" style="${CR_HIDE}left:72px;top:${top}px;width:936px;${T_REG};font-size:20px;line-height:1.3;color:${g.c2};white-space:nowrap;overflow:hidden;text-overflow:ellipsis"><span style="${T_MED};color:${g.c1};letter-spacing:.06em;text-transform:uppercase;font-size:18px">Detail</span>&nbsp;&nbsp;·&nbsp;&nbsp;${fmIt(esc(w.title))}${w.date ? ', ' + esc(w.date) : ''}&nbsp;&nbsp;·&nbsp;&nbsp;${esc(w.museum || '')}</p>`;
const OSM_G = {black: {bg: FC.black, head: FC.white, it: FC.rose, c1: 'rgba(255,255,255,.92)', c2: 'rgba(255,255,255,.58)', mono: 'white', brand: FC.white, end: 'black'},
  night: {bg: FC.night, head: FC.rose, it: FC.pink, c1: FC.pink, c2: 'rgba(250,210,225,.66)', mono: 'peony', brand: FC.pink, end: 'night'}};
const osmTag = (t, g) => `<p class="a" style="right:72px;top:46px;${T_MED};font-size:24px;line-height:1.2;color:${g.c2};text-align:right">${t}</p>`;
const osmName = (t, top, g, fs = 112) => `<p class="a" style="left:72px;top:${top}px;width:960px;${T_MED};font-size:${fs}px;line-height:.96;letter-spacing:-.035em;text-transform:uppercase;white-space:nowrap;color:${g.head}">${esc(t)}</p>`;

// cover: three hands, the subject in the band between the first strip and the other two
function osmCover(id, g, head, it, s){
  return {bg: g.bg, html: `${fmBrand(g.brand)}${fmMonoCover(g.mono)}
    ${osmStrip(s[0].w, `fm_${id}_c1`, 140, 290, s[0].z, s[0].x, s[0].y)}
    <div class="a" style="left:72px;top:458px;width:936px"><p style="${T_MED};font-size:124px;line-height:.96;letter-spacing:-.035em;color:${g.head}">${head}</p>
      <p style="${BASK};font-style:italic;font-size:60px;line-height:1.2;letter-spacing:-.01em;color:${g.it};margin-top:6px">${it}</p></div>
    ${osmStrip(s[1].w, `fm_${id}_c2`, 696, 290, s[1].z, s[1].x, s[1].y)}
    ${osmStrip(s[2].w, `fm_${id}_c3`, 1002, 290, s[2].z, s[2].x, s[2].y)}`};
}
// one painter: three details, the name between them (her reference device)
function osmHand(id, n, g, tag, name, s, fs){
  const k = j => `fm_${id}_${n}_${j}`;
  return {bg: g.bg, html: `${fmBrand(g.brand)}${osmTag(tag, g)}
    ${osmStrip(s[0].w, k(1), 104, 300, s[0].z, s[0].x, s[0].y)}${osmLabel(s[0].w, 416, g)}
    ${osmName(name, 466, g, fs)}
    ${osmStrip(s[1].w, k(2), 600, 300, s[1].z, s[1].x, s[1].y)}${osmLabel(s[1].w, 912, g)}
    ${osmStrip(s[2].w, k(3), 952, 300, s[2].z, s[2].x, s[2].y)}${osmLabel(s[2].w, 1264, g)}`};
}
// one painting whole, big, credited (the breath between the strips)
function osmWhole(id, n, g, tag, w){
  return {bg: g.bg, html: `${fmBrand(g.brand)}${osmTag(tag, g)}${fmPlate(w, `fm_${id}_${n}`, {x: 72, y: 140, w: 936, h: 1010, anchor: .5}, {dark: true, size: 22})}`};
}
const osmCap = (lead, works, q) => `${lead}\n\n${q}\n\nAll public domain, with thanks to the museums that share them openly:\n${fmCapCredit(works)}\n\nSave it for the next time you need a reference. Send it to a friend who would pick a different one.\n\n#ArtHistory #PublicDomainArt #OilPainting #ArtLovers #ArtsToHeartsProject`;

/* ---------- 1 · FLOWERS (Black): Fantin-Latour, Redon, Van Gogh; Brueghel and Renoir whole ---------- */
(() => {
  const id = 'osm-flowers', g = OSM_G.black, tag = 'Flowers';
  const F = {
    fan1: osmW('osm-flowers/fantin-latour-still-life-with-flowers-72180'), fan2: osmW('osm-flowers/fantin-latour-summer-flowers-438031'), fan3: osmW('osm-flowers/fantin-latour-roses-in-a-bowl-20534'),
    red1: osmW('osm-flowers/redon-bouquet-of-flowers-437379'), red2: osmW('osm-flowers/redon-vase-of-flowers-pink-background-437382'), red3: osmW('osm-flowers/redon-bouquet-in-a-chinese-vase-437378'),
    vg1: osmW('vangogh/gogh-irises-436528'), vg2: osmW('vangogh/gogh-oleanders-436530'), vg3: osmW('vangogh/gogh-sunflowers-436524'),
    bru: osmW('osm-flowers/elder-bouquet-of-flowers-in-an-earthenware-vase-64029', '', 'Jan Brueghel the Elder'), fan4: osmW('osm-flowers/fantin-latour-still-life-with-flowers-and-fruit-436293'), ren: osmW('osm-flowers/renoir-chrysanthemums-16617')};
  fmtPost({id, format: 'one-subject', title: 'Flowers, by different hands',
    what: 'Black. Her reference device: three detail strips per painter, the name between them. Fantin-Latour, Redon, Van Gogh; Brueghel and Renoir seen whole. Ends on "Which would you hang at home?"',
    note: 'All works public domain (Art Institute of Chicago, The Met); details are labelled and every painting is named. No keyword: the action is a comment.',
    cap: osmCap('Flowers, by different hands. Same subject, five painters, nothing alike.', Object.values(F), 'Which would you hang at home? Tell us in the comments.'),
    slides(){ return [
      osmCover(id, g, 'Flowers,', 'by different hands', [{w: F.bru, z: 1.45, x: 50, y: 30}, {w: F.ren, z: 1.25, x: 40, y: 30}, {w: F.fan4, z: 1.45, x: 82, y: 22}]),
      osmHand(id, 2, g, tag, 'Fantin-Latour', [{w: F.fan1, z: 1.25, x: 30, y: 30}, {w: F.fan2, z: 1.3, x: 45, y: 45}, {w: F.fan3, z: 1.15, x: 50, y: 30}], 108),
      osmHand(id, 3, g, tag, 'Redon', [{w: F.red1, z: 1.15, x: 50, y: 30}, {w: F.red2, z: 1.2, x: 45, y: 42}, {w: F.red3, z: 1.2, x: 50, y: 20}]),
      osmWhole(id, 4, g, tag, F.bru),
      osmHand(id, 5, g, tag, 'Van Gogh', [{w: F.vg1, z: 1.2, x: 40, y: 25}, {w: F.vg2, z: 1.2, x: 50, y: 25}, {w: F.vg3, z: 1.15, x: 50, y: 50}]),
      osmWhole(id, 6, g, tag, F.ren),
      fmEnd({bg: g.end, head: 'Which would you hang at&nbsp;home?', sub: 'Fantin-Latour, Redon, Van Gogh, Brueghel or Renoir. Tell us in the&nbsp;comments.'})
    ]; }});
})();

/* ---------- 2 · THE SEA (Black): Monet, Courbet, Homer; Hokusai and Renoir whole ---------- */
(() => {
  const id = 'osm-sea', g = OSM_G.black, tag = 'The sea';
  const F = {
    mo1: osmW('monet/monet-cliff-walk-at-pourville-14620'), mo2: osmW('monet/monet-rocks-at-port-goulphar-belle-le-20545'), mo3: osmW('osm-sea/monet-the-departure-of-the-boats-tretat-81540'),
    co1: osmW('osm-sea/courbet-marine-the-waterspout-436006'), co2: osmW('osm-sea/courbet-the-calm-sea-436005'), co3: osmW('osm-sea/courbet-the-sea-436021'),
    ho1: osmW('osm-sea/homer-cannon-rock-11113'), ho2: osmW('osm-sea/homer-prout-s-neck-breaking-wave-16818'), ho3: osmW('osm-sea/homer-sunshine-and-shadow-prout-s-neck-16834'), ho4: osmW('osm-sea/homer-the-gulf-stream-16794'),
    hok: osmW('osm-sea/hokusai-under-the-wave-off-kanagawa-kanagawa-oki-nami-ura-al-24645', 'Under the Wave off Kanagawa (The Great Wave)'), ren: osmW('osm-sea/renoir-seascape-81557')};
  fmtPost({id, format: 'one-subject', title: 'The sea, by different hands',
    what: 'Black. Three detail strips per painter, the name between them: Monet, Courbet, Winslow Homer; Hokusai\'s Great Wave and Renoir\'s Seascape seen whole. Ends on "Which would you hang at home?"',
    note: 'All works public domain (Art Institute of Chicago, The Met). Hokusai is a woodblock print, Homer\'s are watercolours and oils: the caption names each.',
    cap: osmCap('The sea, by different hands. Calm, storm, spray: five painters looking at the same water.', Object.values(F), 'Which would you hang at home? Tell us in the comments.'),
    slides(){ return [
      osmCover(id, g, 'The sea,', 'by different hands', [{w: F.hok, z: 1.3, x: 20, y: 35}, {w: F.ren, z: 1.2, x: 50, y: 62}, {w: F.ho4, z: 1.2, x: 60, y: 72}]),
      osmHand(id, 2, g, tag, 'Monet', [{w: F.mo1, z: 1.2, x: 30, y: 45}, {w: F.mo2, z: 1.2, x: 50, y: 75}, {w: F.mo3, z: 1.2, x: 50, y: 12}]),
      osmHand(id, 3, g, tag, 'Courbet', [{w: F.co1, z: 1.15, x: 40, y: 70}, {w: F.co2, z: 1.1, x: 50, y: 72}, {w: F.co3, z: 1.15, x: 50, y: 88}]),
      osmWhole(id, 4, g, tag, F.hok),
      osmHand(id, 5, g, tag, 'Winslow Homer', [{w: F.ho1, z: 1.1, x: 50, y: 35}, {w: F.ho2, z: 1.2, x: 50, y: 50}, {w: F.ho3, z: 1.15, x: 50, y: 55}], 108),
      osmWhole(id, 6, g, tag, F.ren),
      fmEnd({bg: g.end, head: 'Which would you hang at&nbsp;home?', sub: 'Monet, Courbet, Homer, Hokusai or Renoir. Tell us in the&nbsp;comments.'})
    ]; }});
})();

/* ---------- 3 · WINTER (Night): Monet, Hiroshige, Pissarro; Twachtman and Bellows whole ---------- */
(() => {
  const id = 'osm-winter', g = OSM_G.night, tag = 'Winter';
  const F = {
    mo1: osmW('osm-snow/monet-stacks-of-wheat-sunset-snow-effect-81545'), mo2: osmW('osm-snow/monet-sandvika-norway-86998'), mo3: osmW('osm-snow/monet-stack-of-wheat-snow-effect-overcast-day-16560'),
    hi1: osmW('osm-snow/hiroshige-kanbara-evening-snow-kanbara-yoru-no-yuki-from-the-25613', 'Kanbara: Evening Snow'),
    hi2: osmW('osm-snow/hiroshige-snow-at-benzaiten-shrine-in-inokashira-pond-inokas-19040', 'Snow at Benzaiten Shrine in Inokashira Pond'),
    hi3: osmW('osm-snow/hiroshige-snow-at-akabane-bridge-in-shiba-shiba-akabane-no-y-10932', 'Snow at Akabane Bridge in Shiba'),
    pi1: osmW('osm-snow/pissarro-snow-at-louveciennes-45838'), pi2: osmW('osm-snow/pissarro-rabbit-warren-at-pontoise-snow-20530'), pi3: osmW('osm-snow/pissarro-the-boulevard-montmartre-on-a-winter-morning-437310'),
    tw: osmW('osm-snow/twachtman-icebound-72801'), be: osmW('osm-snow/bellows-love-of-winter-109780')};
  fmtPost({id, format: 'one-subject', title: 'Winter, by different hands',
    what: 'Night (December). Three detail strips per painter, the name between them: Monet, Hiroshige, Pissarro; Twachtman\'s Icebound and Bellows\' Love of Winter seen whole. Ends on "Which would you hang at home?"',
    note: 'All works public domain (Art Institute of Chicago, The Met). Hiroshige titles are shortened on the slides; the caption keeps the full title.',
    cap: osmCap('Winter, by different hands. Snow at sunset, snow at night, snow on a city boulevard.', Object.values(F), 'Which would you hang at home this December? Tell us in the comments.'),
    slides(){ return [
      osmCover(id, g, 'Winter,', 'by different hands', [{w: F.tw, z: 1.25, x: 50, y: 50}, {w: F.hi2, z: 1.3, x: 40, y: 55}, {w: F.be, z: 1.25, x: 50, y: 60}]),
      osmHand(id, 2, g, tag, 'Monet', [{w: F.mo1, z: 1.2, x: 50, y: 55}, {w: F.mo2, z: 1.2, x: 30, y: 45}, {w: F.mo3, z: 1.2, x: 45, y: 55}]),
      osmHand(id, 3, g, tag, 'Hiroshige', [{w: F.hi1, z: 1.25, x: 45, y: 50}, {w: F.hi2, z: 1.25, x: 45, y: 55}, {w: F.hi3, z: 1.2, x: 50, y: 55}]),
      osmWhole(id, 4, g, tag, F.tw),
      osmHand(id, 5, g, tag, 'Pissarro', [{w: F.pi1, z: 1.2, x: 45, y: 55}, {w: F.pi2, z: 1.2, x: 45, y: 50}, {w: F.pi3, z: 1.2, x: 50, y: 60}]),
      osmWhole(id, 6, g, tag, F.be),
      fmEnd({bg: g.end, head: 'Which would you hang at&nbsp;home?', sub: 'Monet, Hiroshige, Pissarro, Twachtman or Bellows. Tell us in the&nbsp;comments.'})
    ]; }});
})();
