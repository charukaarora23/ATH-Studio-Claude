/* ATH Post Studio · FORMATS · Themed artists carousel (format id 'themed-artists'). Reference: @tsz.arts "artists and their studios"
   (2,772 likes, 284 shares): a thesis on the cover, then one framed picture per artist with the name as the slide's only headline,
   a wide mix of artists, a soft newsletter ask at the end. Translated inside the ATH guide:
   - their blurred photo background (a wash) -> a flat Black or Night ground; the work sits whole in its own area, type never on paint
   - their bold sans name -> Inter Tight Medium; one Baskerville italic phrase on covers only; Rose/Peony on Night, White/grey on Black
   - their QR end card -> fmEnd with keyword NEWSLETTER
   Three posts, three devices: framed single work + name under it (studios, Black) · the surname as giant type above the work
   (gardens, Night) · painter-to-sitter sentence, with one two-works dialogue (painting each other, Black).
   Every work is public domain (Met / Art Institute of Chicago, via tools/pd.py), whole, credited in the slide and in the caption.
   Local helpers are prefixed tha. */

const THA_D = 'art/pd/';
const thaW = (p, over = {}) => ({...fmWork(THA_D + p), ...over});
const thaHead = (t, fs, c, o = {}) => `<p style="${T_MED};font-size:${fs}px;line-height:${o.lh || 1.02};letter-spacing:${o.ls || '-.03em'};color:${c};${o.css || ''}">${t}</p>`;
const thaSup = (t, c, fs = 30) => `<p style="${T_REG};font-size:${fs}px;line-height:1.42;color:${c};max-width:800px">${t}</p>`;
const thaIt = (t, c) => `<span style="color:${c}">${fmIt(t)}</span>`;
// the work whole inside a box; returns the box it took
function thaWhole(w, slot, box){
  const u = bkPic(slot, w.img), b = fmFit(u, box.w, box.h);
  const x = Math.round(box.x + (box.w - b.w) * (box.ax ?? .5)), y = Math.round(box.y + (box.h - b.h) * (box.ay ?? .5));
  return {x, y, w: b.w, h: b.h, html: ivArt(u, `left:${x}px;top:${y}px;width:${b.w}px;height:${b.h}px`, slot)};
}
// credit without the artist line (used where the artist's name is already the slide's headline)
const thaCred = (w, dark = true, noArtist = true) => fmCredit(noArtist ? {...w, artist: ''} : w, dark).replace(/<p[^>]*><\/p>/, '');
const THA_GREY = 'rgba(255,255,255,.72)';
const thaNews = 'Comment NEWSLETTER and we\'ll send you the link.';
const thaCap = (lines, works, tags) => `${lines.join('\n\n')}\n\nThe works (all public domain):\n${fmCapCredit(works)}\n\n${tags}`;

// a cover: one work whole on top (no credit, the caption credits it), the headline under it, one supporting line
function thaCover(bg, w, slot, head, sub, ink, subInk, mono){
  const p = thaWhole(w, slot, {x: 72, y: 150, w: 936, h: 780, ax: 0, ay: 0}), y = p.y + p.h + 44;
  return {bg, html: `${fmBrand(subInk)}${fmMonoCover(mono)}${p.html}
    <div class="a" style="left:72px;width:936px;top:${y}px">${thaHead(head, 116, ink, {lh: .96, ls: '-.035em'})}</div>
    <div class="a" style="left:72px;width:880px;top:${y + 248}px">${thaSup(sub, subInk, 32)}</div>`};
}
// the point: one Baskerville paragraph, nothing else
const thaPoint = (bg, html, c, brand) => ({bg, html: `${fmBrand(brand)}<div class="a" style="left:72px;width:920px;top:150px;height:1050px;display:flex;flex-direction:column;justify-content:center">
  <p style="${BASK};font-size:68px;line-height:1.2;letter-spacing:-.01em;color:${c}">${html}</p></div>`});

/* ---------- 1 · ARTISTS AND THEIR STUDIOS (Black): the reference's own device, the work framed, the name under it ---------- */
const THA_ST = {
  cover: thaW('tha-studios/stevens-in-the-studio-437755.jpg'),
  labille: thaW('tha-studios/labille-guiard-self-portrait-with-two-pupils-marie-gabrielle-436840.jpg', {title: 'Self-Portrait with Two Pupils'}),
  lemoine: thaW('tha-studios/lemoine-the-interior-of-a-woman-painter-s-studio-436875.jpg'),
  bazille: thaW('tha-x/bazille-self-portrait-110661.jpg'),
  whistler: thaW('tha-studios/whistler-the-artist-in-his-studio-65709.jpg'),
  bening: thaW('tha-studios/bening-self-portrait-459254.jpg')
};
function thaFramed(w, slot, name, line){
  const p = thaWhole(w, slot, {x: 72, y: 140, w: 936, h: 830, ax: .5, ay: 1});
  return {bg: FC.black, html: `${fmBrand(FC.rose)}${p.html}
    <div class="a" style="left:${p.x}px;width:${1008 - p.x}px;top:1004px">${thaHead(esc(name), 76, FC.white)}</div>
    <div class="a" style="left:${p.x}px;width:${1008 - p.x}px;top:1094px">${thaCred(w)}</div>
    <div class="a" style="left:${p.x}px;width:${Math.min(800, 1008 - p.x)}px;top:1146px">${thaSup(line, THA_GREY)}</div>`};
}
fmtPost({id: 'tha-studios', format: 'themed-artists', keyword: 'NEWSLETTER',
  title: 'Artists and their studios',
  what: 'Black. The reference\'s own device: each painter\'s studio picture whole in a frame-sized window, their name big under it, one line on what we see. Five painters, 1558 to 1889.',
  note: 'All works public domain (Met, Art Institute of Chicago). Facts to check: Labille-Guiard shown at the Salon of 1785; Bening inscription "aged 75"; Whistler never finished the large version; Bazille died 1870 aged 28.',
  cap: thaCap([
    'Before there is a painting, there is a room. Five painters let us in.',
    'A self-portrait with two pupils at the easel. A woman painter and her student in Paris, 1789. A young painter with his palette. Whistler and his models. A book painter at his table at 75.',
    'Which studio would you work in? Comment NEWSLETTER and we\'ll send you our newsletter: artists and their stories, in your inbox.'],
    [THA_ST.cover, THA_ST.labille, THA_ST.lemoine, THA_ST.bazille, THA_ST.whistler, THA_ST.bening],
    '#ArtistStudio #ArtHistory #WomenArtists #PaintersOfInstagram #ArtsToHeartsProject'),
  slides(){
    const s = 'fm_tha-studios_', S = THA_ST;
    return [
      thaCover(FC.black, S.cover, s + '1', `Artists and ${thaIt('their studios', FC.rose)}`, 'Five painters let us into the room.', FC.white, THA_GREY, 'white'),
      thaPoint(FC.black, `A studio is a portrait of the artist. Look at the light, the clutter, and ${fmIt('who is allowed&nbsp;in.')}`, FC.white, FC.rose),
      thaFramed(S.labille, s + '3', 'Adélaïde Labille-Guiard', 'She painted herself at the easel with two of her pupils, and showed it at the Salon of 1785.'),
      thaFramed(S.lemoine, s + '4', 'Marie Victoire Lemoine', 'A painter at her easel, a pupil drawing at her feet. Women at work, painted by a woman, Paris, 1789.'),
      thaFramed(S.bazille, s + '5', 'Frédéric Bazille', 'Palette in hand, in his mid-twenties. He died in 1870, aged&nbsp;28.'),
      thaFramed(S.whistler, s + '6', 'James McNeill Whistler', 'Whistler and two models in his studio. He planned a much larger version and never finished it.'),
      thaFramed(S.bening, s + '7', 'Simon Bening', 'A book painter at his table, painted by himself at 75. The picture is smaller than a postcard.'),
      fmEnd({bg: 'black', head: 'More artists and their stories, in your inbox.', sub: thaNews, kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 2 · ARTISTS AND THEIR GARDENS (Night): the surname as giant type, the work whole under it ---------- */
const THA_GD = {
  cover: thaW('monet/monet-water-lily-pond-87088.jpg'),
  monetHouse: thaW('tha-x/monet-the-artist-s-house-at-argenteuil-16554.jpg'),
  manet: thaW('tha-x/manet-the-monet-family-in-their-garden-at-argenteuil-436965.jpg'),
  vg: thaW('tha-x/gogh-the-poet-s-garden-14586.jpg'),
  pissarro: thaW('tha-x/pissarro-a-washerwoman-at-eragny-437305.jpg'),
  lilies: thaW('monet/monet-water-lilies-16568.jpg')
};
function thaGiant(w, slot, surname, line){
  const p = thaWhole(w, slot, {x: 72, y: 330, w: 936, h: 690, ax: 0, ay: 0});
  return {bg: FC.night, html: `${fmBrand(FC.pink)}
    <div class="a" style="left:66px;width:1000px;top:112px">${thaHead(esc(surname), 196, FC.rose, {lh: .85, ls: '-.06em', css: 'white-space:nowrap'})}</div>
    ${p.html}
    <div class="a" style="left:72px;width:936px;top:${p.y + p.h + 22}px">${fmCredit(w, true)}</div>
    <div class="a" style="left:72px;width:800px;top:${p.y + p.h + 124}px">${thaSup(line, FC.pink)}</div>`};
}
fmtPost({id: 'tha-gardens', format: 'themed-artists', keyword: 'NEWSLETTER',
  title: 'Artists and their gardens',
  what: 'Night. The surname as giant Rose type, the garden painting whole under it. Monet\'s garden at Argenteuil, then Manet painting the Monets in it a year later; Van Gogh, Pissarro, Giverny.',
  note: 'All works public domain (Met, Art Institute of Chicago). Facts to check: the child in Monet\'s 1873 picture is his son Jean (AIC); Manet painted the Monets at Argenteuil in summer 1874 (Met); Van Gogh called the public garden by his Yellow House "the poet\'s garden"; Pissarro lived in Eragny from 1884; Monet dug the lily pond at Giverny in 1893.',
  cap: thaCap([
    'Some painters went looking for a landscape. These ones planted one, or painted the one outside their door.',
    'Monet\'s garden at Argenteuil, and Manet painting the Monets in it a year later. The park Van Gogh called the poet\'s garden. Pissarro\'s Eragny. The pond Monet dug at Giverny.',
    'Save this for a slow afternoon. Comment NEWSLETTER and we\'ll send you our newsletter: artists and their stories, in your inbox.'],
    [THA_GD.cover, THA_GD.monetHouse, THA_GD.manet, THA_GD.vg, THA_GD.pissarro, THA_GD.lilies],
    '#ArtistsGarden #Monet #VanGogh #ArtHistory #ArtsToHeartsProject'),
  slides(){
    const s = 'fm_tha-gardens_', G = THA_GD;
    return [
      thaCover(FC.night, G.cover, s + '1', `Artists and ${thaIt('their gardens', FC.rose)}`, 'They planted it, then they painted it.', FC.rose, FC.pink, 'peony'),
      thaPoint(FC.night, `A garden is a painting you can walk through. ${fmIt('Then they painted it again.')}`, FC.rose, FC.pink),
      thaGiant(G.monetHouse, s + '3', 'Monet', 'Monet\'s house and garden at Argenteuil. The boy with the hoop is his son Jean.'),
      thaGiant(G.manet, s + '4', 'Manet', 'A summer later, Manet came to visit and painted the Monets in that same garden.'),
      thaGiant(G.vg, s + '5', 'Van Gogh', 'The public garden across from his Yellow House in Arles. He called it the poet\'s garden.'),
      thaGiant(G.pissarro, s + '6', 'Pissarro', 'Pissarro settled in Eragny in 1884 and painted the orchard and meadow around his house for years.'),
      thaGiant(G.lilies, s + '7', 'Giverny', 'Monet dug a pond in his garden and planted water lilies. He painted them for the rest of his life.'),
      fmEnd({bg: 'night', head: 'More artists and their stories, in your inbox.', sub: thaNews, kw: 'NEWSLETTER'})
    ];
  }});

/* ---------- 3 · ARTISTS PAINTING EACH OTHER (Black): painter -> sitter as a sentence; one slide with two works in dialogue ---------- */
const THA_FR = {
  cover: thaW('tha-x/degas-james-jacques-joseph-tissot-1836-1902-436144.jpg', {title: 'James Tissot'}),
  fantin: thaW('tha-x/fantin-latour-douard-manet-87467.jpg'),
  degasManet: thaW('tha-x/degas-douard-manet-seated-holding-his-hat-333813.jpg'),
  morisot: thaW('tha-x/manet-berthe-morisot-337557.jpg'),
  cezanne: thaW('tha-x/pissarro-portrait-of-paul-c-zanne-358711.jpg'),
  cassatt: thaW('tha-x/degas-mary-cassatt-at-the-louvre-the-paintings-gallery-927294.jpg')
};
function thaSitter(w, slot, painter, verb, sitter, line){
  const p = thaWhole(w, slot, {x: 72, y: 330, w: 936, h: 700, ax: 0, ay: 0});
  return {bg: FC.black, html: `${fmBrand(FC.rose)}
    <div class="a" style="left:72px;width:936px;top:128px">${thaHead(`${esc(painter)} ${verb}<br>${thaIt(esc(sitter), FC.rose)}`, 72, FC.white)}</div>
    ${p.html}
    <div class="a" style="left:72px;width:936px;top:${p.y + p.h + 22}px">${thaCred(w)}</div>
    <div class="a" style="left:72px;width:800px;top:${p.y + p.h + 104}px">${thaSup(line, THA_GREY)}</div>`};
}
function thaDialogue(a, b, slot, head, line){
  const A = thaWhole(a, slot + 'a', {x: 72, y: 280, w: 448, h: 660, ax: 0, ay: 1}), B = thaWhole(b, slot + 'b', {x: 560, y: 280, w: 448, h: 660, ax: 0, ay: 1});
  return {bg: FC.black, html: `${fmBrand(FC.rose)}
    <div class="a" style="left:72px;width:936px;top:128px">${thaHead(head, 72, FC.white)}</div>
    ${A.html}${B.html}
    <div class="a" style="left:${A.x}px;width:440px;top:962px">${fmCredit(a, true)}</div>
    <div class="a" style="left:${B.x}px;width:440px;top:962px">${fmCredit(b, true)}</div>
    <div class="a" style="left:72px;width:800px;top:1110px">${thaSup(line, THA_GREY)}</div>`};
}
fmtPost({id: 'tha-each-other', format: 'themed-artists', keyword: 'NEWSLETTER',
  title: 'Artists painting each other',
  what: 'Black. Each slide is a sentence, painter to sitter ("Manet etched Berthe Morisot"), with the portrait whole under it; one slide puts two friends\' portraits of Manet side by side.',
  note: 'All works public domain (Met, Art Institute of Chicago). Facts to check: Morisot married Manet\'s brother Eugène (1874); Pissarro and Cézanne painted together around Pontoise and Cézanne later called himself Pissarro\'s pupil; Degas invited Cassatt to show with the Impressionists (1877).',
  cap: thaCap([
    'Some of the best portraits of artists were made by their friends.',
    'Fantin-Latour painted Manet and Degas drew him. Degas painted Tissot in a room full of pictures (that\'s him on the first slide). Manet etched Berthe Morisot. Pissarro etched Cézanne. Degas followed Mary Cassatt through the Louvre.',
    'Tag the artist friend you would paint. Comment NEWSLETTER and we\'ll send you our newsletter: artists and their stories, in your inbox.'],
    [THA_FR.cover, THA_FR.fantin, THA_FR.degasManet, THA_FR.morisot, THA_FR.cezanne, THA_FR.cassatt],
    '#ArtHistory #Impressionism #ArtistFriends #Portrait #ArtsToHeartsProject'),
  slides(){
    const s = 'fm_tha-each-other_', F = THA_FR;
    return [
      thaCover(FC.black, F.cover, s + '1', `Artists painting ${thaIt('each other', FC.rose)}`, 'Some of the best portraits came from friends.', FC.white, THA_GREY, 'white'),
      thaPoint(FC.black, `Painting a friend is a different kind of looking. ${fmIt('They knew these faces by&nbsp;heart.')}`, FC.white, FC.rose),
      thaDialogue(F.fantin, F.degasManet, s + '2', `Two friends, ${thaIt('one Manet', FC.rose)}`, 'Fantin-Latour painted him in a top hat in 1867. Degas drew him a year or so later, hat in hand.'),
      thaSitter(F.morisot, s + '4', 'Édouard Manet', 'etched', 'Berthe Morisot', 'Manet painted and drew Morisot many times. She later married his brother Eugène.'),
      thaSitter(F.cezanne, s + '5', 'Camille Pissarro', 'etched', 'Paul Cézanne', 'They painted side by side around Pontoise. Years later Cézanne still called himself Pissarro\'s pupil.'),
      thaSitter(F.cassatt, s + '6', 'Edgar Degas', 'etched', 'Mary Cassatt', 'Cassatt at the Louvre, seen from behind. Degas had invited her to show with the Impressionists.'),
      fmEnd({bg: 'black', head: 'More artists and their stories, in your inbox.', sub: thaNews, kw: 'NEWSLETTER'})
    ];
  }});
