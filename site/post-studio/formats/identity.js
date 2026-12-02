/* ATH Post Studio · FORMATS · Identity: no degree / never too late (format id 'identity').
   Reference: @art_storefronts "8 legendary artists who never went to art school" (4,574 likes, 1,030 shares): a cover with the claim
   in a black box over a photo, then one true sentence per artist over their portrait or work.
   Translated inside the ATH guide (art-history formats live on Black or Night; public-domain artists and works only):
   - the black caption box over a photo -> the sentence on the solid ground, the work WHOLE in its own area, credited
   - the white sans sentence -> Inter Tight Medium, the artist's name picked out in Rose
   - the bridge to us: self-taught and late-starting artists are exactly who our open calls are for (NEWSLETTER on the end card)
   Three posts, three devices: work + one true sentence (no art school, Black) · the age as a giant figure beside the sentence
   (started late, Night) · a small level pill with the year they were refused, the sentence first, the work under it (told no, Black).
   Local helpers are prefixed idn. */

const IDN = {vg: 'art/pd/vangogh/', ga: 'art/pd/gauguin/', ro: 'art/pd/rousseau/', mo: 'art/pd/morisot/', hi: 'art/pd/hicks/',
  ma: 'art/pd/manet/', mn: 'art/pd/monet/', ce: 'art/pd/cezanne/', rd: 'art/pd/rodin/'};
const idnW = (path, title) => { const w = fmWork(path); return title ? {...w, title} : w; };
const IDNCTX = document.createElement('canvas').getContext('2d');
if (document.fonts) ["500 56px 'ATH Tight'", "400 34px 'ATH Tight'"].forEach(f => document.fonts.load(f));
// lines a text takes at a size and width, measured with the real font
function idnLines(t, fs, width = 936, weight = 500, ls = -.03){
  IDNCTX.font = `${weight} ${fs}px 'ATH Tight', sans-serif`; try { IDNCTX.letterSpacing = (ls * fs) + 'px'; } catch {}
  const words = String(t).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').split(/ +/).filter(Boolean); let n = 1, line = '';
  for (const w of words) { const tryL = line ? line + ' ' + w : w; if (line && IDNCTX.measureText(tryL).width > width - 4) { n++; line = w; } else line = tryL; }
  return n;
}
// keep the last two words together (no widows): only touches the text after the last tag
const idnNW = t => { t = String(t); const i = t.lastIndexOf('>'), a = t.slice(0, i + 1), b = t.slice(i + 1); return /\S \S+\s*$/.test(b) ? a + b.replace(/ (\S+)\s*$/, '&nbsp;$1') : t; };
const idnSay = (t, c, fs = 56, lh = 1.08) => `<p style="${T_MED};font-size:${fs}px;line-height:${lh};letter-spacing:-.03em;color:${c}">${idnNW(t)}</p>`;
const idnName = n => `<span style="color:${FC.rose}">${n}</span>`;
const idnKeep = t => t.replace(/ /g, '&nbsp;');

/* ---------- 1 · THEY NEVER WENT TO ART SCHOOL (Black): the work whole, one true sentence under it ---------- */
function idnFact(work, slot, text){
  const tH = idnLines(text, 56) * 56 * 1.08, tTop = Math.round(1350 - 76 - tH);
  return {bg: FC.black, html: `${fmBrand(FC.white)}
    ${fmPlate(work, slot, {x: 72, y: 128, w: 936, h: tTop - 128 - 56 - 92, anchor: 1, ax: 0}, {dark: true})}
    <div class="a" style="left:72px;width:936px;top:${tTop}px">${idnSay(text, FC.white)}</div>`};
}
fmtPost({id: 'idn-no-art-school', format: 'identity', keyword: 'NEWSLETTER',
  title: 'They never went to art school',
  what: 'Black. Cover with the claim and a Rousseau jungle, then one true sentence per painter under their work, whole and credited: Rousseau, Hicks, Morisot, Van Gogh. Ends on NEWSLETTER (our open calls take self-taught artists).',
  note: 'CHECK BEFORE POSTING: Rousseau, toll office clerk and self-taught (Met Heilbrunn Timeline, "Henri Rousseau"). Hicks, coach and sign painter, Quaker minister, self-taught, many versions of The Peaceable Kingdom (Met, object 11081; NGA). Morisot: the École des Beaux-Arts admitted women from 1897; she trained privately (Guichard, Corot) and copied at the Louvre (Musée d’Orsay / NGA). Van Gogh: a few weeks at the Antwerp Academy in 1886 (and briefly in Brussels, 1880), otherwise self-taught from drawing manuals and prints (Van Gogh Museum).',
  cap: `Comment NEWSLETTER and we'll send you our next open call. Self-taught artists are welcome in every one.\n\nNone of these painters had the training the art world expected.\n\nHenri Rousseau collected tolls at the gates of Paris and taught himself to paint.\nEdward Hicks painted coaches and shop signs, and taught himself the rest.\nBerthe Morisot could not enrol at the École des Beaux-Arts: it did not admit women until 1897.\nVincent van Gogh spent only a few weeks at an art academy.\n\nYour work belongs in a book too.\n\nArtworks:\n${fmCapCredit([IDN.ro + 'douanier-the-repast-of-the-lion-438822.jpg', IDN.ro + 'rousseau-sawmill-outskirts-of-paris-68433.jpg', IDN.hi + 'hicks-peaceable-kingdom-11081.jpg', IDN.mo + 'morisot-on-the-balcony-13916.jpg', IDN.vg + 'gogh-the-bedroom-28560.jpg'])}\n\n#SelfTaughtArtist #NoArtSchool #ArtHistory #CallForArtists #ArtsToHeartsProject`,
  slides(){
    const id = 'idn-no-art-school', s = n => `fm_${id}_${n}`;
    return [
      {bg: FC.black, html: `${fmBrand(FC.white)}${fmMonoCover('white')}
        ${fmPlate(IDN.ro + 'douanier-the-repast-of-the-lion-438822.jpg', s(1), {x: 72, y: 150, w: 936, h: 720, anchor: 0, ax: 0}, {noCredit: true})}
        <div class="a" style="left:72px;width:936px;top:880px"><p style="${T_MED};font-size:118px;line-height:.96;letter-spacing:-.035em;color:${FC.white}">They never went<br>to <span style="color:${FC.rose}">art school.</span></p></div>
        <div class="a" style="left:72px;width:800px;top:1140px"><p style="${T_REG};font-size:34px;line-height:1.42;color:rgba(255,255,255,.72)">Painters who learned outside the academy.</p></div>`},
      {bg: FC.black, html: `${fmBrand(FC.white)}
        <div class="a" style="left:72px;width:936px;top:430px"><p style="${T_MED};font-size:76px;line-height:1.02;letter-spacing:-.03em;color:${FC.white}">None of them had the training the art world asked for.</p></div>
        <div class="a" style="left:72px;width:936px;top:740px"><p style="${BASK};font-style:italic;font-size:72px;line-height:1.2;color:${FC.rose}">They painted anyway.</p></div>`},
      idnFact(IDN.ro + 'rousseau-sawmill-outskirts-of-paris-68433.jpg', s(2), `${idnName('Henri Rousseau')} collected tolls at the gates of Paris and taught himself to paint in his spare time.`),
      idnFact(IDN.hi + 'hicks-peaceable-kingdom-11081.jpg', s(3), `${idnName('Edward Hicks')} painted coaches and shop signs for a living. He taught himself the rest.`),
      idnFact(IDN.mo + 'morisot-on-the-balcony-13916.jpg', s(4), `The École des Beaux-Arts took no women until 1897. ${idnName(idnKeep('Berthe Morisot'))} learned from private teachers and the Louvre.`),
      idnFact(IDN.vg + 'gogh-the-bedroom-28560.jpg', s(5), `${idnName('Vincent van Gogh')} spent only a few weeks at an art academy. He taught himself from manuals and prints.`),
      fmEnd({bg: 'black', head: `Your work belongs<br>in ${fmIt('a book')} too.`, sub: 'Comment NEWSLETTER and we’ll send you our next open call.', kw: 'NEWSLETTER'})
    ];
  }
});

/* ---------- 2 · THEY STARTED LATE (Night): the age as a giant figure, the sentence beside it, the work above ---------- */
function idnAge(o){
  const figW = 370, tx = 72 + figW + 20, tw = 1008 - tx, figTop = 1350 - 56 - 292;
  return {bg: FC.night, html: `${fmBrand(FC.rose)}
    ${fmPlate(o.work, o.slot, {x: 72, y: 128, w: 936, h: figTop - 128 - 60 - 92, anchor: 1, ax: 0}, {dark: true})}
    <div class="a" style="left:60px;width:${figW}px;top:${figTop}px"><p style="${T_MED};font-size:344px;line-height:.85;letter-spacing:-.065em;color:${FC.rose}">${o.age}</p></div>
    <div class="a" style="left:${tx}px;width:${tw}px;top:${figTop + 40}px"><p style="${T_MED};font-size:36px;line-height:1.25;letter-spacing:-.01em;color:${FC.rose}">${o.name}</p>
      <p style="${T_REG};font-size:34px;line-height:1.42;color:${FC.pink};margin-top:10px">${idnNW(o.text)}</p></div>`};
}
fmtPost({id: 'idn-started-late', format: 'identity', keyword: 'NEWSLETTER',
  title: 'They started later than you think',
  what: 'Night. A type cover with the three ages, then each painter as a giant figure (the age they gave themselves to painting) beside one true sentence, the work whole above it: Van Gogh 27, Gauguin 35, Rousseau 49. Ends on NEWSLETTER.',
  note: 'CHECK BEFORE POSTING: Van Gogh (b. 30 March 1853) decided to become an artist in 1880, after work as an art dealer (Goupil), teacher and preacher; painted c. 1880–1890 (Van Gogh Museum). Gauguin (b. 7 June 1848) was a stockbroker and Sunday painter; he gave up finance for painting in 1883, aged 34–35 (sources usually say 35; Art Institute of Chicago / Met). Rousseau (b. 21 May 1844) worked at the Paris octroi from 1871 and retired in 1893, aged 49 (Met Heilbrunn Timeline). Gauguin still life dated 1880, while he still worked in finance.',
  cap: `Comment NEWSLETTER and we'll send you our next open call. It is not too late for your work either.\n\nVincent van Gogh was an art dealer, a teacher and a preacher before he decided, at 27, to become an artist.\nPaul Gauguin was a stockbroker who painted on Sundays. At 35 he gave up finance to paint.\nHenri Rousseau spent more than twenty years at the Paris toll office. At 49 he retired to paint full time.\n\nSend this to someone who thinks they started too late.\n\nArtworks:\n${fmCapCredit([IDN.ga + 'gauguin-ia-orana-maria-hail-mary-438821.jpg', IDN.vg + 'gogh-shoes-436533.jpg', IDN.ga + 'gauguin-still-life-wood-tankard-and-metal-pitcher-153797.jpg', IDN.ro + 'rousseau-river-and-park-landscape-38445.jpg'])}\n\n#NeverTooLate #LateBloomer #SelfTaughtArtist #ArtHistory #ArtsToHeartsProject`,
  slides(){
    const id = 'idn-started-late', s = n => `fm_${id}_${n}`;
    return [
      {bg: FC.night, html: `${fmBrand(FC.rose)}${fmMonoCover('peony')}
        <div class="a" style="left:64px;width:944px;top:150px"><p style="${T_MED};font-size:230px;line-height:.85;letter-spacing:-.06em;color:${FC.rose};display:flex;gap:64px">27<span>35</span><span>49</span></p></div>
        <div class="a" style="left:72px;width:936px;top:410px"><p style="${T_MED};font-size:104px;line-height:.96;letter-spacing:-.035em;color:${FC.rose}">The age they ${fmIt('went all in.')}</p></div>
        <div class="a" style="left:72px;width:440px;top:660px"><p style="${T_REG};font-size:34px;line-height:1.42;color:${FC.pink}">Van Gogh at 27. Gauguin at 35. Rousseau at 49.</p></div>
        ${fmPlate(IDN.ga + 'gauguin-ia-orana-maria-hail-mary-438821.jpg', s(1), {x: 560, y: 660, w: 448, h: 610, anchor: 1, ax: 1}, {noCredit: true})}`},
      idnAge({work: IDN.vg + 'gogh-shoes-436533.jpg', slot: s(2), age: '27', name: 'Vincent van Gogh',
        text: 'Art dealer, teacher, preacher. At 27 he decided to become an artist, and painted for about ten years.'}),
      idnAge({work: IDN.ga + 'gauguin-still-life-wood-tankard-and-metal-pitcher-153797.jpg', slot: s(3), age: '35', name: 'Paul Gauguin',
        text: 'A stockbroker who painted on Sundays. At 35 he gave up finance to paint.'}),
      idnAge({work: IDN.ro + 'rousseau-river-and-park-landscape-38445.jpg', slot: s(4), age: '49', name: 'Henri Rousseau',
        text: 'Over twenty years at the Paris toll office. At 49 he retired to paint full time.'}),
      fmEnd({bg: 'night', head: `It is not too late<br>for ${fmIt('your work')} either.`, sub: 'Comment NEWSLETTER and we’ll send you our next open call.', kw: 'NEWSLETTER'})
    ];
  }
});

/* ---------- 3 · THEY WERE TOLD NO (Black): a level pill with the year, the sentence first, the work under it ---------- */
const idnPill = t => `<span style="display:inline-flex;align-items:center;height:50px;padding:0 24px;border-radius:999px;background:${FC.rose};color:${FC.black};${T_MED};font-size:22px;letter-spacing:.08em;text-transform:uppercase">${t}</span>`;
function idnNo(o){
  const tTop = 200, tH = idnLines(o.text, 56) * 56 * 1.08, artY = Math.round(tTop + tH + 56);
  return {bg: FC.black, html: `${fmBrand(FC.white)}
    <div class="a" style="left:72px;top:118px">${idnPill(o.pill)}</div>
    <div class="a" style="left:72px;width:936px;top:${tTop}px">${idnSay(o.text, FC.white)}</div>
    ${fmPlate(o.work, o.slot, {x: 72, y: artY, w: 936, h: 1350 - 56 - 92 - artY, anchor: 0, ax: 0}, {dark: true})}`};
}
fmtPost({id: 'idn-told-no', format: 'identity',
  title: 'They were told no',
  what: 'Black. Two-word cover, then each painter with a small pill (the year they were refused), one true sentence, the work whole under it: Manet, Monet, Cézanne, Rodin, then the show they put on themselves in 1874. Ends on a question for the comments.',
  note: 'CHECK BEFORE POSTING: Manet, Salon of 1863 rejected; Young Man in the Costume of a Majo shown at the Salon des Refusés (Met, object 438819). Monet, Women in the Garden rejected by the 1867 Salon, now Musée d’Orsay (Orsay). Cézanne refused by the Salon through the 1860s–70s, accepted once in 1882 (Met Heilbrunn Timeline / Rewald). Rodin refused three times by the École des Beaux-Arts, 1857–59 (Musée Rodin). First Impressionist exhibition, 15 April 1874, 35 boulevard des Capucines, with Monet, Degas, Pissarro, Morisot, Cézanne, Renoir and others (Musée d’Orsay, "Paris 1874").',
  cap: `They were told no. Tag an artist who needs to hear this today.\n\nIn 1863 the Salon rejected Édouard Manet. He showed his work at the Salon des Refusés, the exhibition of everything the jury turned away.\nIn 1867 the Salon rejected Claude Monet's Women in the Garden. It now hangs in the Musée d'Orsay.\nThe Salon refused Paul Cézanne year after year. It accepted one painting, in 1882.\nAuguste Rodin applied to the École des Beaux-Arts three times, and was refused three times.\nIn 1874 Monet, Degas, Pissarro, Morisot, Cézanne and others stopped waiting and put on their own show in Paris.\n\nKeep sending your work out.\n\nArtworks:\n${fmCapCredit([IDN.rd + 'rodin-the-hand-of-god-191046.jpg', IDN.ma + 'manet-young-man-in-the-costume-of-a-majo-438819.jpg', IDN.mn + 'monet-the-beach-at-sainte-adresse-14598.jpg', IDN.ce + 'cezanne-the-vase-of-tulips-14561.jpg', IDN.rd + 'rodin-pygmalion-and-galatea-191292.jpg', IDN.mo + 'morisot-woman-at-her-toilette-11723.jpg'])}\n\n#Rejection #KeepGoing #ArtHistory #Impressionism #ArtsToHeartsProject`,
  slides(){
    const id = 'idn-told-no', s = n => `fm_${id}_${n}`;
    return [
      {bg: FC.black, html: `${fmBrand(FC.white)}${fmMonoCover('white')}
        <div class="a" style="left:64px;width:944px;top:150px"><p style="${T_MED};font-size:210px;line-height:.9;letter-spacing:-.055em;color:${FC.white}">Told <span style="color:${FC.rose}">no.</span></p></div>
        <div class="a" style="left:72px;width:470px;top:400px"><p style="${T_REG};font-size:34px;line-height:1.42;color:rgba(255,255,255,.72)">Painters the art world turned away, and what they did next.</p></div>
        ${fmPlate(IDN.rd + 'rodin-the-hand-of-god-191046.jpg', s(1), {x: 72, y: 560, w: 936, h: 710, anchor: 1, ax: 1}, {noCredit: true})}`},
      {bg: FC.black, html: `${fmBrand(FC.white)}
        <div class="a" style="left:72px;width:936px;top:380px"><p style="${T_MED};font-size:76px;line-height:1.02;letter-spacing:-.03em;color:${FC.white}">In Paris, one jury decided whose work was seen.</p></div>
        <div class="a" style="left:72px;width:936px;top:640px"><p style="${BASK};font-size:64px;line-height:1.2;color:${FC.white}">It said no to some of the painters ${fmIt('we love most.')}</p></div>`},
      idnNo({pill: 'Refused · 1863', work: IDN.ma + 'manet-young-man-in-the-costume-of-a-majo-438819.jpg', slot: s(2),
        text: `The Salon rejected ${idnName(idnKeep('Édouard Manet'))}. He showed this painting at the Salon des Refusés instead.`}),
      idnNo({pill: 'Refused · 1867', work: IDN.mn + 'monet-the-beach-at-sainte-adresse-14598.jpg', slot: s(3),
        text: `The Salon rejected ${idnName(idnKeep('Claude Monet'))}’s ${fmIt('Women in the Garden')}. It now hangs in the Musée d’Orsay.`}),
      idnNo({pill: 'Refused · year after year', work: IDN.ce + 'cezanne-the-vase-of-tulips-14561.jpg', slot: s(4),
        text: `The Salon turned ${idnName(idnKeep('Paul Cézanne'))} down again and again. It accepted one painting, in 1882.`}),
      idnNo({pill: 'Refused · three times', work: IDN.rd + 'rodin-pygmalion-and-galatea-191292.jpg', slot: s(5),
        text: `${idnName(idnKeep('Auguste Rodin'))} applied to the École des Beaux-Arts three times. Three times, the answer was no.`}),
      idnNo({pill: 'Paris · 1874', work: IDN.mo + 'morisot-woman-at-her-toilette-11723.jpg', slot: s(6),
        text: `So Monet, Degas, Pissarro, ${idnName(idnKeep('Berthe Morisot'))}, Cézanne and others put on their own show.`}),
      fmEnd({bg: 'black', head: `Tag an artist who needs to ${fmIt('hear this')} today.`, sub: 'And keep sending your work out.'})
    ];
  }
});
