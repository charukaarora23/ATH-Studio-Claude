/* ATH Post Studio · FORMATS · Lessons in their own words (format id 'own-words').
   Reference: @erichendrikx "12 Life Lessons From Rick Rubin's The Creative Act" (11.1K likes, 5,606 shares): a new picture of the
   person on every slide, a short takeaway headline in one bold colour, then the person's own words, a follow promise at the end.
   Translated inside the ATH guide (art-history formats live on Black or Night):
   - the yellow takeaway headline -> Inter Tight Medium in Rose (the guide's headline colour on Black and Night)
   - the quote -> Libre Baskerville, White on Black / Peony on Night, with its source in a quiet line under it
   - the photo behind the type -> the self-portrait or the work WHOLE in its own area, credited; type only on the solid ground
   - the counter dots and rings -> dropped (no counters, no decoration)
   Three posts, three devices: picture + takeaway + quote (Van Gogh, Black) · type-first cover, painting under the words (Pissarro, Night)
   · the words, then the work, slide by slide (Monet and Cezanne, Black). Local helpers are prefixed own. */

const OWN = {
  vg: 'art/pd/vangogh/', pi: 'art/pd/pissarro/', ce: 'art/pd/cezanne/', mo: 'art/pd/monet/'
};
// a public-domain work with an optional shorter title (the Met's title for the straw-hat portrait names its back too)
const ownW = (path, title) => { const w = fmWork(path); return title ? {...w, title} : w; };
// line count measured with the real fonts (canvas), so blocks stack without gaps or overlaps
const OWNCTX = document.createElement('canvas').getContext('2d');
if (document.fonts) ["500 66px 'ATH Tight'", "400 66px 'ATH Tight'", "400 56px 'ATH Bask'", "italic 400 56px 'ATH Bask'"].forEach(f => document.fonts.load(f));
function ownLines(t, font, fs, width = 936, ls = 0){
  OWNCTX.font = `${font === 'bask' ? 400 : 500} ${fs}px ${font === 'bask' ? "'ATH Bask', serif" : "'ATH Tight', sans-serif"}`;
  try { OWNCTX.letterSpacing = (ls * fs) + 'px'; } catch {}
  const words = String(t).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').split(/\s+/).filter(Boolean); let n = 1, line = '';
  for (const w of words) { const tryL = line ? line + ' ' + w : w; if (line && OWNCTX.measureText(tryL).width > width - 4) { n++; line = w; } else line = tryL; }
  return n;
}
// keep the last two words together (no widows): only touches the text after the last tag
const ownNW = t => { t = String(t); const i = t.lastIndexOf('>'), a = t.slice(0, i + 1), b = t.slice(i + 1); return /\S \S+\s*$/.test(b) ? a + b.replace(/ (\S+)\s*$/, '&nbsp;$1') : t; };
const ownHead = (t, c, fs = 66) => `<p style="${T_MED};font-size:${fs}px;line-height:1.02;letter-spacing:-.03em;color:${c}">${ownNW(t)}</p>`;
const ownQ = (t, c, fs = 56) => `<p style="${BASK};font-size:${fs}px;line-height:1.2;letter-spacing:-.01em;color:${c}">${ownNW('\u201C' + t + '\u201D')}</p>`;
const ownSrc = (t, c) => `<p style="${T_REG};font-size:24px;line-height:1.35;letter-spacing:.01em;color:${c}">${t}</p>`;
const ownSay = (t, c, fs = 56) => `<p style="${T_MED};font-size:${fs}px;line-height:1.08;letter-spacing:-.03em;color:${c}">${ownNW(t)}</p>`;

/* the lesson slide: the picture whole at the top, the takeaway (Rose) and the quote under it, the source at the foot.
   Blocks are stacked from the bottom so a longer quote simply gives the picture a little less room. */
function ownLesson(o){
  const g = o.night ? {bg: FC.night, h: FC.rose, q: FC.pink, s: 'rgba(250,210,225,.66)', b: FC.rose} : {bg: FC.black, h: FC.rose, q: FC.white, s: 'rgba(255,255,255,.58)', b: FC.white};
  const srcTop = 1350 - 56 - 32, qH = ownLines('\u201C' + o.quote + '\u201D', 'bask', 56, 936, -.01) * 56 * 1.2, qTop = Math.round(srcTop - 30 - qH);
  const hH = ownLines(o.head, 'tight', 66, 936, -.03) * 66 * 1.02, hTop = Math.round(qTop - 30 - hH);
  const boxH = hTop - 56 - 92 - 128;
  return {bg: g.bg, html: `${fmBrand(g.b)}
    ${fmPlate(o.work, o.slot, {x: 72, y: 128, w: 936, h: boxH, anchor: 1, ax: 0}, {dark: true})}
    <div class="a" style="left:72px;width:936px;top:${hTop}px">${ownHead(o.head, g.h)}</div>
    <div class="a" style="left:72px;width:936px;top:${qTop}px">${ownQ(o.quote, g.q)}</div>
    <div class="a" style="left:72px;width:936px;top:${srcTop}px">${ownSrc(o.src, g.s)}</div>`};
}
// the point slide: the picture whole, one plain sentence under it
function ownPoint(o){
  const g = o.night ? {bg: FC.night, t: FC.pink, b: FC.rose} : {bg: FC.black, t: FC.white, b: FC.white};
  const tH = ownLines(o.text, 'tight', 56, 936, -.03) * 56 * 1.08, tTop = Math.round(1350 - 72 - tH);
  return {bg: g.bg, html: `${fmBrand(g.b)}
    ${fmPlate(o.work, o.slot, {x: 72, y: 128, w: 936, h: tTop - 128 - 56 - 92, anchor: 1, ax: 0}, {dark: true})}
    <div class="a" style="left:72px;width:936px;top:${tTop}px">${ownSay(o.text, g.t)}</div>`};
}

/* ---------- 1 · VAN GOGH IN HIS LETTERS (Black): picture + takeaway + quote, the reference's own rhythm ---------- */
fmtPost({id: 'own-vangogh-letters', format: 'own-words',
  title: 'Van Gogh, in his letters to Theo',
  what: 'Black. The self-portrait on the cover, then one lesson a slide: a short takeaway in Rose, his own words in Baskerville, the work he made that year, credited. Follow promise at the end.',
  note: 'CHECK BEFORE POSTING: quotes are the standard English translations; confirm each wording and date at vangoghletters.org (letter numbers in the caption). Letter count: about 820 letters by Vincent survive, some 650 of them to Theo (Van Gogh Museum).',
  cap: `What Van Gogh wrote to his brother when the doubt got loud.\n\nMore than 800 of his letters survive, most of them to Theo. These lines are his own, in translation:\n\n"If you hear a voice within you say 'you cannot paint,' then by all means paint and that voice will be silenced." Letter to Theo, Nieuw-Amsterdam (Drenthe), c. 28 October 1883 (vangoghletters.org no. 400).\n"I am always doing what I cannot do yet, in order to learn how to do it." Letter to Anthon van Rappard, Nuenen, August 1885.\n"Great things are not done by impulse, but by a series of small things brought together." Letter to Theo, The Hague, 22 October 1882 (no. 274).\n"Admire as much as you can, most people do not admire enough." Letter to Theo, London, January 1874 (no. 17).\n\nSave this for the day you need it. Follow @artstoheartsproject for more artists in their own words.\n\nArtworks:\n${fmCapCredit([OWN.vg + 'gogh-self-portrait-80607.jpg', OWN.vg + 'gogh-weeping-woman-59774.jpg', OWN.vg + 'gogh-a-peasant-woman-digging-in-front-of-her-cottage-28862.jpg', OWN.vg + 'gogh-nursery-on-schenkweg-335538.jpg', OWN.vg + 'gogh-irises-436528.jpg'])}\nCover: Self-Portrait with a Straw Hat (1887) by Vincent van Gogh, The Metropolitan Museum of Art. Public domain.\n\n#VanGogh #ArtistLetters #ArtHistory #PaintingLife #ArtsToHeartsProject`,
  slides(){
    const id = 'own-vangogh-letters', s = n => `fm_${id}_${n}`;
    const cover = ownW(OWN.vg + 'gogh-self-portrait-with-a-straw-hat-obverse-the-potato-peele-436532.jpg', 'Self-Portrait with a Straw Hat');
    return [
      {bg: FC.black, html: `${fmBrand(FC.white)}${fmMonoCover('white')}
        ${fmPlate(cover, s(1), {x: 72, y: 140, w: 936, h: 690, anchor: 0, ax: 0}, {noCredit: true})}
        <div class="a" style="left:72px;width:936px;top:880px"><p style="${T_MED};font-size:112px;line-height:.96;letter-spacing:-.035em;color:${FC.white}">What Van Gogh<br>told his brother<br>about <span style="color:${FC.rose}">doubt</span></p></div>
        <div class="a" style="left:72px;width:800px;top:1214px"><p style="${T_REG};font-size:32px;line-height:1.42;color:rgba(255,255,255,.7)">Lines from his letters to Theo, in his own words.</p></div>`},
      ownPoint({work: OWN.vg + 'gogh-self-portrait-80607.jpg', slot: s(2), text: `More than 800 of Van Gogh’s letters survive. Most went to his brother Theo, who <span style="color:${FC.rose}">kept them.</span>`}),
      ownLesson({work: OWN.vg + 'gogh-weeping-woman-59774.jpg', slot: s(3), head: 'Paint through the doubt',
        quote: 'If you hear a voice within you say ‘you cannot paint,’ then by all means paint and that voice will be silenced.', src: 'Letter to Theo, October 1883'}),
      ownLesson({work: OWN.vg + 'gogh-a-peasant-woman-digging-in-front-of-her-cottage-28862.jpg', slot: s(4), head: 'Practise what you can’t do yet',
        quote: 'I am always doing what I cannot do yet, in order to learn how to do it.', src: 'Letter to Anthon van Rappard, August 1885'}),
      ownLesson({work: OWN.vg + 'gogh-nursery-on-schenkweg-335538.jpg', slot: s(5), head: 'Small things, brought together',
        quote: 'Great things are not done by impulse, but by a series of small things brought together.', src: 'Letter to Theo, October 1882'}),
      ownLesson({work: OWN.vg + 'gogh-irises-436528.jpg', slot: s(6), head: 'Admire generously',
        quote: 'Admire as much as you can, most people do not admire enough.', src: 'Letter to Theo, January 1874'}),
      fmEnd({bg: 'black', head: `Follow for more artists,<br>${fmIt('in their own words.')}`, sub: 'Save this one for the day the doubt gets loud.'})
    ];
  }
});

/* ---------- 2 · PISSARRO'S ADVICE TO A YOUNG PAINTER (Night): type-first cover, the painting under the words ---------- */
fmtPost({id: 'own-pissarro-advice', format: 'own-words',
  title: 'Pissarro’s advice to a young painter',
  what: 'Night. A type cover with the painting under it, then one piece of Pissarro’s studio advice a slide: takeaway in Rose, his words in Peony Baskerville, a Pissarro work whole and credited.',
  note: 'CHECK BEFORE POSTING: Pissarro’s advice as noted by the painter Louis Le Bail in the 1890s, printed in John Rewald, The History of Impressionism (MoMA, 1946; 4th ed. 1973), in Rewald’s translation. Confirm the wording against the book.',
  cap: `Camille Pissarro’s advice to a young painter, as the painter Louis Le Bail wrote it down in the 1890s.\n\n"Look for the kind of nature that suits your temperament."\n"Don't proceed according to rules and principles, but paint what you observe and feel."\n"Paint generously and unhesitatingly, for it is best not to lose the first impression."\n"Cover the canvas at the first go, then work at it until you can see nothing more to add."\n"Don't be timid in front of nature: one must be bold, at the risk of being deceived and making mistakes."\n\nSource: Louis Le Bail's notes, in John Rewald, The History of Impressionism (The Museum of Modern Art, 1946).\n\nSave it for your next day at the easel, and follow @artstoheartsproject for more artists in their own words.\n\nArtworks:\n${fmCapCredit([OWN.pi + 'pissarro-haymaking-at-ragny-87000.jpg', OWN.pi + 'pissarro-camille-pissarro-a-self-portrait-105222.jpg', OWN.pi + 'pissarro-church-and-farm-at-ragny-22636.jpg', OWN.pi + 'pissarro-wooded-lane-at-pontoise-12264.jpg', OWN.pi + 'pissarro-the-place-du-havre-paris-81551.jpg', OWN.pi + 'pissarro-rabbit-warren-at-pontoise-snow-20530.jpg', OWN.pi + 'pissarro-snow-at-louveciennes-45838.jpg'])}\n\n#Pissarro #PaintingAdvice #Impressionism #ArtHistory #ArtsToHeartsProject`,
  slides(){
    const id = 'own-pissarro-advice', s = n => `fm_${id}_${n}`, L = {night: true};
    return [
      {bg: FC.night, html: `${fmBrand(FC.rose)}${fmMonoCover('peony')}
        <div class="a" style="left:72px;width:936px;top:170px"><p style="${T_MED};font-size:108px;line-height:.96;letter-spacing:-.035em;color:${FC.rose}">Pissarro’s advice to a ${fmIt('young painter')}</p></div>
        <div class="a" style="left:72px;width:800px;top:520px"><p style="${T_REG};font-size:32px;line-height:1.42;color:${FC.pink}">Written down by a painter who worked beside him.</p></div>
        ${fmPlate(OWN.pi + 'pissarro-haymaking-at-ragny-87000.jpg', s(1), {x: 72, y: 640, w: 936, h: 630, anchor: 1, ax: 0}, {noCredit: true})}`},
      ownPoint({...L, work: OWN.pi + 'pissarro-camille-pissarro-a-self-portrait-105222.jpg', slot: s(2), text: `In the 1890s the young painter Louis&nbsp;Le&nbsp;Bail worked near Pissarro and <span style="color:${FC.rose}">wrote his advice down.</span>`}),
      ownLesson({...L, work: OWN.pi + 'pissarro-church-and-farm-at-ragny-22636.jpg', slot: s(3), head: 'Find the subject that suits you',
        quote: 'Look for the kind of nature that suits your temperament.', src: 'Camille Pissarro, noted by Louis Le Bail'}),
      ownLesson({...L, work: OWN.pi + 'pissarro-wooded-lane-at-pontoise-12264.jpg', slot: s(4), head: 'Paint what you feel',
        quote: 'Don’t proceed according to rules and principles, but paint what you observe and feel.', src: 'Camille Pissarro, noted by Louis Le Bail'}),
      ownLesson({...L, work: OWN.pi + 'pissarro-the-place-du-havre-paris-81551.jpg', slot: s(5), head: 'Keep the first impression',
        quote: 'Paint generously and unhesitatingly, for it is best not to lose the first impression.', src: 'Camille Pissarro, noted by Louis Le Bail'}),
      ownLesson({...L, work: OWN.pi + 'pissarro-rabbit-warren-at-pontoise-snow-20530.jpg', slot: s(6), head: 'Cover the whole canvas first',
        quote: 'Cover the canvas at the first go, then work at it until you can see nothing more to add.', src: 'Camille Pissarro, noted by Louis Le Bail'}),
      ownLesson({...L, work: OWN.pi + 'pissarro-snow-at-louveciennes-45838.jpg', slot: s(7), head: 'Be bold, even if you get it wrong',
        quote: 'Don’t be timid in front of nature: one must be bold, at the risk of being deceived and making mistakes.', src: 'Camille Pissarro, noted by Louis Le Bail'}),
      fmEnd({bg: 'night', head: `Follow for more artists,<br>${fmIt('in their own words.')}`, sub: 'Save this for your next day at the easel.'})
    ];
  }
});

/* ---------- 3 · MONET AND CEZANNE ON LOOKING (Black): the words, then the work ---------- */
// a words slide: takeaway top, the quote large, who and where at the foot
function ownWords(o){
  const fs = o.fs || 64, hH = ownLines(o.head, 'tight', 72, 936, -.03) * 72 * 1.02, qH = ownLines('\u201C' + o.quote + '\u201D', 'bask', fs, 936, -.01) * fs * 1.2;
  const top = Math.round(Math.max(150, (150 + 1180) / 2 - (hH + 56 + qH) / 2)), qTop = Math.round(top + hH + 56);
  return {bg: FC.black, html: `${fmBrand(FC.white)}
    <div class="a" style="left:72px;width:936px;top:${top}px">${ownHead(o.head, FC.rose, 72)}</div>
    <div class="a" style="left:72px;width:936px;top:${qTop}px">${ownQ(o.quote, FC.white, fs)}</div>
    <div class="a" style="left:72px;width:936px;top:1220px"><p style="${T_MED};font-size:26px;line-height:1.3;color:${FC.white}">${o.who}</p>${ownSrc(o.src, 'rgba(255,255,255,.58)')}</div>`};
}
// an artwork-in-focus slide: the work whole and large, credited
const ownFocus = (work, slot) => ({bg: FC.black, html: `${fmBrand(FC.white)}${fmPlate(work, slot, {x: 72, y: 140, w: 936, h: 1050}, {dark: true})}`});

fmtPost({id: 'own-looking', format: 'own-words',
  title: 'Monet and Cézanne on learning to look',
  what: 'Black. A two-word cover, then each lesson in two beats: their words on the ground (Rose takeaway, white Baskerville quote, source), then the painting whole and credited.',
  note: 'CHECK BEFORE POSTING: Monet to Lilla Cabot Perry, in her "Reminiscences of Claude Monet from 1889 to 1909", The American Magazine of Art, March 1927. Monet to Gustave Geffroy, 7 October 1890 (translations vary). Cézanne to Émile Bernard, 15 April 1904 and 21 September 1906, and to his son Paul, 8 September 1906, in Paul Cézanne, Letters, ed. John Rewald.',
  cap: `Look longer. Monet and Cézanne on learning to see, in their own words.\n\n"Merely think, here is a little square of blue, here an oblong of pink, here a streak of yellow, and paint it just as it looks to you." Claude Monet, as recorded by Lilla Cabot Perry (The American Magazine of Art, 1927).\n"The further I go, the more I see that a great deal of work is needed in order to succeed in rendering what I'm looking for." Monet to Gustave Geffroy, 7 October 1890.\n"Treat nature by means of the cylinder, the sphere, the cone." Paul Cézanne to Émile Bernard, 15 April 1904.\n"The same subject seen from a different angle gives subject for study of the most powerful interest." Cézanne to his son Paul, 8 September 1906.\n"Shall I ever attain the end for which I have striven so much and so long?" Cézanne to Émile Bernard, 21 September 1906, a month before he died.\n\nSave this for your next slow afternoon, and follow @artstoheartsproject for more artists in their own words.\n\nArtworks:\n${fmCapCredit([OWN.ce + 'cezanne-self-portrait-63132.jpg', OWN.mo + 'monet-cliff-walk-at-pourville-14620.jpg', OWN.mo + 'monet-stacks-of-wheat-end-of-day-autumn-14624.jpg', OWN.ce + 'cezanne-the-basket-of-apples-111436.jpg', OWN.ce + 'cezanne-the-bay-of-marseille-seen-from-l-estaque-16487.jpg', OWN.ce + 'cezanne-man-wearing-a-straw-hat-101509.jpg'])}\n\n#Monet #Cezanne #HowToSee #ArtHistory #ArtsToHeartsProject`,
  slides(){
    const id = 'own-looking', s = n => `fm_${id}_${n}`;
    const M = 'Claude Monet', C = 'Paul Cézanne';
    return [
      {bg: FC.black, html: `${fmBrand(FC.white)}${fmMonoCover('white')}
        <div class="a" style="left:72px;width:936px;top:150px"><p style="${T_MED};font-size:210px;line-height:.9;letter-spacing:-.055em;color:${FC.white}">Look<br><span style="color:${FC.rose}">longer.</span></p></div>
        <div class="a" style="left:72px;width:440px;top:600px"><p style="${BASK};font-style:italic;font-size:44px;line-height:1.25;color:${FC.white}">Monet and Cézanne on learning to see, in their own words.</p></div>
        ${fmPlate(OWN.ce + 'cezanne-self-portrait-63132.jpg', s(1), {x: 560, y: 560, w: 448, h: 710, anchor: 1, ax: 1}, {noCredit: true})}`},
      ownWords({head: 'Forget what the thing is', who: M, src: 'Told to the painter Lilla Cabot Perry, published 1927', fs: 60,
        quote: 'Merely think, here is a little square of blue, here an oblong of pink, here a streak of yellow, and paint it just as it looks to you.'}),
      ownFocus(OWN.mo + 'monet-cliff-walk-at-pourville-14620.jpg', s(2)),
      ownWords({head: 'Seeing takes work', who: M, src: 'Letter to Gustave Geffroy, 7 October 1890, painting the wheat stacks',
        quote: 'The further I go, the more I see that a great deal of work is needed in order to succeed in rendering what I’m looking for.'}),
      ownFocus(OWN.mo + 'monet-stacks-of-wheat-end-of-day-autumn-14624.jpg', s(3)),
      ownWords({head: 'Look for the simple shapes', who: C, src: 'Letter to Émile Bernard, 15 April 1904',
        quote: 'Treat nature by means of the cylinder, the sphere, the cone.', fs: 72}),
      ownFocus(OWN.ce + 'cezanne-the-basket-of-apples-111436.jpg', s(4)),
      ownWords({head: 'Move a step, see it new', who: C, src: 'Letter to his son Paul, 8 September 1906',
        quote: 'The same subject seen from a different angle gives subject for study of the most powerful interest.'}),
      ownFocus(OWN.ce + 'cezanne-the-bay-of-marseille-seen-from-l-estaque-16487.jpg', s(5)),
      ownWords({head: `Even Cézanne ${fmIt('wondered')}`, who: C, src: 'Letter to Émile Bernard, 21 September 1906, a month before he died',
        quote: 'Shall I ever attain the end for which I have striven so much and so long?', fs: 72}),
      ownFocus(OWN.ce + 'cezanne-man-wearing-a-straw-hat-101509.jpg', s(6)),
      fmEnd({bg: 'black', head: `Follow for more artists,<br>${fmIt('in their own words.')}`, sub: 'Save this for your next slow afternoon of looking.'})
    ];
  }
});
